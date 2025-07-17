# ImagineCreator Makefile - Convenient commands for development

.PHONY: help dev build test lint clean install

help: ## Show this help message
	@echo "ImagineCreator Development Commands:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Install all dependencies
	npm install

dev: ## Start development servers (services + web)
	npm run dev

dev-web: ## Start only web application
	npm run dev:web

dev-services: ## Start only backend services
	npm run dev:backend

dev-infra: ## Start infrastructure services (docker)
	npm run dev:services

build: ## Build all applications
	npm run build

build-web: ## Build web application
	npm run build:web

build-services: ## Build backend services
	npm run build:services

test: ## Run all tests
	npm run test

test-web: ## Run web tests
	npm run test:web

test-services: ## Run service tests
	npm run test:services

test-coverage: ## Run tests with coverage
	npm run test:coverage

lint: ## Run linting
	npm run lint

lint-fix: ## Run linting with auto-fix
	npm run lint:fix

format: ## Format code
	npm run format

type-check: ## Run TypeScript type checking
	npm run type-check

clean: ## Clean build artifacts
	npm run clean

graph: ## Show dependency graph
	npm run graph

db-migrate: ## Run database migrations
	npm run db:migrate

db-seed: ## Seed database
	npm run db:seed

docker-build: ## Build Docker images
	npm run docker:build

docker-run: ## Run Docker containers
	npm run docker:run

# Development workflow shortcuts
setup: install dev-infra ## Setup development environment
	@echo "Development environment ready!"

reset: clean install ## Reset environment
	@echo "Environment reset complete!"

# Status checks
status: ## Show project status
	@echo "Project Status:"
	@echo "==============="
	@nx show projects
	@echo ""
	@echo "Recent commits:"
	@git log --oneline -5