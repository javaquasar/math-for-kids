type Concept = { id: string; prerequisiteIds: string[] };

export function validateGraph(concepts: Concept[]): void {
  const byId = new Map<string, Concept>();
  for (const concept of concepts) {
    if (byId.has(concept.id)) throw new Error(`Duplicate concept ID "${concept.id}".`);
    byId.set(concept.id, concept);
  }

  for (const concept of concepts) {
    const prerequisites = new Set<string>();
    for (const [index, id] of concept.prerequisiteIds.entries()) {
      const location = `Concept "${concept.id}" prerequisiteIds[${index}]`;
      if (prerequisites.has(id)) throw new Error(`${location} repeats prerequisite "${id}".`);
      prerequisites.add(id);
    }
  }

  const complete = new Set<string>();
  const active = new Map<string, number>();
  for (const concept of concepts) {
    if (complete.has(concept.id)) continue;
    const path = [{ id: concept.id, remaining: concept.prerequisiteIds.entries() }];
    active.set(concept.id, 0);

    while (path.length > 0) {
      const current = path[path.length - 1];
      const dependency = current.remaining.next();
      if (dependency.done) {
        path.pop();
        active.delete(current.id);
        complete.add(current.id);
        continue;
      }

      const [index, id] = dependency.value;
      const cycleStart = active.get(id);
      if (cycleStart !== undefined) {
        const cycle = path.slice(cycleStart).map((entry) => entry.id).concat(id);
        throw new Error(`Prerequisite cycle: ${cycle.join(" -> ")}.`);
      }
      if (!complete.has(id)) {
        const prerequisite = byId.get(id);
        if (!prerequisite) {
          throw new Error(`Concept "${current.id}" prerequisiteIds[${index}] refers to missing concept "${id}".`);
        }
        active.set(id, path.length);
        path.push({ id, remaining: prerequisite.prerequisiteIds.entries() });
      }
    }
  }
}
