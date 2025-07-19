# AG-UI Developer Guide

A comprehensive guide for integrating and using the Agent User Interaction
Protocol (AG-UI) SDK in your applications.

## Overview

AG-UI is a powerful SDK that provides a standardized way to build AI agent
interfaces using a streaming event-based architecture. This guide collection
provides everything you need to successfully integrate AG-UI into your projects.

### What is AG-UI?

AG-UI bridges AI agents and frontend applications using a lightweight,
event-driven protocol. It standardizes how front-end applications connect to AI
agents, providing:

- **Event-Driven Communication**: Real-time streaming updates through 16
  standardized event types
- **Type Safety**: Full TypeScript support with Zod schema validation
- **Extensible Architecture**: Plugin system for custom agent implementations
- **Protocol Agnostic**: Support for HTTP, WebSocket, and custom transport
  layers
- **Built-in State Management**: Persistent state synchronization and mutation
  handling

### Package Structure

```
@ag-ui/
├── core/           # Core types, events, and validation schemas
├── client/         # Agent implementations and subscriber system
├── encoder/        # Protocol buffer encoding utilities
└── proto/          # Protocol buffer definitions
```

## Guide Collection

This guide is organized into 6 comprehensive documents, each focusing on
specific aspects of AG-UI development:

### 1. [Architecture Overview](./1-architecture-overview.md)

**Start here** - Understanding the core concepts and architecture

- **Core Concepts**: Protocol overview, message system, tool system, context
  system
- **Event-Driven Architecture**: 16 event types and their lifecycle
- **Data Flow**: How information flows through the system
- **Integration Points**: Where AG-UI fits in your architecture

**When to read**: First-time users, system architects, anyone wanting to
understand the big picture

### 2. [Core Types Reference](./2-core-types-reference.md)

**Deep dive** - Complete reference for all types and interfaces

- **Message Types**: User, Assistant, System, Developer, Tool messages
- **Tool System**: Tool definitions, function calls, parameter schemas
- **Context System**: Providing additional information to agents
- **Configuration Types**: Agent setup and configuration options
- **Validation**: Using Zod schemas for type safety

**When to read**: When implementing specific features, need type information, or
setting up validation

### 3. [Event System Guide](./3-event-system-guide.md)

**Implementation focused** - How to handle events and build reactive UIs

- **Event Types**: Lifecycle, Message, Tool, State, and Special events
- **Event Handling**: Patterns for filtering, grouping, buffering, and
  transforming events
- **Subscriber Implementation**: Building custom event subscribers
- **State Management**: Handling state changes through events
- **Real-time Updates**: Creating responsive user interfaces

**When to read**: Building UI components, implementing event handlers, or
working with real-time updates

### 4. [Agent Implementation Patterns](./4-agent-implementation-patterns.md)

**Advanced** - Custom agent patterns and advanced implementations

- **Agent Architecture**: Understanding AbstractAgent and lifecycle
- **HTTP Agent**: Built-in HTTP implementation and customization
- **Custom Agents**: WebSocket, local, and multi-agent patterns
- **Configuration**: Environment-based and dynamic configuration
- **State Management**: Persistent and validated state patterns
- **Tool Integration**: Tool-aware agents and async handling

**When to read**: Creating custom agents, advanced configurations, or building
complex agent workflows

### 5. [Integration Examples](./5-integration-examples.md)

**Practical** - Real-world examples and complete implementations

- **React Integration**: Components, hooks, and state management
- **Vue Integration**: Vue 3 composition API examples
- **Next.js Integration**: API routes and SSR considerations
- **Express.js Backend**: Server-side implementation patterns
- **Complete Applications**: Full chat applications and tool-enabled agents
- **Multi-Agent Workflows**: Orchestrating multiple agents

**When to read**: Starting a new project, need working examples, or integrating
with specific frameworks

### 6. [Troubleshooting & Best Practices](./6-troubleshooting-best-practices.md)

**Essential** - Common issues, performance optimization, and production
guidelines

- **Common Issues**: Connection problems, event stream issues, state management
- **Performance**: Optimization strategies for high-frequency events
- **Error Handling**: Comprehensive error handling and recovery patterns
- **Security**: Authentication, authorization, and input validation
- **Testing**: Unit testing, integration testing, and mocking strategies
- **Production**: Deployment guidelines, monitoring, and debugging

**When to read**: Debugging issues, optimizing performance, or preparing for
production deployment

## Quick Start

### Installation

```bash
npm install @ag-ui/core @ag-ui/client
```

### Basic Usage

