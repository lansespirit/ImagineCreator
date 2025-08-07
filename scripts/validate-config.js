#!/usr/bin/env node

/**
 * Configuration Consistency Validator
 * 
 * This script validates configuration consistency across the ImagineCreator monorepo
 * ensuring that all services follow the same standards and configurations are aligned.
 */

const fs = require('fs');
const path = require('path');

const COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  bold: '\x1b[1m'
};

class ConfigValidator {
  constructor() {
    this.errors = [];
    this.warnings = [];
    this.passed = [];
    this.rootPath = process.cwd();
  }

  log(message, color = COLORS.reset) {
    console.log(`${color}${message}${COLORS.reset}`);
  }

  error(message) {
    this.errors.push(message);
    this.log(`❌ ERROR: ${message}`, COLORS.red);
  }

  warning(message) {
    this.warnings.push(message);
    this.log(`⚠️  WARNING: ${message}`, COLORS.yellow);
  }

  success(message) {
    this.passed.push(message);
    this.log(`✅ PASSED: ${message}`, COLORS.green);
  }

  info(message) {
    this.log(`ℹ️  INFO: ${message}`, COLORS.blue);
  }

  readJsonFile(filePath) {
    try {
      const fullPath = path.join(this.rootPath, filePath);
      if (!fs.existsSync(fullPath)) {
        return null;
      }
      return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    } catch (error) {
      this.error(`Failed to read ${filePath}: ${error.message}`);
      return null;
    }
  }

  validateTypescriptConfigs() {
    this.info('Validating TypeScript configurations...');
    
    const services = [
      'services/user-service',
      'services/api-gateway',
      'services/ai-agent-service',
      'services/analytics-service',
      'services/generation-service',
      'services/template-service',
      'services/notification-service'
    ];

    const requiredStrictOptions = {
      strict: true,
      noImplicitAny: true,
      strictNullChecks: true,
      strictFunctionTypes: true,
      exactOptionalPropertyTypes: true,
      noUncheckedIndexedAccess: true
    };

    let allServicesCompliant = true;

    services.forEach(service => {
      const tsConfig = this.readJsonFile(`${service}/tsconfig.json`);
      if (!tsConfig) {
        this.error(`Missing tsconfig.json in ${service}`);
        allServicesCompliant = false;
        return;
      }

      const compilerOptions = tsConfig.compilerOptions || {};
      
      Object.entries(requiredStrictOptions).forEach(([option, expectedValue]) => {
        if (compilerOptions[option] !== expectedValue) {
          this.error(`${service}/tsconfig.json: ${option} should be ${expectedValue}, got ${compilerOptions[option]}`);
          allServicesCompliant = false;
        }
      });
    });

    if (allServicesCompliant) {
      this.success('All services have consistent TypeScript strict mode configurations');
    }
  }

  validatePackageVersions() {
    this.info('Validating package versions consistency...');
    
    const rootPkg = this.readJsonFile('package.json');
    if (!rootPkg) return;

    const services = [
      'services/user-service',
      'services/api-gateway', 
      'services/ai-agent-service',
      'services/analytics-service',
      'services/generation-service',
      'services/template-service',
      'services/notification-service'
    ];

    const criticalDeps = [
      '@nestjs/common',
      '@nestjs/core',
      '@nestjs/swagger',
      'typescript',
      '@ag-ui/client',
      '@ag-ui/core'
    ];

    const versionMap = new Map();
    
    services.forEach(service => {
      const pkg = this.readJsonFile(`${service}/package.json`);
      if (!pkg) return;
      
      const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
      
      criticalDeps.forEach(dep => {
        if (allDeps[dep]) {
          if (!versionMap.has(dep)) {
            versionMap.set(dep, new Set());
          }
          versionMap.get(dep).add(`${service}: ${allDeps[dep]}`);
        }
      });
    });

    versionMap.forEach((versions, dep) => {
      if (versions.size > 1) {
        this.warning(`Inconsistent versions for ${dep}:`);
        versions.forEach(version => {
          this.log(`  - ${version}`, COLORS.yellow);
        });
      } else {
        this.success(`Consistent version for ${dep}`);
      }
    });
  }

