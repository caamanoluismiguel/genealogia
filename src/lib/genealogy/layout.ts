/**
 * Tree layout computation.
 * Converts genealogy data into positioned nodes and edges for SVG rendering.
 *
 * Uses a recursive pre-order traversal starting from root couples
 * (persons with no parents in the dataset). Children are centered below
 * their parent pair. A running X counter prevents overlap.
 */
import type { PersonIndex, TreeLayout, LayoutNode, LayoutEdge } from "./types";

const NODE_WIDTH = 200;
const NODE_HEIGHT = 80;
const GENERATION_GAP = 180;
const SIBLING_GAP = 40;
const FAMILY_GAP = 80;

/**
 * Compute the tree layout from a person index.
 * Assigns (x, y) coordinates to each person node and creates edges.
 */
export function computeTreeLayout(
  index: PersonIndex,
  rootPersonId?: string,
): TreeLayout {
  const nodes: LayoutNode[] = [];
  const edges: LayoutEdge[] = [];
  const nodeMap = new Map<string, LayoutNode>();

  // Track which persons have been placed to avoid duplicates
  const placed = new Set<string>();

  // Running X position counter — mutated by reference via wrapper
  let cursorX = 0;

  /**
   * Find root persons: those who are not children in any family.
   * If rootPersonId is given, use that person as the single root.
   */
  function findRootPersonIds(): string[] {
    if (rootPersonId && index.persons.has(rootPersonId)) {
      return [rootPersonId];
    }
    const roots: string[] = [];
    for (const personId of index.persons.keys()) {
      if (!index.childIn.has(personId)) {
        roots.push(personId);
      }
    }
    // Sort for deterministic layout
    return roots.sort();
  }

  /**
   * Find the family where this person is a parent (first one).
   * Returns the family ID or undefined.
   */
  function getFamilyAsParent(personId: string): string | undefined {
    const familyIds = index.parentOf.get(personId);
    return familyIds?.[0];
  }

  /**
   * Whether some parent in the (filtered) index would draw this person below
   * them. A parent only draws the children of their first family, plus those
   * they had alone.
   */
  function hasParents(personId: string): boolean {
    const family = index.families.get(index.childIn.get(personId) ?? "");
    return !!family?.parents.some(
      (id) =>
        index.persons.has(id) &&
        (family.parents.length === 1 || getFamilyAsParent(id) === family.id),
    );
  }

  /**
   * The partner this person is drawn beside, when the partner's own parents
   * are recorded too. Only one of the two can hang from their parents' tree.
   */
  function partnerWithParents(personId: string): string | undefined {
    const familyId = getFamilyAsParent(personId);
    if (!familyId) return undefined;
    return index.families
      .get(familyId)
      ?.parents.find(
        (id) =>
          id !== personId &&
          index.persons.has(id) &&
          getFamilyAsParent(id) === familyId &&
          hasParents(id),
      );
  }

  /**
   * A root couple whose descent is a single child in each generation down to
   * someone who married into another tree. Returns that person.
   */
  function findInLaw(rootId: string): string | undefined {
    const seen = new Set<string>();
    let currentId = rootId;
    while (!seen.has(currentId)) {
      seen.add(currentId);
      const family = index.families.get(getFamilyAsParent(currentId) ?? "");
      if (family?.children.length !== 1) return undefined;
      const childId = family.children[0];
      if (index.childIn.get(childId) !== family.id) return undefined;
      if (partnerWithParents(childId)) return childId;
      currentId = childId;
    }
    return undefined;
  }

  /**
   * Everyone in a root couple's descent who married into another tree, from the
   * top down. Follows the only child with a family of their own; brothers and
   * sisters without one, or without children, do not stop the walk. `fork` is where it stopped
   * because several children have families: that tree draws all of them. When
   * those children lead to one couple, cousins who married, it goes on below.
   */
  function marriedInto(rootId: string): { found: string[]; fork?: string } {
    const found: string[] = [];
    const seen = new Set<string>();
    let currentId: string | undefined = rootId;
    while (currentId && !seen.has(currentId)) {
      seen.add(currentId);
      const family = index.families.get(getFamilyAsParent(currentId) ?? "");
      let next: string[] =
        family?.children.filter(
          (id) =>
            index.childIn.get(id) === family.id &&
            getFamilyAsParent(id) !== undefined,
        ) ?? [];
      const withChildren = next.filter(
        (id) => index.families.get(getFamilyAsParent(id)!)!.children.length > 0,
      );
      if (withChildren.length === 1) next = withChildren;
      const meeting: string | undefined =
        next.length > 1 ? whereTheyMeet(next) : next[0];
      if (next.length > 1 && !meeting) return { found, fork: currentId };
      currentId = meeting;
      if (currentId && partnerWithParents(currentId)) found.push(currentId);
    }
    return { found };
  }

  /** The first person all of them descend to, one child with a family at a time. */
  function whereTheyMeet(ids: string[]): string | undefined {
    const [first, ...rest] = ids.map((id) => {
      const line: string[] = [];
      let at: string | undefined = id;
      while (at && !line.includes(at)) {
        line.push(at);
        const family = index.families.get(getFamilyAsParent(at) ?? "");
        const next: string[] =
          family?.children.filter(
            (childId) => getFamilyAsParent(childId) !== undefined,
          ) ?? [];
        at = next.length === 1 ? next[0] : undefined;
      }
      return line;
    });
    return first.find((id) => rest.every((line) => line.includes(id)));
  }

  /** Everyone a person's tree draws below them. */
  function descendantsOf(personId: string, into: Set<string>): void {
    for (const familyId of index.parentOf.get(personId) ?? []) {
      const family = index.families.get(familyId);
      if (
        family?.parents.length !== 1 &&
        familyId !== getFamilyAsParent(personId)
      )
        continue;
      for (const childId of family?.children ?? [])
        if (!into.has(childId)) {
          into.add(childId);
          descendantsOf(childId, into);
        }
    }
  }

  /** The free x in a row closest to the wanted one. */
  function findFreeX(wantedX: number, width: number, y: number): number {
    const row = nodes.filter((node) => node.y === y);
    const isFree = (x: number) =>
      x >= 0 &&
      row.every(
        (node) =>
          x >= node.x + NODE_WIDTH + SIBLING_GAP ||
          x + width + SIBLING_GAP <= node.x,
      );
    const candidates = [
      Math.max(0, wantedX),
      ...row.map((node) => node.x + NODE_WIDTH + SIBLING_GAP),
      ...row.map((node) => node.x - SIBLING_GAP - width),
    ].filter(isFree);
    return candidates.reduce((best, x) =>
      Math.abs(x - wantedX) < Math.abs(best - wantedX) ? x : best,
    );
  }

  /** Hang a whole line above someone, and join whoever is in it twice over. */
  function hangLineAbove(childId: string): void {
    const line = new Set<string>();
    const climb = (id: string) => {
      const family = index.families.get(index.childIn.get(id) ?? "");
      for (const parentId of family?.parents ?? [])
        if (!line.has(parentId)) {
          line.add(parentId);
          climb(parentId);
        }
    };
    climb(childId);
    const waiting: [parentId: string, childId: string][] = [];
    placeParentsAbove(childId, line, waiting);
    for (const [fromId, toId] of waiting)
      if (
        placed.has(toId) &&
        !edges.some((e) => e.type === "parent-child" && e.toId === toId)
      )
        edges.push({ fromId, toId, type: "parent-child" });
  }

  /**
   * Place the parents of someone already drawn beside their partner, one row
   * above and as close as the row allows. Repeats upwards.
   */
  function placeParentsAbove(
    childId: string,
    line: Set<string>,
    waiting: [parentId: string, childId: string][],
  ): void {
    const child = nodeMap.get(childId);
    const family = index.families.get(index.childIn.get(childId) ?? "");
    if (!child || !family) return;
    const parentIds = family.parents.filter(
      (id) => index.persons.has(id) && !placed.has(id),
    );
    if (parentIds.length === 0) return;

    const generation = child.generation - 1;
    const y = generation * GENERATION_GAP;
    const width =
      parentIds.length * NODE_WIDTH + (parentIds.length - 1) * SIBLING_GAP;
    const startX = findFreeX(child.x + (NODE_WIDTH - width) / 2, width, y);

    parentIds.forEach((personId, i) => {
      const node: LayoutNode = {
        personId,
        x: startX + i * (NODE_WIDTH + SIBLING_GAP),
        y,
        generation,
      };
      nodes.push(node);
      nodeMap.set(personId, node);
      placed.add(personId);
      if (i > 0) {
        edges.push({
          fromId: parentIds[i - 1],
          toId: personId,
          type: "spouse",
        });
      }
    });
    edges.push({ fromId: parentIds[0], toId: childId, type: "parent-child" });

    // Brothers and sisters go in the child's row, as close as it allows.
    const beside: string[] = [];
    // One who is an ancestor too gets a place beside their own partner.
    for (const siblingId of family.children) {
      if (siblingId !== childId && line.has(siblingId)) {
        waiting.push([parentIds[0], siblingId]);
        continue;
      }
      if (placed.has(siblingId) || !index.persons.has(siblingId)) continue;
      const partnerId = index.families
        .get(getFamilyAsParent(siblingId) ?? "")
        ?.parents.find(
          (id) => id !== siblingId && index.persons.has(id) && !placed.has(id),
        );
      const pair = partnerId ? [siblingId, partnerId] : [siblingId];
      const pairX = findFreeX(
        child.x,
        pair.length * (NODE_WIDTH + SIBLING_GAP) - SIBLING_GAP,
        child.y,
      );
      pair.forEach((personId, i) => {
        const node: LayoutNode = {
          personId,
          x: pairX + i * (NODE_WIDTH + SIBLING_GAP),
          y: child.y,
          generation: child.generation,
        };
        nodes.push(node);
        nodeMap.set(personId, node);
        placed.add(personId);
      });
      if (partnerId) {
        edges.push({ fromId: siblingId, toId: partnerId, type: "spouse" });
        beside.push(partnerId);
      }
      edges.push({
        fromId: parentIds[0],
        toId: siblingId,
        type: "parent-child",
      });
    }
    for (const id of [...parentIds, ...beside])
      placeParentsAbove(id, line, waiting);
  }

  /**
   * Recursively layout a family subtree starting from a person.
   * Returns the LayoutNode so the caller can position edges.
   */
  function layoutPerson(
    personId: string,
    generation: number,
  ): LayoutNode | null {
    if (placed.has(personId)) {
      return nodeMap.get(personId) ?? null;
    }

    // Check if this person has a family (as a parent)
    const familyId = getFamilyAsParent(personId);

    if (!familyId) {
      // Leaf person — no spouse or children
      const node: LayoutNode = {
        personId,
        x: cursorX,
        y: generation * GENERATION_GAP,
        generation,
      };
      cursorX += NODE_WIDTH + SIBLING_GAP;
      nodes.push(node);
      nodeMap.set(personId, node);
      placed.add(personId);
      return node;
    }

    const family = index.families.get(familyId);
    if (!family) {
      // Fallback — place as leaf
      const node: LayoutNode = {
        personId,
        x: cursorX,
        y: generation * GENERATION_GAP,
        generation,
      };
      cursorX += NODE_WIDTH + SIBLING_GAP;
      nodes.push(node);
      nodeMap.set(personId, node);
      placed.add(personId);
      return node;
    }

    // Get spouse (the other parent in the family)
    const spouseId = family.parents.find((id) => id !== personId);

    // First, layout all children to determine the subtree width
    const childNodes: LayoutNode[] = [];
    const childStartX = cursorX;

    for (const childId of family.children) {
      if (placed.has(childId)) continue;
      const childNode = layoutPerson(childId, generation + 1);
      if (childNode) {
        childNodes.push(childNode);
      }
    }

    // Children either parent had alone, in a family with no other parent
    // recorded: nothing else in the tree would place them.
    const soloChildren: { parentId: string; childId: string }[] = [];
    for (const parentId of family.parents) {
      for (const otherId of index.parentOf.get(parentId) ?? []) {
        const other = index.families.get(otherId);
        if (otherId === familyId || !other || other.parents.length !== 1) {
          continue;
        }
        for (const childId of other.children) {
          if (placed.has(childId)) continue;
          const childNode = layoutPerson(childId, generation + 1);
          if (childNode) soloChildren.push({ parentId, childId });
        }
      }
    }

    // Determine the span of children
    const childEndX = cursorX;
    const childrenWidth = childEndX - childStartX;

    // Determine width needed for parent pair
    const pairWidth = spouseId ? NODE_WIDTH * 2 + SIBLING_GAP : NODE_WIDTH;

    // Center parents above children (or use cursor if no children)
    let parentX: number;
    if (childNodes.length + soloChildren.length > 0) {
      const childCenter = childStartX + childrenWidth / 2;
      parentX = childCenter - pairWidth / 2;
      // Ensure parents don't overlap with already-placed nodes to the left
      if (parentX < childStartX && childStartX === cursorX - childrenWidth) {
        // Re-adjust: parents should be at least at childStartX
        parentX = Math.max(parentX, childStartX);
      }
    } else {
      parentX = cursorX;
      // Advance cursor past the parent pair
      cursorX += pairWidth + SIBLING_GAP;
    }

    // Place primary parent
    const primaryNode: LayoutNode = {
      personId,
      x: parentX,
      y: generation * GENERATION_GAP,
      generation,
    };
    nodes.push(primaryNode);
    nodeMap.set(personId, primaryNode);
    placed.add(personId);

    // Place spouse
    if (spouseId && !placed.has(spouseId)) {
      const spouseNode: LayoutNode = {
        personId: spouseId,
        x: parentX + NODE_WIDTH + SIBLING_GAP,
        y: generation * GENERATION_GAP,
        generation,
      };
      nodes.push(spouseNode);
      nodeMap.set(spouseId, spouseNode);
      placed.add(spouseId);

      // Spouse edge
      edges.push({
        fromId: personId,
        toId: spouseId,
        type: "spouse",
      });
    }

    // Create parent-child edges
    for (const childNode of childNodes) {
      edges.push({
        fromId: personId,
        toId: childNode.personId,
        type: "parent-child",
      });
    }
    for (const { parentId, childId } of soloChildren) {
      edges.push({ fromId: parentId, toId: childId, type: "parent-child" });
    }

    // Ensure cursor is past this entire subtree
    const rightEdge = spouseId
      ? parentX + NODE_WIDTH * 2 + SIBLING_GAP
      : parentX + NODE_WIDTH;
    if (cursorX < rightEdge + SIBLING_GAP) {
      cursorX = rightEdge + SIBLING_GAP;
    }

    return primaryNode;
  }

  // Find root persons and group them by family if possible
  const rootIds = findRootPersonIds();

  // When both members of a couple have parents on record, one side carries the
  // tree and the other side's parents go above their child afterwards. If both
  // sides are single lines, the first one keeps the tree.
  const deferred = new Set<string>();
  const inLaws = new Set<string>();
  const inLawByRoot = new Map<string, string>();
  const marriages = new Map(rootIds.map((id) => [id, marriedInto(id)]));
  const onALine = new Set([...marriages.values()].flatMap((m) => m.found));
  const inATree = new Set<string>();
  for (const { fork } of marriages.values())
    if (fork) descendantsOf(fork, inATree);
  for (const rootId of rootIds) {
    const inLawId = findInLaw(rootId);
    // Whoever married into a branching tree hangs from it, with all their line.
    const anchorId = marriages
      .get(rootId)!
      .found.filter((id) => {
        const partnerId = partnerWithParents(id)!;
        return !onALine.has(partnerId) || inATree.has(partnerId);
      })
      .at(-1);
    if (partnerWithParents(rootId)) deferred.add(rootId);
    else if (anchorId) {
      deferred.add(rootId);
      inLaws.add(anchorId);
    } else if (inLawId) inLawByRoot.set(rootId, inLawId);
  }
  const singleLines = new Set(inLawByRoot.values());
  const carriers = new Set<string>();
  for (const [rootId, inLawId] of inLawByRoot) {
    const partnerId = partnerWithParents(inLawId) ?? "";
    if (singleLines.has(partnerId) && !carriers.has(partnerId)) {
      carriers.add(inLawId);
      continue;
    }
    deferred.add(rootId);
    inLaws.add(inLawId);
  }

  // Group roots: find roots that share a family (siblings from the same parents)
  // Also separate lone roots that are not part of any family as parents
  for (const rootId of rootIds) {
    if (placed.has(rootId) || deferred.has(rootId)) continue;
    layoutPerson(rootId, 0);
    cursorX += FAMILY_GAP; // extra gap between root family groups
  }

  inLaws.forEach(hangLineAbove);

  // Nobody is left out: whoever found no room above gets a tree of their own
  for (const rootId of deferred) {
    if (placed.has(rootId)) continue;
    layoutPerson(rootId, 0);
    cursorX += FAMILY_GAP;
  }

  // A line that goes further back than its tree starts above the first row.
  const top = Math.min(0, ...nodes.map((node) => node.generation));
  if (top < 0)
    for (const node of nodes) {
      node.generation -= top;
      node.y -= top * GENERATION_GAP;
    }

  // Compute overall dimensions
  let maxX = 0;
  let maxY = 0;
  for (const node of nodes) {
    if (node.x + NODE_WIDTH > maxX) maxX = node.x + NODE_WIDTH;
    if (node.y + NODE_HEIGHT > maxY) maxY = node.y + NODE_HEIGHT;
  }

  return {
    nodes,
    edges,
    width: maxX + FAMILY_GAP,
    height: maxY + GENERATION_GAP,
  };
}
