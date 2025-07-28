# AI Agent System

## Overview

The AI Agent System is the intelligent orchestration layer for ImagineCreator,
providing automated multi-step image creation workflows through specialized AI
agents. The system integrates the AG-UI protocol for real-time communication and
extends it with custom events for image generation workflows.

## Architecture

### Core Components

```
┌─────────────────────────────────────────────────────────────────┐
│                     Frontend (Next.js)                         │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Agent Chat    │  │  Workflow UI    │  │  Collaboration  │ │
│  │   Interface     │  │                 │  │    Interface    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                    WebSocket + AG-UI Events
                              │
┌─────────────────────────────────────────────────────────────────┐
│                 AI Agent Service (NestJS)                      │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  Agent Manager  │  │  Event Router   │  │  State Manager  │ │
│  │                 │  │                 │  │                 │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ Template Agent  │  │Generation Agent │  │Workflow Agent   │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐                      │
│  │Collaboration Ag.│  │ Analytics Agent │                      │
│  └─────────────────┘  └─────────────────┘                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                         API Gateway
                              │
┌─────────────────────────────────────────────────────────────────┐
│                    Microservices                               │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  User Service   │  │Template Service │  │Generation Svc   │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐                      │
│  │Analytics Service│  │   OpenAI API    │                      │
│  └─────────────────┘  └─────────────────┘                      │
└─────────────────────────────────────────────────────────────────┘
```

### Specialized Agents

#### 1. Template Agent

**Responsibility**: Template discovery, optimization, and management

- Intelligent template search with semantic understanding
- Template quality assessment and recommendations
- Prompt optimization and enhancement
- Integration with Template Management System

#### 2. Generation Agent

**Responsibility**: Image generation coordination and optimization

- Multi-model generation strategies (gpt-image-1, recraft, imagen 4)
- Quality assessment and retry logic
- Generation parameter optimization
- Result caching and storage coordination

#### 3. Workflow Agent

**Responsibility**: Multi-step workflow orchestration and management

- Complex workflow definition and execution
- Agent coordination and handoff management
- Progress tracking and state persistence
- Error handling and recovery strategies

#### 4. Collaboration Agent ⚠️ **Phase 2 Enhancement**

**Responsibility**: Real-time collaboration and sharing management

- Multi-user session coordination
- Real-time updates and synchronization
- Permission management for shared workflows
- Conflict resolution in collaborative editing

#### 5. Analytics Agent ⚠️ **Phase 2 Enhancement**

**Responsibility**: Usage analytics and performance optimization

- User behavior analysis and insights
- System performance monitoring
- Recommendation engine for workflow improvements
- A/B testing for generation parameters

## AG-UI Integration

> **📖 Reference Documentation**: The AG-UI protocol is a custom event-driven
> architecture for AI agent interactions. For complete understanding, see
> [AG-UI Developer Guide](../../specialized/ag-ui-guide/README.md) which covers
> architecture, events, types, and implementation patterns.

### Extended Event System

The system extends AG-UI's 16 standard events with custom image generation
events:

**Standard AG-UI Events (Used)**:

- `request` - Agent task initiation
- `response` - Agent task completion
- `error` - Error handling and recovery
- `tool_call` - Service integration calls
- `tool_result` - Service response handling
- `progress` - Real-time progress updates
- `stream_start` / `stream_end` - Streaming operations
- `context_update` - State synchronization

**Custom Extensions**:

- `template_discovered` - Template recommendation events
- `generation_started` - Image generation initiation
- `generation_progress` - Generation progress updates
- `generation_completed` - Generation completion
- `workflow_step_completed` - Multi-step workflow progress
- `collaboration_update` - Real-time collaboration events ⚠️ **Phase 2**
- `optimization_suggestion` - AI-powered optimization recommendations

### State Management

**Custom State Architecture with AG-UI Synchronization**:

- **Agent State**: Individual agent context and memory
- **Workflow State**: Multi-step workflow progress and data
- **User Session State**: User-specific preferences and history
- **Collaboration State**: Shared workspace state for multi-user sessions ⚠️
  **Phase 2**

**Storage Strategy**:

- **Redis**: Session state, cache, real-time collaboration ⚠️ **Phase 2**
- **PostgreSQL**: Persistent workflow history, user preferences
- **AG-UI State Sync**: Real-time frontend-backend state synchronization

### WebSocket Communication

**AG-UI Event Protocol over WebSocket**:

- Bi-directional event streaming
- Real-time progress updates
- Multi-agent coordination events
- Collaborative session management ⚠️ **Phase 2**

## Key Features

### 1. Intelligent Workflow Automation

- **Smart Template Discovery**: AI-powered template recommendation based on user
  intent
- **Multi-Step Generation**: Automated refinement through multiple generation
  cycles
- **Quality Assessment**: Automated quality scoring and improvement suggestions
- **Parameter Optimization**: AI-driven parameter tuning for better results

### 2. Real-Time Collaboration ⚠️ **Phase 2 Enhancement**

- **Multi-User Workflows**: Shared workspace for collaborative creation
- **Live Updates**: Real-time synchronization of all workflow changes
- **Role-Based Access**: Different permission levels for team members
- **Conflict Resolution**: Automated handling of concurrent edits

### 3. Advanced Error Handling

- **3-Retry Strategy**: Automatic retry with parameter optimization
- **Graceful Degradation**: Fallback strategies for failed operations
- **User Notification**: Clear error communication and resolution guidance
- **Recovery Workflows**: Automated recovery from partial failures

