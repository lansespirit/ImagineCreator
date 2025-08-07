# ImagineCreator Backend

Unified backend monolith application for the ImagineCreator platform.

## 🏗️ Architecture

This is a modular monolith built with NestJS that consolidates all microservices into a single application:

- **Users Module**: Authentication, user management, profiles
- **Templates Module**: Template management and search 
- **Generation Module**: Image generation orchestration
- **AI Agents Module**: AI service integration
- **Analytics Module**: Metrics and reporting
- **Notifications Module**: Cross-system notifications

## 🚀 Quick Start

### Prerequisites

- Node.js 22.17.0+
- PostgreSQL 17 running on port 5442
- npm 11.4.2+

### Development Setup

1. **Install dependencies** (from project root):
   ```bash
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp backend/.env.example backend/.env.local
   # Edit .env.local with your database credentials
   ```

3. **Start PostgreSQL**:
   ```bash
   npm run dev:services  # Starts Docker infrastructure
   ```

4. **Run database migrations**:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. **Start the backend**:
   ```bash
   npm run dev:backend
   # OR from project root: npm run dev  (starts backend + web)
   ```

The backend will be available at: http://localhost:8090

## 📚 API Documentation

When running in development, Swagger documentation is available at:
http://localhost:8090/api/docs

## 🏭 Available Scripts

```bash
# Development
npm run dev:backend        # Start backend only
npm run start:dev         # Start with auto-reload
npm run start:debug       # Start with debug mode

# Testing
npm run test              # Run unit tests
npm run test:watch        # Run tests in watch mode
npm run test:cov          # Run with coverage
npm run test:e2e          # Run end-to-end tests

# Production
npm run build             # Build for production
npm run start:prod        # Start production server

# Database
npm run migration:generate # Generate new migration
npm run migration:run      # Run pending migrations
npm run seed              # Seed database with test data

# Code Quality
npm run lint              # Lint code
npm run type-check        # TypeScript type checking
```

## 📂 Module Structure

```
src/
├── modules/
│   ├── users/              # User management & auth
│   ├── templates/          # Template management  
│   ├── generation/         # Image generation
│   ├── ai-agents/          # AI service integration
│   ├── analytics/          # Metrics & analytics
│   └── notifications/      # Cross-system notifications
├── common/                 # Shared utilities
│   ├── filters/           # Exception filters
│   ├── guards/            # Auth guards
│   ├── interceptors/      # Request/response interceptors
│   └── controllers/       # Health check, etc.
├── config/                # Configuration management
└── main.ts                # Application bootstrap
```

## 🔧 Configuration

Environment variables are validated on startup. See `.env.example` for all available options.

### Required Variables

```env
DB_HOST=localhost
DB_PORT=5442  
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=imagine_creator
JWT_SECRET=your-secure-secret
```

### Optional Variables

- External AI service API keys
- Email provider configuration  
- Storage provider settings
- Analytics configuration

## 🏃‍♂️ Migration from Microservices

This backend application replaces the following microservices:

- `api-gateway` (port 8090) → Main app routing
- `user-service` (port 8091) → `users` module
- `template-service` (port 8093) → `templates` module  
- `generation-service` (port 8094) → `generation` module
- `ai-agent-service` (port 8092) → `ai-agents` module
- `analytics-service` (port 8095) → `analytics` module
- `notification-service` (port 8096) → `notifications` module

### Benefits of Monolith Approach

- ✅ **Simpler Development**: Single application to run and debug
- ✅ **ACID Transactions**: Database consistency across modules
- ✅ **Reduced Latency**: No HTTP/Kafka serialization overhead
- ✅ **Easier Testing**: Integrated test suite
- ✅ **Simplified Deployment**: Single deployment artifact
- ✅ **Future Flexibility**: Can extract modules back to microservices

## 🧪 Testing

The application uses Jest with TypeScript for testing:

```bash
# Unit tests
npm run test

# Integration tests  
npm run test:e2e

# Test coverage
npm run test:cov
```

### Test Structure

```
test/
├── unit/          # Module unit tests
├── integration/   # Cross-module integration tests  
└── e2e/          # End-to-end API tests
```

## 🐳 Docker Support

Build Docker image:

```bash
docker build -t imagine-creator-backend .
docker run -p 8090:8090 imagine-creator-backend
```

## 🔍 Health Checks

- **Basic**: `GET /health`
- **Detailed**: `GET /health/detailed`

## 📈 Performance

The monolith architecture provides:

- Direct method calls instead of HTTP requests
- Single database connection pool
- Reduced network overhead  
- Simplified caching strategies

## 🛡️ Security

- JWT-based authentication
- Role-based authorization (RBAC)
- Request rate limiting
- Input validation with class-validator
- CORS configuration
- Security headers

## 🔄 Development Workflow

1. Make changes to any module
2. Tests run automatically
3. TypeScript compilation validates changes
4. Hot reload updates the running application
5. Use Swagger docs to test API endpoints

## 📝 Contributing

1. Follow the established module patterns
2. Add tests for new functionality
3. Update API documentation
4. Ensure TypeScript strict mode compliance
5. Run linting and type checking before commits