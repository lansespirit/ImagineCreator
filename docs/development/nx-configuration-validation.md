# Nx Configuration Validation Checklist

This checklist must be followed when creating or modifying `project.json` files
to prevent executor configuration errors.

## Pre-Configuration Validation

### 1. Research Phase (MANDATORY)

- [ ] **Verify executor availability**: Run `nx list @nx/<package>` to check
      what executors are available
- [ ] **Understand plugin purpose**: Confirm whether the plugin provides
      executors or only generators
- [ ] **Check documentation**: Verify executor names and required options in Nx
      documentation

### 2. Common Executor Verification

| Plugin       | Provides Executors?     | Common Mistake                     | Correct Alternative         |
| ------------ | ----------------------- | ---------------------------------- | --------------------------- |
| `@nx/nest`   | ❌ NO (generators only) | `@nx/nest:serve`, `@nx/nest:build` | `@nx/js:node`, `@nx/js:tsc` |
| `@nx/node`   | ❌ NO (generators only) | `@nx/node:execute`                 | `@nx/js:node`               |
| `@nx/next`   | ✅ YES                  | `@nx/next:serve`                   | `@nx/next:server`           |
| `@nx/js`     | ✅ YES                  | N/A                                | `@nx/js:tsc`, `@nx/js:node` |
| `@nx/jest`   | ✅ YES                  | N/A                                | `@nx/jest:jest`             |
| `@nx/eslint` | ✅ YES                  | N/A                                | `@nx/eslint:lint`           |

## Configuration Creation Checklist

### 3. Project.json Structure Validation

- [ ] **Project metadata is complete**:
  - [ ] `name` matches directory name
  - [ ] `sourceRoot` points to correct src directory
  - [ ] `projectType` is either "application" or "library"
  - [ ] `tags` include appropriate scope and type

### 4. Build Target Configuration

- [ ] **Executor verification**:
  - [ ] Executor exists: `nx list @nx/<package>` shows the executor
  - [ ] Executor name is correct (no typos)
  - [ ] Required options are provided

- [ ] **File path validation**:
  - [ ] `main` entry point file exists
  - [ ] `tsConfig` file exists and is valid
  - [ ] `outputPath` directory is appropriate

### 5. Serve Target Configuration

- [ ] **NestJS Services**:
  - [ ] Uses `@nx/js:node` executor
  - [ ] `buildTarget` references correct build target
  - [ ] No additional serve-specific options unless needed

- [ ] **Next.js Applications**:
  - [ ] Uses `@nx/next:server` executor (NOT `@nx/next:serve`)
  - [ ] `buildTarget` references correct build target
  - [ ] `dev: true` for development mode
  - [ ] `port` is correctly configured

### 6. Test Target Configuration

- [ ] **Jest configuration**:
  - [ ] Uses `@nx/jest:jest` executor
  - [ ] `jestConfig` file exists and is valid
  - [ ] `outputs` includes coverage directory

### 7. Lint Target Configuration

- [ ] **ESLint configuration**:
  - [ ] Uses `@nx/eslint:lint` executor
  - [ ] `lintFilePatterns` includes appropriate file patterns
  - [ ] Patterns match actual project structure

## Post-Configuration Validation

### 8. Functional Testing (MANDATORY)

- [ ] **Individual project testing**:

  ```bash
  nx build <project-name>    # Must succeed
  nx serve <project-name>    # Must start without errors
  nx test <project-name>     # Must pass
  nx lint <project-name>     # Must pass
  ```

- [ ] **Integration testing**:
  ```bash
  npm run dev                # Must start all services
  npm run build              # Must build all projects
  npm run test               # Must pass all tests
  ```

### 9. Dependency Validation

- [ ] **Dependency graph check**:
  ```bash
  nx dep-graph               # Visual verification
  nx affected:build          # Affected projects build
  nx affected:test           # Affected projects test
  ```

### 10. Cache and Performance

- [ ] **Cache verification**:
  ```bash
  nx reset                   # Clear cache
  nx build <project>         # First build
  nx build <project>         # Second build should use cache
  ```

## Common Configuration Templates

### NestJS Service Template