### 4. Performance Optimization

- **Result Caching**: Intelligent caching of generation results
- **Batch Processing**: Efficient handling of multiple concurrent requests
- **Load Balancing**: Dynamic distribution across available AI models
- **Resource Management**: Optimized usage of API quotas and limits

## Technology Stack

> **📋 Complete Reference**: See
> [Technology Stack Guide](../../architecture/tech-stack.md) for detailed
> version matrix, configuration examples, and compatibility requirements.

### Backend Infrastructure

- **Framework**: NestJS 11.1.3 with dependency injection
- **Language**: TypeScript 5.8.3 (strict mode)
- **Communication**: WebSocket with AG-UI event protocol
- **State Storage**: Redis + PostgreSQL
- **API Integration**: OpenAI compatible APIs (gpt-image-1, recraft, imagen 4)

### AG-UI Integration

- **Protocol**: Extended AG-UI event system
- **Client**: Custom AG-UI client with WebSocket transport
- **State Management**: AG-UI state with custom persistence
- **Streaming**: Real-time updates via Observable streams

### Microservices Integration

- **Gateway**: All external calls through API Gateway
- **Authentication**: JWT-based with User Management System
- **Template Access**: Integration with Template Management System
- **Analytics**: Real-time metrics via Analytics Service ⚠️ **Phase 2**

## Development Status

### Implementation Progress

- **Architecture Design**: ✅ Completed
- **AG-UI Integration**: 🔄 In Progress (60% complete)
- **Core Agents**: 🔄 In Progress (Template + Generation + Workflow)
- **WebSocket Infrastructure**: ⏳ Planned
- **OpenAI Compatible API Integration**: ⏳ Planned (gpt-image-1, recraft,
  imagen 4)
- **Frontend Integration**: ⏳ Planned

### Current Capabilities (MVP Phase 1)

- Basic agent structure with AG-UI protocol
- Event-driven architecture foundation
- Custom state management implementation
- API Gateway integration patterns
- Template discovery and image generation agents
- Multi-step workflow orchestration

### Phase 2 Enhancements

- **Collaboration Agent**: Real-time multi-user workflows
- **Analytics Agent**: Performance monitoring and insights
- **Advanced Collaboration**: Live editing and conflict resolution
- **Enhanced Analytics**: ML-powered optimization recommendations

## Getting Started

### Prerequisites

- Node.js 18+
- Redis server
- PostgreSQL database
- OpenAI API access (compatible with gpt-image-1, recraft, imagen 4)
- Running API Gateway and core services

### Environment Configuration

> **🔧 Complete Setup Guide**: See
> [Environment Variables Best Practices](../../development/environment-variables-best-practices.md)
> for detailed configuration examples and security guidelines.

```env
# AI Model Configuration
OPENAI_API_KEY=your-openai-api-key
OPENAI_BASE_URL=https://api.openai.com/v1  # Default, can be changed for compatible APIs
OPENAI_MODEL_IMAGE=gpt-image-1             # Primary image generation model
OPENAI_MODEL_FALLBACK=recraft              # Fallback model

# AG-UI Configuration
AGUI_WEBSOCKET_PORT=8092
AGUI_EVENT_TIMEOUT=30000
AGUI_RETRY_ATTEMPTS=3

# For complete configuration, see environment variables guide above
```

## Integration Points

### User Management System Integration

- **Authentication**: JWT token validation for agent access
- **Authorization**: Role-based permissions for agent operations
- **User Context**: User preferences and history in agent memory
- **Subscription Limits**: Tier-based usage quotas and restrictions

### Template Management System Integration

- **Template Discovery**: Intelligent search and recommendation
- **Template Optimization**: AI-powered prompt enhancement
- **Usage Tracking**: Template usage analytics and insights
- **Quality Assessment**: Automated template quality scoring

### Generation Service Integration

- **Model Coordination**: Multi-model generation strategies
- **Parameter Optimization**: AI-driven parameter tuning
- **Result Management**: Generation result storage and caching
- **Quality Control**: Automated quality assessment and filtering

### Analytics Service Integration ⚠️ **Phase 2**

- **Usage Metrics**: Agent operation tracking and analytics
- **Performance Monitoring**: Agent efficiency and success rates
- **User Behavior**: Workflow pattern analysis and insights
- **Optimization Insights**: Data-driven improvement recommendations

## Related Documentation

- **[Requirements](./requirements.md)** - Detailed business and technical
  requirements
- **[Architecture](./architecture.md)** - System architecture and design
  patterns
- **[Data Models](./data-models.md)** - TypeScript entities and interfaces
- **[API Specification](./api-specification.md)** - REST API and WebSocket
  events
- **[Implementation Guide](./implementation-guide.md)** - Step-by-step
  development guide

## Quick Links

- **[AG-UI Protocol Guide](../../specialized/ag-ui-guide/README.md)** - Complete
  AG-UI integration reference with architecture, events, and implementation
  patterns
- **[User Management](../user-management/README.md)** - Authentication and
  authorization
- **[Template Management](../template-management/README.md)** - Template system
  integration
- **[Analytics System](../analytics/README.md)** - Metrics and monitoring
  integration ⚠️ **Phase 2**
- **[Technology Stack](../../architecture/tech-stack.md)** - Complete technology
  reference
- **[Environment Setup](../../development/environment-variables-best-practices.md)** -
  Configuration guide
