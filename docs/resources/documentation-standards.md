# Documentation Standards and Naming Conventions

## File Naming Standards

### 1. General Rules

- **Use lowercase with hyphens**: `environment-variables.md` not
  `Environment_Variables.md`
- **Be descriptive but concise**: `nestjs-best-practices.md` not `nestjs.md`
- **Use consistent suffixes**:
  - `*-guide.md` for comprehensive guides
  - `*-reference.md` for reference materials
  - `*-api.md` for API documentation
  - `README.md` for directory overviews only

### 2. Directory Structure

```
docs/
├── README.md                    # Master index
├── quick-start/
│   └── README.md               # 5-minute setup
├── architecture/
│   ├── README.md               # Architecture overview
│   ├── system-architecture.md  # Detailed system design
│   ├── tech-stack.md          # Technology decisions
│   └── ports-configuration.md  # Port allocation
├── development/
│   ├── README.md               # Development overview
│   ├── setup-guide.md          # Environment setup
│   └── environment-variables.md # Config management
├── api-reference/
│   ├── README.md               # API overview
│   ├── api-gateway.md          # Gateway API
│   ├── user-service-api.md     # User service
│   └── *.md                    # Other service APIs
├── best-practices/
│   ├── README.md               # Best practices overview
│   ├── typescript-guide.md     # TypeScript practices
│   ├── nestjs-guide.md        # NestJS practices
│   └── *.md                    # Other technology guides
├── testing/
│   ├── README.md               # Testing overview
│   ├── strategy.md             # Testing strategy
│   ├── unit-testing-guide.md   # Unit testing
│   └── troubleshooting.md      # Test debugging
├── operations/
│   ├── README.md               # Operations overview
│   ├── deployment-guide.md     # Deployment procedures
│   └── monitoring-guide.md     # Monitoring setup
└── archives/
    └── README.md               # Archive overview
```

### 3. Content Standards

- **Single purpose**: Each document covers one specific topic
- **Clear hierarchy**: Use consistent heading levels (H1 for title, H2 for main
  sections)
- **Cross-references**: Use relative paths `../other-dir/file.md`
- **Status indicators**: Use ✅ Complete, 🔄 In Progress, ⚠️ Needs Update
- **Concise writing**: Avoid redundancy, focus on actionable information

### 4. Link Standards

- **Relative paths only**: `../architecture/system-architecture.md`
- **Descriptive text**:
  `[System Architecture](../architecture/system-architecture.md)` not
  `[here](../architecture/system-architecture.md)`
- **Consistent anchors**: Use `#section-name` format for internal links
- **Validation**: All links must be working (no 404s)

### 5. Maintenance Rules

- **Regular audits**: Monthly review for broken links and outdated content
- **Version control**: Documentation changes tracked with code changes
- **Owner responsibility**: Each document should have a clear maintainer
- **Update frequency**: Critical docs updated with each major release