```json
{
  "name": "service-name",
  "sourceRoot": "services/service-name/src",
  "projectType": "application",
  "tags": ["scope:backend", "type:service"],
  "targets": {
    "build": {
      "executor": "@nx/js:tsc",
      "outputs": ["{options.outputPath}"],
      "options": {
        "outputPath": "dist/services/service-name",
        "main": "services/service-name/src/main.ts",
        "tsConfig": "services/service-name/tsconfig.json"
      }
    },
    "serve": {
      "executor": "@nx/js:node",
      "options": {
        "buildTarget": "service-name:build"
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "outputs": ["{workspaceRoot}/coverage/{projectRoot}"],
      "options": {
        "jestConfig": "services/service-name/jest.config.json"
      }
    },
    "lint": {
      "executor": "@nx/eslint:lint",
      "outputs": ["{options.outputFile}"],
      "options": {
        "lintFilePatterns": ["services/service-name/**/*.ts"]
      }
    }
  }
}
```

### Next.js Application Template

```json
{
  "name": "app-name",
  "sourceRoot": "apps/app-name/src",
  "projectType": "application",
  "tags": ["scope:frontend", "type:app"],
  "targets": {
    "build": {
      "executor": "@nx/next:build",
      "outputs": ["{options.outputPath}"],
      "options": {
        "outputPath": "dist/apps/app-name"
      }
    },
    "serve": {
      "executor": "@nx/next:server",
      "options": {
        "buildTarget": "app-name:build",
        "dev": true,
        "port": 3000
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "outputs": ["{workspaceRoot}/coverage/{projectRoot}"],
      "options": {
        "jestConfig": "apps/app-name/jest.config.cjs"
      }
    },
    "lint": {
      "executor": "@nx/eslint:lint",
      "outputs": ["{options.outputFile}"],
      "options": {
        "lintFilePatterns": ["apps/app-name/**/*.{ts,tsx,js,jsx}"]
      }
    }
  }
}
```

### TypeScript Library Template

```json
{
  "name": "lib-name",
  "sourceRoot": "packages/lib-name/src",
  "projectType": "library",
  "tags": ["scope:shared", "type:lib"],
  "targets": {
    "build": {
      "executor": "@nx/js:tsc",
      "outputs": ["{options.outputPath}"],
      "options": {
        "outputPath": "dist/packages/lib-name",
        "main": "packages/lib-name/src/index.ts",
        "tsConfig": "packages/lib-name/tsconfig.lib.json"
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "outputs": ["{workspaceRoot}/coverage/{projectRoot}"],
      "options": {
        "jestConfig": "packages/lib-name/jest.config.json"
      }
    },
    "lint": {
      "executor": "@nx/eslint:lint",
      "outputs": ["{options.outputFile}"],
      "options": {
        "lintFilePatterns": ["packages/lib-name/**/*.ts"]
      }
    }
  }
}
```

## Emergency Recovery Procedures

### When Configuration Fails

1. **STOP immediately** - Don't proceed with broken configuration
2. **Identify the error** - Read the error message carefully
3. **Check executor availability** - `nx list @nx/<package>`
4. **Consult this checklist** - Follow the validation steps
5. **Fix the configuration** - Use correct executors
6. **Test thoroughly** - Verify all targets work
7. **Document the issue** - Add to troubleshooting docs

### Rollback Plan

If new configuration breaks existing functionality:

1. **Revert changes** - `git checkout -- project.json`
2. **Clear cache** - `nx reset`
3. **Verify functionality** - `npm run dev`
4. **Re-attempt with validation** - Follow this checklist

## Best Practices

### DO

- ✅ Always validate executor availability before use
- ✅ Test configuration changes immediately
- ✅ Use templates for consistent configuration
- ✅ Keep configurations minimal and focused
- ✅ Document any custom configurations

### DON'T

- ❌ Assume executor names without verification
- ❌ Copy configurations without understanding
- ❌ Skip functional testing
- ❌ Ignore TypeScript or linting errors
- ❌ Commit broken configurations

---

**Remember**: This checklist is mandatory for all project.json modifications.
Following it prevents the executor configuration errors that can halt
development.
