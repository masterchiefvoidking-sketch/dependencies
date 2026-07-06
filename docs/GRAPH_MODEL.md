# Graph Model

The dependency graph is a **directed graph** where edges flow from dependents to dependencies.

## Structure

```
app (root)
 ├──► lodash (runtime, ^4.0.0)
 │     └──► underscore (transitive)
 └──► react (peer, ^18.0.0)
```

- **Nodes** represent package instances
- **Edges** represent "depends on" relationships
- Direction: `from` (dependent) → `to` (dependency)

## Adjacency indexes

The graph maintains two adjacency maps for efficient traversal:

| Index | Direction | Use case |
|-------|-----------|----------|
| `outgoing` | node → edges leaving | Direct dependencies, forward traversal |
| `incoming` | node → edges arriving | Reverse dependencies, dependents lookup |

## Operations

### Graph creation

```typescript
const graph = createDependencyGraph({ id: "project", metadata: { source: "package.json" } });
```

### Adding dependencies

```typescript
addDependency(graph, {
  from: { id: "app", name: "my-app", version: "1.0.0" },
  to: { id: "lib", name: "lib", version: "2.0.0" },
  kind: "direct",
});
```

Nodes are created if they do not exist. Returns the edge id.

### Removing dependencies

```typescript
removeDependency(graph, edgeId);
```

Removes the edge but preserves nodes.

## Traversal

| Function | Description |
|----------|-------------|
| `findRootNodes()` | Nodes with no incoming edges |
| `getDirectDependencies()` | Immediate dependencies of a node |
| `getReverseDependencies()` | Nodes that depend on a given node |
| `getTransitiveDependencies()` | All reachable dependencies |
| `getDependencyDepth()` | Shortest path depth between two nodes |
| `getMaxDepth()` | Maximum depth from root nodes |

## Cycle detection

`findCycles()` uses depth-first search with a recursion stack to detect circular dependency chains.

```typescript
const { hasCycles, cycles } = findCycles(graph);
// cycles: [["a", "b", "c", "a"], ...]
```

Cycles are reported as arrays of node ids forming the loop.

## Future visualization

The graph model is designed to support future visualization in workbench:

- Node positions can be derived from depth and breadth
- Edge kinds can drive visual styling (solid, dashed, colored)
- Cycle highlighting uses the `cycles` arrays directly
- Reverse lookup enables "who depends on this?" views

## Trees vs graphs

A dependency **tree** is a DAG (directed acyclic graph) with a single root. The graph model supports both:

- **Trees**: no cycles, typically one root
- **General graphs**: may have cycles, multiple roots, shared dependencies

Shared dependencies (diamond pattern) are naturally represented as multiple edges pointing to the same node.
