# Version Constraints

How dependencies parses, validates, and checks version constraints.

## Constraint expressions

Constraints are stored as raw expression strings with optional parsed bounds.

| Expression | Meaning | Parsed |
|------------|---------|--------|
| `1.2.3` | Exact version | `exact: true, minVersion: "1.2.3"` |
| `^1.2.3` | Compatible with 1.x | `minVersion: "1.2.3"` |
| `~1.2.3` | Approximately 1.2.x | `minVersion: "1.2.3"` |
| `>=2.0.0` | Minimum version | `minVersion: "2.0.0"` |
| `<=3.0.0` | Maximum version | `maxVersion: "3.0.0"` |
| `>1.0.0` | Greater than | `minVersion: "1.0.0"` |
| `<4.0.0` | Less than | `maxVersion: "4.0.0"` |
| `*` | Any version | No bounds |
| `latest` | Any version | No bounds |

## Parsing

```typescript
const constraint = parseConstraint("^1.2.0");
// { expression: "^1.2.0", minVersion: "1.2.0", exact: false }
```

## Version comparison

Versions are compared numerically by dot-separated segments:

```typescript
compareVersions("1.2.3", "1.2.4"); // -1
compareVersions("2.0.0", "1.9.9"); // 1
compareVersions("1.0.0", "1.0.0"); // 0
```

## Satisfaction checking

```typescript
versionSatisfies("1.5.0", parseConstraint("^1.0.0")); // true
versionSatisfies("2.0.0", parseConstraint("^1.0.0")); // false
versionSatisfies("1.2.5", parseConstraint("~1.2.0")); // true
```

### Caret (`^`) semantics

- Same major version as the constraint base
- Version must be >= constraint base

### Tilde (`~`) semantics

- Same major and minor version as the constraint base
- Version must be >= constraint base

## Constraint validation

`validateConstraints(graph)` checks every edge with a constraint against its target node's resolved version.

Returns:

```typescript
interface ConstraintValidationResult {
  valid: boolean;
  errors: ConstraintValidationError[];
}
```

Errors are generated when:

1. A constraint exists but the target node has no resolved version
2. The resolved version does not satisfy the constraint

## Constraint compatibility

`constraintsCompatible(a, b)` checks whether two constraints can be satisfied simultaneously.

- Wildcards (`*`) are compatible with anything
- Two exact constraints require identical versions
- An exact constraint must satisfy the other range

## Limitations

- Pre-release tags (`1.0.0-beta`) are not specially handled
- Build metadata (`1.0.0+build`) is not stripped
- Complex range expressions (`1.0.0 \|\| 2.0.0`) are not supported
- Full semver compliance is a future enhancement

Provider integrations (provider-npm, provider-pypi) will supply ecosystem-specific constraint parsers.
