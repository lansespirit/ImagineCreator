Manual Testing Guide for ImagineCreator Platform

  🚀 Prerequisites

  1. Start All Services

  # Start infrastructure (PostgreSQL, Redis, Kafka, MinIO)
  npm run dev:services

  # Start backend services (API Gateway, User Service, Template Service, etc.)
  npm run dev:backend

  # Start frontend (optional)
  npm run dev:frontend

  2. Service Endpoints

  - API Gateway: http://localhost:8090
  - User Service: http://localhost:8091
  - Template Service: http://localhost:8093
  - Frontend: http://localhost:3010 (if running)

  🔧 Testing Tools

  Recommended Tools:

  1. Postman or Insomnia (REST API testing)
  2. curl (Command line testing)
  3. Browser (Frontend testing)
  4. Database client (pgAdmin, DBeaver for PostgreSQL)

  📋 Test Scenarios

  1. User Authentication Tests

  A. User Registration

  curl -X POST http://localhost:8090/users/register \
    -H "Content-Type: application/json" \
    -d '{
      "email": "test@example.com",
      "password": "SecurePass123!",
      "firstName": "Test",
      "lastName": "User"
    }'

  Expected Result:
  - Status: 201 Created
  - Response: User object with ID, email, role

  B. User Login

  curl -X POST http://localhost:8090/users/login \
    -H "Content-Type: application/json" \
    -d '{
      "email": "test@example.com",
      "password": "SecurePass123!"
    }'

  Expected Result:
  - Status: 200 OK
  - Response: JWT tokens (access_token, refresh_token)

  C. Protected Route Access

  # Get profile (requires authentication)
  curl -X GET http://localhost:8090/users/profile \
    -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

  2. Template Service Tests

  A. Create Template

  curl -X POST http://localhost:8090/templates \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
    -d '{
      "title": "Cyberpunk Character",
      "description": "Generate cyberpunk-style characters",
      "promptText": "A {{character_type}} in cyberpunk style with {{lighting}} lighting",
      "parameters": {
        "character_type": {"type": "string", "options": ["warrior", "hacker"]},
        "lighting": {"type": "string", "options": ["neon", "dramatic"]}
      },
      "price": 4.99,
      "isPublic": true,
      "metadata": {
        "tags": {
          "industryDomain": ["gaming", "entertainment"],
          "artisticStyle": ["cyberpunk", "futuristic"],
          "subjectContent": ["character"]
        }
      }
    }'

  B. Search Templates (Tag-based)

  curl -X POST http://localhost:8090/templates/search \
    -H "Content-Type: application/json" \
    -d '{
      "query": "cyberpunk character design",
      "tags": {
        "artisticStyle": ["cyberpunk"],
        "subjectContent": ["character"]
      },
      "page": 1,
      "limit": 10
    }'

  C. AI Analysis Test

  curl -X POST http://localhost:8090/templates/ai-analysis \
    -H "Content-Type: application/json" \
    -d '{
      "userInput": "I need a template for creating futuristic city landscapes for my video game"
    }'

  Expected Result:
  - AI should extract: industry domain (gaming), subject content (cityscape), artistic style
  (futuristic)

  3. End-to-End Workflow Tests

  A. Complete User Journey

  1. Register → Login → Browse Templates → Search → Purchase/Use

  B. Template Creator Journey

  1. Login → Create Template → Test Template → Publish

  4. Error Handling Tests

  A. Invalid Authentication

  # Missing token
  curl -X GET http://localhost:8090/users/profile

  # Invalid token
  curl -X GET http://localhost:8090/users/profile \
    -H "Authorization: Bearer invalid_token"

  B. Validation Errors

  # Invalid email format
  curl -X POST http://localhost:8090/users/register \
    -H "Content-Type: application/json" \
    -d '{
      "email": "invalid-email",
      "password": "weak"
    }'

  🔍 Health Checks

  Service Health Endpoints

  # API Gateway health
  curl http://localhost:8090/health

  # User Service health  
  curl http://localhost:8091/health

  # Template Service health
  curl http://localhost:8093/health

  📊 Database Verification

  Check Data Directly

  -- Connect to PostgreSQL (port 5442)
  -- Database: imagine_creator
  -- User: imagine_user

  -- Check users table
  SELECT * FROM users;

  -- Check templates table  
  SELECT * FROM prompt_templates;

  -- Check template metadata
  SELECT title, metadata FROM prompt_templates
  WHERE metadata->'tags'->>'artisticStyle' ? 'cyberpunk';

  🐛 Common Issues & Troubleshooting

  1. Service Not Starting

  # Check if ports are in use
  netstat -tulpn | grep :8090

  # Check Docker services
  docker ps

  # Check logs
  docker logs imagine-postgres

  2. Database Connection Issues

  # Test PostgreSQL connection
  psql -h localhost -p 5442 -U imagine_user -d imagine_creator

  # Check Redis connection
  redis-cli -h localhost -p 6389 ping

  3. Authentication Issues

  - Verify JWT tokens aren't expired
  - Check user exists in database
  - Ensure correct Authorization header format

  📝 Test Checklist

  ✅ Basic Functionality

  - User registration works
  - User login returns valid JWT
  - Protected routes require authentication
  - Template creation works
  - Template search works
  - AI analysis extracts tags correctly

  ✅ Edge Cases

  - Duplicate email registration fails gracefully
  - Invalid credentials return 401
  - Empty search queries handled
  - Large template metadata works
  - Special characters in templates

  ✅ Performance

  - Search responds within 2 seconds
  - AI analysis responds within 5 seconds
  - Multiple concurrent users work
  - Large result sets paginate correctly

  ✅ Security

  - Passwords are hashed
  - JWT tokens expire appropriately
  - Private templates not accessible to others
  - Input validation prevents injection

  📈 Monitoring

  Check Service Metrics

  - Response times
  - Error rates
  - Active users
  - Database query performance