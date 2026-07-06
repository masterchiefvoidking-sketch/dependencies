# Non-Goals

Explicit boundaries for the dependencies engineering machine.

## dependencies will never

### Install packages

No `npm install`, `pip install`, `cargo add`, or equivalent. Package managers handle artifact retrieval and filesystem placement.

### Publish packages

No registry uploads, no version bumping, no release tagging. Release systems handle publication.

### Build software

No compilation, bundling, transpilation, or linking. The build machine handles artifact production.

### Download dependencies

No HTTP requests to registries, no tarball extraction, no cache management.

### Scan for vulnerabilities

No CVE database queries, no advisory feeds, no security scoring. A dedicated security machine may consume dependency graphs in the future.

### Replace package managers

npm, pnpm, yarn, pip, cargo, and others remain the tools of choice for their ecosystems. dependencies models what they manage — it does not compete with them.

### Resolve to a lockfile

No `package-lock.json`, `yarn.lock`, `Cargo.lock`, or `poetry.lock` generation. Lockfiles are installation artifacts.

### Run as a service

No HTTP server, no API endpoints, no cloud deployment. This is a library.

### Provide a UI

No dashboard, no visualization (yet). Future workbench integration will handle visualization.

## What dependencies does instead

| Instead of... | dependencies... |
|---------------|-------------------|
| Installing | Models the relationship |
| Publishing | Reports compatibility |
| Building | Validates constraints |
| Scanning | Records evidence-backed risks |
| Locking | Detects conflicts |

## Boundary with related machines

```
packages     → defines what a package is
dependencies → models how packages relate
build        → uses the graph to compile
qualification → supplies verification metadata
provider-*   → parses ecosystem manifests into graphs
```

Each machine has a single responsibility. dependencies owns the graph.