  validateEnvFiles() {
    this.info('Validating environment file consistency...');
    
    const envFile = this.readEnvFile('.env');
    const envExampleFile = this.readEnvFile('.env.example');
    
    if (!envFile || !envExampleFile) {
      this.error('Missing .env or .env.example files');
      return;
    }

    // Check for port conflicts
    const ports = new Map();
    
    Object.entries(envFile).forEach(([key, value]) => {
      if (key.includes('PORT') && !isNaN(value)) {
        if (ports.has(value)) {
          this.error(`Port conflict: ${value} used by both ${ports.get(value)} and ${key}`);
        } else {
          ports.set(value, key);
        }
      }
    });

    // Check database consistency
    const dbKeys = ['DB_PASSWORD', 'DATABASE_URL'];
    dbKeys.forEach(key => {
      if (envFile[key] && envExampleFile[key]) {
        if (key === 'DATABASE_URL' || key === 'DB_PASSWORD') {
          // For these keys, check if they follow the same pattern
          if (key === 'DB_PASSWORD' && 
              envFile[key] !== envExampleFile[key] && 
              envFile[key] !== 'secure_password') {
            this.warning(`${key} differs between .env and .env.example - ensure consistency`);
          }
        }
      }
    });

    this.success('Environment file validation completed');
  }

  readEnvFile(filePath) {
    try {
      const fullPath = path.join(this.rootPath, filePath);
      if (!fs.existsSync(fullPath)) {
        return null;
      }
      
      const content = fs.readFileSync(fullPath, 'utf8');
      const env = {};
      
      content.split('\\n').forEach(line => {
        const match = line.match(/^([^=]+)=(.*)$/);
        if (match) {
          env[match[1].trim()] = match[2].trim();
        }
      });
      
      return env;
    } catch (error) {
      this.error(`Failed to read ${filePath}: ${error.message}`);
      return null;
    }
  }

  validateDatabaseSchemas() {
    this.info('Validating database schema isolation...');
    
    const services = [
      { name: 'user-service', schema: 'user_service' },
      { name: 'notification-service', schema: 'notification_service' }
    ];
    
    services.forEach(({ name, schema }) => {
      const dataSourcePath = `services/${name}/src/data-source.ts`;
      try {
        const fullPath = path.join(this.rootPath, dataSourcePath);
        if (fs.existsSync(fullPath)) {
          const content = fs.readFileSync(fullPath, 'utf8');
          if (content.includes(`schema: '${schema}'`)) {
            this.success(`${name} uses correct schema isolation: ${schema}`);
          } else {
            this.error(`${name} missing or incorrect schema configuration`);
          }
        } else {
          this.warning(`${name} missing data-source.ts file`);
        }
      } catch (error) {
        this.error(`Failed to validate ${name} schema: ${error.message}`);
      }
    });
  }

  generateReport() {
    this.log('\\n' + '='.repeat(60), COLORS.bold);
    this.log('CONFIGURATION VALIDATION REPORT', COLORS.bold);
    this.log('='.repeat(60), COLORS.bold);
    
    this.log(`\\n✅ Passed: ${this.passed.length}`, COLORS.green);
    this.log(`⚠️  Warnings: ${this.warnings.length}`, COLORS.yellow);
    this.log(`❌ Errors: ${this.errors.length}`, COLORS.red);
    
    if (this.errors.length === 0) {
      this.log('\\n🎉 All critical configuration checks passed!', COLORS.green);
      return true;
    } else {
      this.log('\\n🚨 Configuration issues found that need attention:', COLORS.red);
      this.errors.forEach(error => {
        this.log(`  - ${error}`, COLORS.red);
      });
      return false;
    }
  }

  async run() {
    this.log('🔍 Starting configuration validation...', COLORS.bold);
    
    this.validateTypescriptConfigs();
    this.validatePackageVersions();
    this.validateEnvFiles();
    this.validateDatabaseSchemas();
    
    return this.generateReport();
  }
}

// Run if called directly
if (require.main === module) {
  const validator = new ConfigValidator();
  validator.run().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = ConfigValidator;