```typescript
import { HttpAgent } from '@ag-ui/client';
import { Tool } from '@ag-ui/core';

// Create agent
const agent = new HttpAgent({
  url: 'https://api.example.com/agent',
  headers: { Authorization: 'Bearer your-token' },
});

// Set up event handling
agent.subscribe({
  onTextMessageContentEvent: ({ textMessageBuffer }) => {
    console.log('Streaming text:', textMessageBuffer);
  },

  onRunFinishedEvent: ({ result }) => {
    console.log('Agent completed:', result);
  },
});

// Send a message
agent.addMessage({
  id: 'msg-1',
  role: 'user',
  content: 'Hello, assistant!',
});

// Run the agent
const result = await agent.runAgent({
  tools: [weatherTool],
  context: [{ description: 'User location', value: 'Tokyo' }],
});
```

## Common Use Cases

### 1. **Chat Applications**

Build real-time chat interfaces with streaming responses

- **Read**:
  [Integration Examples - React Chat](./5-integration-examples.md#react-integration)
- **Key Features**: Streaming text, message history, tool integration

### 2. **Tool-Enabled Agents**

Agents that can execute functions and tools

- **Read**:
  [Integration Examples - Tool-Enabled Agent](./5-integration-examples.md#tool-enabled-agent)
- **Key Features**: Function calls, async execution, result handling

### 3. **Multi-Agent Workflows**

Orchestrate multiple agents for complex tasks

- **Read**:
  [Agent Implementation - Multi-Agent](./4-agent-implementation-patterns.md#advanced-implementation-patterns)
- **Key Features**: Sequential execution, parallel processing, conditional
  routing

### 4. **Custom Transport Layers**

Implement non-HTTP transport (WebSocket, gRPC, etc.)

- **Read**:
  [Agent Implementation - Custom Patterns](./4-agent-implementation-patterns.md#custom-agent-patterns)
- **Key Features**: WebSocket agents, local agents, custom protocols

## Framework Integration

| Framework      | Status          | Documentation                                                              |
| -------------- | --------------- | -------------------------------------------------------------------------- |
| **React**      | ✅ Full Support | [React Integration](./5-integration-examples.md#react-integration)         |
| **Vue 3**      | ✅ Full Support | [Vue Integration](./5-integration-examples.md#vue-integration)             |
| **Next.js**    | ✅ Full Support | [Next.js Integration](./5-integration-examples.md#nextjs-integration)      |
| **Express.js** | ✅ Full Support | [Express Backend](./5-integration-examples.md#expressjs-backend)           |
| **Vanilla JS** | ✅ Full Support | [Chat Application](./5-integration-examples.md#real-time-chat-application) |

## Learning Path

### For Beginners

1. **Start with**: [Architecture Overview](./1-architecture-overview.md)
2. **Then read**: [Integration Examples](./5-integration-examples.md) -
   React/Vue sections
3. **Reference**: [Core Types Reference](./2-core-types-reference.md) as needed

### For Experienced Developers

1. **Skim**: [Architecture Overview](./1-architecture-overview.md) - Core
   concepts
2. **Focus on**:
   [Agent Implementation Patterns](./4-agent-implementation-patterns.md)
3. **Deep dive**: [Event System Guide](./3-event-system-guide.md)
4. **Reference**:
   [Troubleshooting & Best Practices](./6-troubleshooting-best-practices.md)

### For Production Deployment

1. **Essential**:
   [Troubleshooting & Best Practices](./6-troubleshooting-best-practices.md)
2. **Security**: Security Guidelines section
3. **Performance**: Performance Best Practices section
4. **Monitoring**: Monitoring and Debugging section

## API Reference

### Core Packages

- **@ag-ui/core**: Types, events, validation schemas
- **@ag-ui/client**: Agent implementations, subscribers

### Key Classes

- **HttpAgent**: HTTP-based agent implementation
- **AbstractAgent**: Base class for custom agents
- **AgentSubscriber**: Event handling interface

### Key Types

- **Message**: User/assistant/system/tool messages
- **Tool**: Function definitions for agents
- **Context**: Additional information for agents
- **BaseEvent**: Foundation for all events

## Contributing

This guide is maintained as part of the ImagineCreator project. To contribute:

1. **Issues**: Report problems or suggest improvements
2. **Examples**: Submit real-world usage examples
3. **Patterns**: Share custom implementation patterns

## Related Resources

- **AG-UI Official Docs**: [Referenced material](./refs.md)
- **GitHub Issues**: Report bugs and request features
- **Community**: Join discussions and share experiences

## Version Information

- **AG-UI Core**: v0.0.35
- **Dependencies**: RxJS 7.8.1, Zod ^3.22.4
- **Guide Version**: 1.0.0
- **Last Updated**: January 2025

---

**Need help?** Start with the
[Architecture Overview](./1-architecture-overview.md) or jump to specific
[Integration Examples](./5-integration-examples.md) for your framework.
