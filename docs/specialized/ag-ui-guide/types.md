# AG-UI Core Types Reference

## Table of Contents

1. [Message Types](#message-types)
2. [Tool System](#tool-system)
3. [Context System](#context-system)
4. [Agent Input/Output](#agent-inputoutput)
5. [State Management](#state-management)
6. [Configuration Types](#configuration-types)
7. [Validation and Schemas](#validation-and-schemas)

## Message Types

### Role Definition

```typescript
type Role = 'developer' | 'system' | 'assistant' | 'user' | 'tool';
```

### Base Message Structure

```typescript
interface BaseMessage {
  id: string; // Unique message identifier
  role: Role; // Message sender role
  content?: string; // Optional text content
  name?: string; // Optional sender name
}
```

### Developer Message

Used for development instructions and debugging information.

```typescript
interface DeveloperMessage {
  id: string;
  role: 'developer';
  content: string; // Required: Developer instructions
  name?: string; // Optional: Developer name
}
```

**Usage Example**:

```typescript
const devMessage: DeveloperMessage = {
  id: 'dev-msg-1',
  role: 'developer',
  content: 'Debug this conversation flow',
  name: 'Alice',
};
```

### System Message

Contains system prompts and configuration instructions.

```typescript
interface SystemMessage {
  id: string;
  role: 'system';
  content: string; // Required: System prompt
  name?: string; // Optional: System name
}
```

**Usage Example**:

```typescript
const systemMessage: SystemMessage = {
  id: 'sys-msg-1',
  role: 'system',
  content: 'You are a helpful assistant specialized in weather information.',
  name: 'WeatherBot',
};
```

### Assistant Message

AI-generated responses, optionally with tool calls.

```typescript
interface AssistantMessage {
  id: string;
  role: 'assistant';
  content?: string; // Optional: Text response
  name?: string; // Optional: Assistant name
  toolCalls?: ToolCall[]; // Optional: Tool invocations
}
```

**Usage Example**:

```typescript
const assistantMessage: AssistantMessage = {
  id: 'asst-msg-1',
  role: 'assistant',
  content: "I'll check the weather for you.",
  toolCalls: [
    {
      id: 'tool-call-1',
      type: 'function',
      function: {
        name: 'getWeather',
        arguments: '{"location": "Tokyo"}',
      },
    },
  ],
};
```

### User Message

User input and queries.

```typescript
interface UserMessage {
  id: string;
  role: 'user';
  content: string; // Required: User input
  name?: string; // Optional: User name
}
```

**Usage Example**:

```typescript
const userMessage: UserMessage = {
  id: 'user-msg-1',
  role: 'user',
  content: "What's the weather like in Tokyo?",
  name: 'Bob',
};
```

### Tool Message

Results from tool executions.

```typescript
interface ToolMessage {
  id: string;
  role: 'tool';
  content: string; // Required: Tool execution result
  toolCallId: string; // Required: Links to the tool call
}
```

**Usage Example**:

```typescript
const toolMessage: ToolMessage = {
  id: 'tool-msg-1',
  role: 'tool',
  content: 'Tokyo: Sunny, 25°C, humidity 60%',
  toolCallId: 'tool-call-1',
};
```

### Message Union Type

```typescript
type Message =
  | DeveloperMessage
  | SystemMessage
  | AssistantMessage
  | UserMessage
  | ToolMessage;
```

## Tool System

### Tool Definition

```typescript
interface Tool {
  name: string; // Function name (must be unique)
  description: string; // What the tool does
  parameters: any; // JSON Schema for parameters
}
```

**Usage Example**:

```typescript
const weatherTool: Tool = {
  name: 'getWeather',
  description: 'Get current weather for a location',
  parameters: {
    type: 'object',
    properties: {
      location: {
        type: 'string',
        description: 'City name or coordinates',
      },
      units: {
        type: 'string',
        enum: ['celsius', 'fahrenheit'],
        default: 'celsius',
      },
    },
    required: ['location'],
  },
};
```

### Tool Call Structure

```typescript
interface ToolCall {
  id: string; // Unique call identifier
  type: 'function'; // Always "function"
  function: FunctionCall; // Function details
}

interface FunctionCall {
  name: string; // Tool name
  arguments: string; // JSON-encoded arguments
}
```

**Usage Example**:

```typescript
const toolCall: ToolCall = {
  id: 'call-abc123',
  type: 'function',
  function: {
    name: 'getWeather',
    arguments: '{"location": "Tokyo", "units": "celsius"}',
  },
};
```

## Context System

### Context Definition

Provides additional information to agents without being part of the conversation
history.

```typescript
interface Context {
  description: string; // What this context represents
  value: string; // The context content
}
```

**Usage Examples**:

```typescript
const locationContext: Context = {
  description: "User's current location",
  value: 'Tokyo, Japan',
};

const timeContext: Context = {
  description: 'Current time',
  value: '2024-01-15T10:30:00Z',
};

const userPrefsContext: Context = {
  description: 'User preferences',
  value: JSON.stringify({
    language: 'en',
    timezone: 'Asia/Tokyo',
    temperature_unit: 'celsius',
  }),
};
```

## Agent Input/Output

### Run Agent Input

Complete input specification for agent execution.

```typescript
interface RunAgentInput {
  threadId: string; // Conversation thread ID
  runId: string; // Unique run identifier
  state: any; // Current agent state
  messages: Message[]; // Conversation history
  tools: Tool[]; // Available tools
  context: Context[]; // Additional context
  forwardedProps: any; // Custom properties
}
```

### Run Agent Parameters

Partial input for convenience when calling agents.

```typescript
type RunAgentParameters = Partial<
  Pick<RunAgentInput, 'runId' | 'tools' | 'context' | 'forwardedProps'>
>;
```

**Usage Example**:

```typescript
const parameters: RunAgentParameters = {
  runId: 'run-123',
  tools: [weatherTool, calculatorTool],
  context: [locationContext, timeContext],
  forwardedProps: {
    userId: 'user-456',
    sessionId: 'session-789',
  },
};
```

### Run Agent Result

Result returned after agent execution.

```typescript
interface RunAgentResult {
  result: any; // Final agent result
  newMessages: Message[]; // New messages from this run
}
```

## State Management

### State Definition

```typescript
type State = any; // Flexible state container
```

### State Mutation

Used by subscribers to modify agent state.

```typescript
interface AgentStateMutation {
  messages?: Message[]; // Replace message history
  state?: State; // Replace agent state
  stopPropagation?: boolean; // Stop other subscribers
}
```

**Usage Example**:

```typescript
const mutation: AgentStateMutation = {
  state: {
    ...currentState,
    lastWeatherQuery: 'Tokyo',
    queryCount: currentState.queryCount + 1,
  },
  stopPropagation: false,
};
```

## Configuration Types

### Agent Configuration

```typescript
interface AgentConfig {
  agentId?: string; // Agent identifier
  description?: string; // Agent description
  threadId?: string; // Thread identifier
  initialMessages?: Message[]; // Starting messages
  initialState?: State; // Starting state
  debug?: boolean; // Enable debug logging
}
```

### HTTP Agent Configuration

```typescript
interface HttpAgentConfig extends AgentConfig {
  url: string; // Agent endpoint URL
  headers?: Record<string, string>; // HTTP headers
}
```

**Usage Example**:

```typescript
const config: HttpAgentConfig = {
  url: 'https://api.example.com/agent',
  headers: {
    Authorization: 'Bearer token',
    'Content-Type': 'application/json',
  },
  threadId: 'conversation-1',
  initialMessages: [systemMessage],
  initialState: { queryCount: 0 },
  debug: true,
};
```

## Validation and Schemas

### Schema Usage

All types have corresponding Zod schemas for validation:

```typescript
import {
  MessageSchema,
  ToolSchema,
  ContextSchema,
  RunAgentInputSchema,
} from '@ag-ui/core';

// Validate a message
const validatedMessage = MessageSchema.parse(messageData);

// Validate tool definition
const validatedTool = ToolSchema.parse(toolData);

// Validate agent input
const validatedInput = RunAgentInputSchema.parse(inputData);
```

### Type Inference

Use Zod's type inference for consistency:

```typescript
import { z } from 'zod';
import { MessageSchema } from '@ag-ui/core';

// Infer type from schema
type Message = z.infer<typeof MessageSchema>;

// Use in function signatures
function processMessage(message: Message): void {
  // TypeScript knows the exact shape
  console.log(message.role, message.content);
}
```

### Custom Validation

Extend schemas for application-specific validation:

```typescript
import { z } from 'zod';
import { ToolSchema } from '@ag-ui/core';

const CustomToolSchema = ToolSchema.extend({
  version: z.string(),
  category: z.enum(['weather', 'math', 'search']),
  rateLimitPerMinute: z.number().min(1).max(100),
});

type CustomTool = z.infer<typeof CustomToolSchema>;
```

## Error Handling

### AG-UI Error Class

```typescript
class AGUIError extends Error {
  constructor(message: string);
}
```

### Validation Error Handling

```typescript
import { AGUIError } from '@ag-ui/core';

try {
  const validatedData = MessageSchema.parse(data);
} catch (error) {
  if (error instanceof z.ZodError) {
    throw new AGUIError(`Validation failed: ${error.message}`);
  }
  throw error;
}
```

## Type Guards

### Message Type Guards

```typescript
function isUserMessage(message: Message): message is UserMessage {
  return message.role === 'user';
}

function isAssistantMessage(message: Message): message is AssistantMessage {
  return message.role === 'assistant';
}

function hasToolCalls(message: Message): message is AssistantMessage {
  return (
    isAssistantMessage(message) &&
    message.toolCalls !== undefined &&
    message.toolCalls.length > 0
  );
}
```

**Usage Example**:

```typescript
messages.forEach(message => {
  if (isUserMessage(message)) {
    // TypeScript knows this is UserMessage
    console.log(`User said: ${message.content}`);
  } else if (hasToolCalls(message)) {
    // TypeScript knows this is AssistantMessage with toolCalls
    message.toolCalls.forEach(call => {
      console.log(`Tool called: ${call.function.name}`);
    });
  }
});
```
