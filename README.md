# ImagineCreator - AI-Powered Image Creation Platform

[![Nx](https://img.shields.io/badge/Nx-21.2.4-blue.svg)](https://nx.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15.4.1-black.svg)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.1.3-red.svg)](https://nestjs.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22.17.0-green.svg)](https://nodejs.org/)

## 🚀 Project Overview

ImagineCreator is an AI-powered intelligent image creation platform built with a
modern microservices architecture. Through specialized AI Agents, it provides
end-to-end image creation solutions from requirement analysis to final delivery.

### ✨ Key Features

- **🤖 AI-Powered Generation**: Advanced AI agents for intelligent image
  creation
- **📊 Real-Time Analytics**: Comprehensive metrics and performance monitoring
- **🎨 Template System**: Smart templates for rapid content creation
- **👥 User Management**: Complete authentication and authorization
- **📈 Multi-format Export**: JSON, CSV, Excel data export capabilities
- **🔄 Live Updates**: Real-time dashboard via WebSocket connections

### 🏗️ Architecture & Technology

**Complete system architecture and technical details**:
[📖 Architecture Overview](./docs/technical/ARCHITECTURE.md)

**Technology Stack**:

- **Frontend**: Next.js 15.4.1 + React 19.1.0 + TypeScript 5.8.3
- **Backend**: NestJS 11.1.3 + Node.js 22.17.0 LTS microservices
- **Database**: PostgreSQL 17 + Redis 8 + Apache Kafka 7.8.0
- **Infrastructure**: Docker + Kubernetes + Nx 21.2.4 Monorepo
- **AI/ML**: Multiple AI model integrations

**Project Structure**:
[📁 Complete Structure](./docs/technical/ARCHITECTURE.md#project-structure)

## Quick Start

### Prerequisites

- Node.js 22.17.0+ (LTS)
- npm 11.4.2+
- Docker & Docker Compose
- Git

### Development Environment Setup

1. **Clone the project**

```bash
git clone <repository-url>
cd imagine-creator
```

2. **Install dependencies**

```bash
# Install all dependencies
npm install

# Or use convenience command
make install
```

3. **Start development environment**

```bash
# Method 1: Using npm scripts
npm run dev:services    # Start infrastructure services
npm run dev             # Start application services

# Method 2: Using Makefile (recommended)
make setup              # Initialize complete development environment
make dev                # Start development server

# Method 3: Step-by-step startup
npm run dev:services    # Docker infrastructure
npm run dev:backend     # Backend microservices
npm run dev:web         # Frontend application
```

4. **Access applications**

- Frontend app: http://localhost:3010
- API Gateway: http://localhost:8090
- User Service: http://localhost:8091
- Template Service: http://localhost:8093
- MinIO Console: http://localhost:9011

### Environment Variables Configuration

Copy environment variable template:

```bash
cp .env.example .env
```

Modify environment variable configuration as needed.

## 🔧 Development Status & Progress

### ✅ **Production Ready Services**

- **API Gateway**: Complete routing & authentication infrastructure
- **User Service**: Full user management, authentication & authorization
- **Template Service**: Complete template management with intelligent search
- **Analytics Service**: Comprehensive metrics & analytics tracking
- **AI Agent Service**: Complete AI orchestration & task management

### 🚧 **In Development**

- **Generation Service**: Core structure in place, image generation features
  pending

### ✅ **Complete Applications**

- **Web Application (3,370 lines)**: Full user interface with dashboard,
  authentication, profile management, gallery, and image creation
- **Admin Dashboard (1,613 lines)**: Complete admin interface with user
  management, analytics dashboards, and system monitoring
- **UI Component Library (4,938 lines)**: Comprehensive design system with
  reusable components, Storybook integration, and complete testing coverage

### 🏗️ **Infrastructure Status**

- ✅ **Nx 21.2.4 Monorepo**: Complete setup with smart caching & dependency
  analysis
- ✅ **Docker Environment**: PostgreSQL 17, Redis 8, Kafka 7.8.0, MinIO ready
- ✅ **TypeScript 5.8.3**: Strict mode enabled across all projects
- ✅ **Testing Infrastructure**: Jest setup with coverage reporting
- ✅ **Code Quality**: ESLint, Prettier, automated validation

## 📊 Metrics & Analytics

ImagineCreator includes a comprehensive metrics system for real-time insights
and business intelligence.

**Complete metrics documentation**:
[📈 Metrics System Overview](./docs/features/metrics-system-overview.md)  
**API specifications**: [📖 Analytics API](./docs/api/analytics-api.md)

## 🚀 Deployment

**Local development**: [🐳 Docker Setup](./docs/deployment/docker-setup.md)  
**Production deployment**:
[☁️ Kubernetes Guide](./docs/deployment/kubernetes-guide.md)  
**CI/CD pipeline**: [🔄 Deployment Overview](./docs/deployment/README.md)

## 📁 Project Structure

**Complete architecture overview**:
[🏗️ System Architecture](./docs/technical/ARCHITECTURE.md)  
**Port configuration**:
[🔌 Port Configuration](./docs/technical/PORT_CONFIGURATION.md)  
**Dependency rules**:
[📦 Dependency Management](./docs/technical/ARCHITECTURE.md#dependency-boundaries)

## 🔍 Documentation & Support

### 📚 Complete Documentation

- **📖 Documentation Hub**: [📋 Navigation Guide](./docs/NAVIGATION.md) - Master
  documentation index
- **🏗️ Architecture**:
  [📐 Technical Architecture](./docs/technical/ARCHITECTURE.md) - Complete
  system design
- **⚡ Quick Setup**:
  [🚀 Development Setup](./docs/dev-guides/DEVELOPMENT_SETUP.md) - Environment
  configuration
- **🔌 API Reference**: [📊 API Documentation](./docs/api/README.md) - All
  service APIs
- **🔒 Security**: [🛡️ Security Guide](./docs/security/README.md) -
  Authentication & authorization
- **📊 Best Practices**:
  [✨ Coding Standards](./docs/best-practices/README.md) - Development
  guidelines

### 🆘 Getting Help

- **Environment Issues**: See
  [Development Setup Troubleshooting](./docs/dev-guides/DEVELOPMENT_SETUP.md#troubleshooting)
- **TypeScript Errors**: Check
  [TypeScript Best Practices](./docs/best-practices/typescript-best-practices.md)
- **Testing Problems**: See
  [Testing Troubleshooting Guide](./docs/testing-troubleshooting-guide.md)
- **API Questions**: Refer to service-specific documentation in
  [API docs](./docs/api/)
- **Development Context**: See [CLAUDE.md](./CLAUDE.md) for project-specific
  guidance

## 🔧 Troubleshooting

**Common development issues and solutions**:
[🛠️ Development Setup Guide](./docs/dev-guides/DEVELOPMENT_SETUP.md#troubleshooting)  
**Testing
problems**:
[🧪 Testing Troubleshooting](./docs/testing-troubleshooting-guide.md)  
**Nx configuration issues**:
[⚙️ Nx Configuration Validation](./docs/NX_CONFIGURATION_VALIDATION.md)

## Contributing Guidelines

1. Fork the project
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Create Pull Request

## License

MIT License

## Contact

- Project Homepage: [GitHub Repository]
- Issue Reporting: [GitHub Issues]
- Technical Documentation: [docs/](./docs/INDEX.md)

## Changelog

- **2024-07-17**: Migrated to Nx monorepo architecture
- **2024-07-15**: Initial project setup
