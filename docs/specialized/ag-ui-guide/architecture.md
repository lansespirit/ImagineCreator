# AG-UI Architecture Overview

## Table of Contents

1. [Introduction](#introduction)
2. [Package Structure](#package-structure)
3. [Core Concepts](#core-concepts)
4. [Event-Driven Architecture](#event-driven-architecture)
5. [Agent Lifecycle](#agent-lifecycle)
6. [Data Flow](#data-flow)
7. [Integration Points](#integration-points)

## Introduction

AG-UI (Agent User Interaction) is a comprehensive SDK for building AI agent
interfaces using a streaming event-based architecture. It provides a unified
protocol for agent communication, state management, and real-time user
interactions.

### Key Features

- **Event-Driven**: Streaming real-time updates through a comprehensive event
  system
- **Type-Safe**: Full TypeScript support with Zod schema validation
- **Extensible**: Plugin architecture for custom agent implementations
- **Protocol Agnostic**: Support for HTTP, WebSocket, and custom transport
  layers
- **State Management**: Built-in state synchronization and mutation handling

## Package Structure

```
@ag-ui/
├── core/           # Core types, events, and validation schemas
├── client/         # Agent implementations and subscriber system
├── encoder/        # Protocol buffer encoding utilities
└── proto/          # Protocol buffer definitions
```

### @ag-ui/core

**Purpose**: Foundational types and event definitions **Key Dependencies**:

- `rxjs@7.8.1` - Reactive programming primitives
- `zod@^3.22.4` - Schema validation and type inference

**Core Exports**:

- **Types**: `Message`, `Tool`, `Context`, `State`, `RunAgentInput`
- **Events**: `BaseEvent`, `TextMessageStartEvent`, `ToolCallStartEvent`, etc.
- **Schemas**: Zod validation schemas for all types
- **Enums**: `EventType`, `Role`

### @ag-ui/client

**Purpose**: Agent implementations and event handling **Key Dependencies**:

- `@ag-ui/core` - Core types and events
- `rxjs` - Observable streams
- `zod` - Validation

**Core Exports**:

- **Classes**: `AbstractAgent`, `HttpAgent`
- **Interfaces**: `AgentSubscriber`, `AgentConfig`, `RunAgentResult`
- **Utilities**: Event stream parsers, HTTP request handlers

## Core Concepts

### 1. Agent User Interaction Protocol

The protocol defines how agents communicate with frontends through structured
events. Every interaction follows a predictable pattern:

```typescript
RunAgentInput → Agent Processing → Observable<BaseEvent> → UI Updates
```

### 2. Message System

Messages represent the conversation history between users and agents:

```typescript
type Message =
  | DeveloperMessage // Developer instructions
  | SystemMessage // System prompts
  | AssistantMessage // AI responses (with optional tool calls)
  | UserMessage // User input
  | ToolMessage; // Tool execution results
```

### 3. Tool System

Tools define functions that agents can call:

```typescript
interface Tool {
  name: string; // Function name
  description: string; // What the tool does
  parameters: any; // JSON Schema for parameters
}
```

### 4. Context System

Context provides additional information to agents:

```typescript
interface Context {
  description: string; // Context description
  value: string; // Context content
}
```

## Event-Driven Architecture

### Event Categories

#### 1. Lifecycle Events

- `RUN_STARTED` - Agent execution begins
- `RUN_FINISHED` - Agent execution completes
- `RUN_ERROR` - Agent execution fails
- `STEP_STARTED` - Processing step begins
- `STEP_FINISHED` - Processing step completes

#### 2. Message Events

- `TEXT_MESSAGE_START` - Text generation begins
- `TEXT_MESSAGE_CONTENT` - Text content streaming
- `TEXT_MESSAGE_END` - Text generation completes
- `TEXT_MESSAGE_CHUNK` - Alternative chunked text format

#### 3. Tool Events

- `TOOL_CALL_START` - Tool invocation begins
- `TOOL_CALL_ARGS` - Tool arguments streaming
- `TOOL_CALL_END` - Tool arguments complete
- `TOOL_CALL_RESULT` - Tool execution result

#### 4. State Events

- `STATE_SNAPSHOT` - Complete state update
- `STATE_DELTA` - Incremental state changes (JSON Patch)
- `MESSAGES_SNAPSHOT` - Complete message history

#### 5. Special Events

- `RAW` - Pass-through events from external systems
- `CUSTOM` - Application-specific events
- `THINKING_START/END` - Agent reasoning process
- `THINKING_TEXT_MESSAGE_*` - Thinking content streaming

### Event Flow Pattern

```typescript
// 1. Agent starts
{ type: "RUN_STARTED", threadId: "...", runId: "..." }

// 2. Text generation
{ type: "TEXT_MESSAGE_START", messageId: "...", role: "assistant" }
{ type: "TEXT_MESSAGE_CONTENT", messageId: "...", delta: "Hello" }
{ type: "TEXT_MESSAGE_CONTENT", messageId: "...", delta: " world" }
{ type: "TEXT_MESSAGE_END", messageId: "..." }

// 3. Tool calls (if any)
{ type: "TOOL_CALL_START", toolCallId: "...", toolCallName: "getWeather" }
{ type: "TOOL_CALL_ARGS", toolCallId: "...", delta: '{"location":' }
{ type: "TOOL_CALL_ARGS", toolCallId: "...", delta: '"Tokyo"}' }
{ type: "TOOL_CALL_END", toolCallId: "..." }
{ type: "TOOL_CALL_RESULT", toolCallId: "...", content: "Sunny, 25°C" }

// 4. Agent completes
{ type: "RUN_FINISHED", threadId: "...", runId: "...", result: {...} }
```

## Agent Lifecycle

### 1. Initialization

```typescript
const agent = new HttpAgent({
  url: 'https://api.example.com/agent',
  headers: { Authorization: 'Bearer token' },
  threadId: 'conversation-1',
  initialMessages: [],
  initialState: {},
});
```

### 2. Subscription (Optional)

```typescript
agent.subscribe({
  onTextMessageContentEvent: ({ textMessageBuffer }) => {
    updateUI(textMessageBuffer);
  },
  onToolCallStartEvent: ({ event }) => {
    showToolExecution(event.toolCallName);
  },
});
```

### 3. Execution

```typescript
const result = await agent.runAgent({
  tools: [weatherTool, calculatorTool],
  context: [{ description: 'User location', value: 'Tokyo' }],
});
```

### 4. State Management

- **Message History**: Automatically maintained across runs
- **Agent State**: Persistent application state
- **Tool Results**: Integrated into message history

## Data Flow

### Input Processing

```
RunAgentParameters → RunAgentInput → HTTP Request → Agent Service
```

### Event Streaming

```
Agent Service → HTTP Response Stream → Event Parsing → BaseEvent Observable
```

### State Updates

```
BaseEvent → AgentSubscriber → State Mutations → UI Updates
```

### Error Handling

```
Runtime Error → RUN_ERROR Event → Error Subscriber → Recovery Logic
```

## Integration Points

### 1. HTTP Agents

- RESTful API integration
- Server-Sent Events (SSE) or Protocol Buffer streaming
- Configurable headers and authentication

### 2. Custom Agents

- Extend `AbstractAgent` for custom implementations
- WebSocket, gRPC, or other transport layers
- Custom event parsing and state management

### 3. State Persistence

- Subscribe to state changes
- Implement custom storage backends
- Handle state restoration

### 4. UI Integration

- React, Vue, or vanilla JavaScript
- Real-time streaming updates
- Progress indicators and error handling

### 5. Tool Integration

- Define custom tools for agent capabilities
- Handle tool execution results
- Stream tool arguments and results

## Best Practices

### 1. Error Handling

- Always handle `RUN_ERROR` events
- Implement retry logic for transient failures
- Use proper error boundaries in UI components

### 2. State Management

- Keep state minimal and serializable
- Use state snapshots for large updates
- Implement state validation

### 3. Performance

- Use debouncing for rapid UI updates
- Implement proper cleanup for subscriptions
- Monitor memory usage with long-running agents

### 4. Security

- Validate all inputs and outputs
- Use proper authentication headers
- Sanitize user content before display

### 5. Testing

- Mock agent responses for unit tests
- Test event handling edge cases
- Validate state mutations
