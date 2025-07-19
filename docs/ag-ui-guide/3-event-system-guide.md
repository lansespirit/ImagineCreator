# AG-UI Event System Implementation Guide

## Table of Contents

1. [Event System Overview](#event-system-overview)
2. [Event Types Deep Dive](#event-types-deep-dive)
3. [Event Handling Patterns](#event-handling-patterns)
4. [Subscriber Implementation](#subscriber-implementation)
5. [State Management Through Events](#state-management-through-events)
6. [Real-time UI Updates](#real-time-ui-updates)
7. [Error Handling and Recovery](#error-handling-and-recovery)

## Event System Overview

### Core Concepts

The AG-UI event system is built on **Observable streams** from RxJS, providing:

- **Reactive Programming**: Events flow through observable streams
- **Type Safety**: All events are strongly typed with Zod schemas
- **Backpressure Handling**: Built-in flow control for high-frequency events
- **Error Propagation**: Proper error handling through the stream

### Event Flow Architecture

```
Agent Process → Event Stream → Validation → Subscribers → UI Updates
```

### Event Categories

#### 1. Lifecycle Events

Control the overall agent execution flow:

```typescript
enum LifecycleEventType {
  RUN_STARTED = 'RUN_STARTED',
  RUN_FINISHED = 'RUN_FINISHED',
  RUN_ERROR = 'RUN_ERROR',
  STEP_STARTED = 'STEP_STARTED',
  STEP_FINISHED = 'STEP_FINISHED',
}
```

#### 2. Message Events

Handle streaming text generation:

```typescript
enum MessageEventType {
  TEXT_MESSAGE_START = 'TEXT_MESSAGE_START',
  TEXT_MESSAGE_CONTENT = 'TEXT_MESSAGE_CONTENT',
  TEXT_MESSAGE_END = 'TEXT_MESSAGE_END',
  TEXT_MESSAGE_CHUNK = 'TEXT_MESSAGE_CHUNK',
}
```

#### 3. Tool Events

Manage tool execution lifecycle:

```typescript
enum ToolEventType {
  TOOL_CALL_START = 'TOOL_CALL_START',
  TOOL_CALL_ARGS = 'TOOL_CALL_ARGS',
  TOOL_CALL_END = 'TOOL_CALL_END',
  TOOL_CALL_RESULT = 'TOOL_CALL_RESULT',
}
```

#### 4. State Events

Handle state synchronization:

```typescript
enum StateEventType {
  STATE_SNAPSHOT = 'STATE_SNAPSHOT',
  STATE_DELTA = 'STATE_DELTA',
  MESSAGES_SNAPSHOT = 'MESSAGES_SNAPSHOT',
}
```

## Event Types Deep Dive

### Base Event Structure

All events inherit from `BaseEvent`:

```typescript
interface BaseEvent {
  type: EventType; // Event discriminator
  timestamp?: number; // Optional timestamp
  rawEvent?: any; // Original event data
}
```

### Lifecycle Events

#### RUN_STARTED

Signals the beginning of agent execution:

```typescript
interface RunStartedEvent extends BaseEvent {
  type: EventType.RUN_STARTED;
  threadId: string; // Conversation thread
  runId: string; // Unique run identifier
}
```

**Usage**:

```typescript
const runStarted: RunStartedEvent = {
  type: EventType.RUN_STARTED,
  threadId: 'thread-abc123',
  runId: 'run-def456',
  timestamp: Date.now(),
};
```

#### RUN_FINISHED

Signals successful completion:

```typescript
interface RunFinishedEvent extends BaseEvent {
  type: EventType.RUN_FINISHED;
  threadId: string;
  runId: string;
  result?: any; // Optional result data
}
```

#### RUN_ERROR

Signals execution failure:

```typescript
interface RunErrorEvent extends BaseEvent {
  type: EventType.RUN_ERROR;
  message: string; // Error message
  code?: string; // Optional error code
}
```

### Message Events

#### TEXT_MESSAGE_START

Begins text generation:

```typescript
interface TextMessageStartEvent extends BaseEvent {
  type: EventType.TEXT_MESSAGE_START;
  messageId: string; // Message identifier
  role: 'assistant'; // Always assistant
}
```

#### TEXT_MESSAGE_CONTENT

Streams text content:

```typescript
interface TextMessageContentEvent extends BaseEvent {
  type: EventType.TEXT_MESSAGE_CONTENT;
  messageId: string; // Links to start event
  delta: string; // Text chunk (non-empty)
}
```

#### TEXT_MESSAGE_END

Completes text generation:

```typescript
interface TextMessageEndEvent extends BaseEvent {
  type: EventType.TEXT_MESSAGE_END;
  messageId: string; // Links to start event
}
```

### Tool Events

#### TOOL_CALL_START

Begins tool invocation:

```typescript
interface ToolCallStartEvent extends BaseEvent {
  type: EventType.TOOL_CALL_START;
  toolCallId: string; // Tool call identifier
  toolCallName: string; // Tool name
  parentMessageId?: string; // Parent message
}
```

#### TOOL_CALL_ARGS

Streams tool arguments:

```typescript
interface ToolCallArgsEvent extends BaseEvent {
  type: EventType.TOOL_CALL_ARGS;
  toolCallId: string; // Links to start event
  delta: string; // Arguments chunk
}
```

#### TOOL_CALL_RESULT

Provides tool execution result:

```typescript
interface ToolCallResultEvent extends BaseEvent {
  type: EventType.TOOL_CALL_RESULT;
  messageId: string; // Conversation message ID
  toolCallId: string; // Tool call identifier
  content: string; // Tool result
  role?: 'tool'; // Optional role
}
```

### State Events

#### STATE_SNAPSHOT

Complete state replacement:

```typescript
interface StateSnapshotEvent extends BaseEvent {
  type: EventType.STATE_SNAPSHOT;
  snapshot: any; // Complete state
}
```

#### STATE_DELTA

Incremental state update using JSON Patch:

```typescript
interface StateDeltaEvent extends BaseEvent {
  type: EventType.STATE_DELTA;
  delta: any[]; // JSON Patch operations
}
```

## Event Handling Patterns

### 1. Event Filtering

Filter events by type or properties:

```typescript
import { filter } from 'rxjs/operators';

// Filter by event type
const textEvents$ = events$.pipe(
  filter(event => event.type === EventType.TEXT_MESSAGE_CONTENT)
);

// Filter by multiple types
const toolEvents$ = events$.pipe(
  filter(event =>
    [
      EventType.TOOL_CALL_START,
      EventType.TOOL_CALL_END,
      EventType.TOOL_CALL_RESULT,
    ].includes(event.type)
  )
);
```

### 2. Event Grouping

Group related events:

```typescript
import { groupBy, mergeMap } from 'rxjs/operators';

// Group by message ID
const messageGroups$ = events$.pipe(
  filter(event => 'messageId' in event),
  groupBy(event => (event as any).messageId),
  mergeMap(group$ =>
    group$
      .pipe
      // Process each message group
      ()
  )
);
```

### 3. Event Buffering

Buffer events for batch processing:

```typescript
import { bufferTime, buffer } from 'rxjs/operators';

// Buffer events by time window
const bufferedEvents$ = events$.pipe(
  bufferTime(100) // 100ms buffer
);

// Buffer until end event
const messageBuffer$ = events$.pipe(
  buffer(
    events$.pipe(filter(event => event.type === EventType.TEXT_MESSAGE_END))
  )
);
```

### 4. Event Transformation

Transform events for UI consumption:

```typescript
import { map, scan } from 'rxjs/operators';

// Accumulate text content
const textAccumulator$ = events$.pipe(
  filter(event => event.type === EventType.TEXT_MESSAGE_CONTENT),
  scan((acc, event) => acc + event.delta, '')
);

// Transform to UI-friendly format
const uiEvents$ = events$.pipe(
  map(event => ({
    type: event.type,
    timestamp: event.timestamp || Date.now(),
    data: event,
    isImportant: isImportantEvent(event),
  }))
);
```

## Subscriber Implementation

### Basic Subscriber

```typescript
const basicSubscriber: AgentSubscriber = {
  // Lifecycle handlers
  onRunStartedEvent: ({ event }) => {
    console.log('Agent started:', event.runId);
  },

  onRunFinishedEvent: ({ event, result }) => {
    console.log('Agent finished:', result);
  },

  // Message handlers
  onTextMessageContentEvent: ({ event, textMessageBuffer }) => {
    updateUI(textMessageBuffer);
  },

  // Tool handlers
  onToolCallStartEvent: ({ event }) => {
    showToolExecution(event.toolCallName);
  },

  onToolCallResultEvent: ({ event }) => {
    hideToolExecution(event.toolCallId);
  },
};
```

### Advanced Subscriber with State Management

```typescript
const stateSubscriber: AgentSubscriber = {
  // Initialize state
  onRunInitialized: ({ state }) => {
    return {
      state: {
        ...state,
        startTime: Date.now(),
        messageCount: 0,
      },
    };
  },

  // Update state on new messages
  onNewMessage: ({ message, state }) => {
    const updatedState = {
      ...state,
      messageCount: state.messageCount + 1,
      lastMessageTime: Date.now(),
    };

    // Persist to storage
    saveToLocalStorage('agentState', updatedState);
  },

  // Handle state changes
  onStateChanged: ({ state }) => {
    console.log('State updated:', state);
    notifyStateChange(state);
  },
};
```

### Error Handling Subscriber

```typescript
const errorSubscriber: AgentSubscriber = {
  onRunErrorEvent: ({ event, agent }) => {
    console.error('Agent error:', event.message);

    // Attempt recovery
    if (event.code === 'RATE_LIMIT') {
      setTimeout(() => {
        agent.runAgent(); // Retry
      }, 5000);
    }
  },

  onRunFailed: ({ error, agent }) => {
    console.error('Run failed:', error);

    // Reset agent state
    agent.setState({});
    agent.setMessages([]);
  },
};
```

## State Management Through Events

### State Synchronization

```typescript
const stateSync: AgentSubscriber = {
  onStateSnapshotEvent: ({ event, state }) => {
    // Complete state replacement
    return {
      state: event.snapshot,
      stopPropagation: false,
    };
  },

  onStateDeltaEvent: ({ event, state }) => {
    // Apply JSON Patch operations
    const patchedState = applyPatch(state, event.delta);
    return {
      state: patchedState,
    };
  },
};
```

### Message History Management

```typescript
const messageSync: AgentSubscriber = {
  onMessagesSnapshotEvent: ({ event }) => {
    // Replace entire message history
    return {
      messages: event.messages,
    };
  },

  onNewMessage: ({ message, messages }) => {
    // Add new message to history
    return {
      messages: [...messages, message],
    };
  },
};
```

## Real-time UI Updates

### React Integration

```typescript
import { useEffect, useState } from 'react';
import { HttpAgent } from '@ag-ui/client';

function ChatComponent() {
  const [agent] = useState(() => new HttpAgent({ url: '/api/agent' }));
  const [messages, setMessages] = useState([]);
  const [streamingText, setStreamingText] = useState('');

  useEffect(() => {
    const subscription = agent.subscribe({
      onTextMessageContentEvent: ({ textMessageBuffer }) => {
        setStreamingText(textMessageBuffer);
      },

      onTextMessageEndEvent: ({ textMessageBuffer }) => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: textMessageBuffer
        }]);
        setStreamingText('');
      },

      onToolCallStartEvent: ({ event }) => {
        console.log('Tool executing:', event.toolCallName);
      }
    });

    return () => subscription.unsubscribe();
  }, [agent]);

  return (
    <div>
      {messages.map(msg => <div key={msg.id}>{msg.content}</div>)}
      {streamingText && <div className="streaming">{streamingText}</div>}
    </div>
  );
}
```

### Vue Integration

```typescript
import { ref, onMounted, onUnmounted } from 'vue';
import { HttpAgent } from '@ag-ui/client';

export default {
  setup() {
    const agent = new HttpAgent({ url: '/api/agent' });
    const messages = ref([]);
    const isLoading = ref(false);

    let subscription;

    onMounted(() => {
      subscription = agent.subscribe({
        onRunStartedEvent: () => {
          isLoading.value = true;
        },

        onRunFinishedEvent: () => {
          isLoading.value = false;
        },

        onNewMessage: ({ message }) => {
          messages.value.push(message);
        },
      });
    });

    onUnmounted(() => {
      subscription?.unsubscribe();
    });

    return {
      messages,
      isLoading,
      agent,
    };
  },
};
```

## Error Handling and Recovery

### Resilient Event Processing

```typescript
const resilientSubscriber: AgentSubscriber = {
  onEvent: ({ event }) => {
    try {
      // Process event safely
      processEvent(event);
    } catch (error) {
      console.error('Event processing error:', error);

      // Report error but don't stop processing
      reportError(error, event);
    }
  },

  onRunErrorEvent: ({ event, agent }) => {
    const errorCode = event.code;

    switch (errorCode) {
      case 'NETWORK_ERROR':
        // Retry with exponential backoff
        retryWithBackoff(() => agent.runAgent());
        break;

      case 'RATE_LIMIT':
        // Wait and retry
        setTimeout(() => agent.runAgent(), 60000);
        break;

      default:
        // Log and notify user
        console.error('Unknown error:', event.message);
        notifyUser('An error occurred. Please try again.');
    }
  },
};
```

### Circuit Breaker Pattern

```typescript
class CircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';

  constructor(
    private threshold = 5,
    private timeout = 30000
  ) {}

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime > this.timeout) {
        this.state = 'HALF_OPEN';
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess() {
    this.failures = 0;
    this.state = 'CLOSED';
  }

  private onFailure() {
    this.failures++;
    this.lastFailureTime = Date.now();

    if (this.failures >= this.threshold) {
      this.state = 'OPEN';
    }
  }
}
```

### Event Validation

```typescript
import { EventSchemas } from '@ag-ui/core';

const validatingSubscriber: AgentSubscriber = {
  onEvent: ({ event }) => {
    try {
      // Validate event structure
      const validatedEvent = EventSchemas.parse(event);

      // Process validated event
      processEvent(validatedEvent);
    } catch (error) {
      console.error('Invalid event:', error);

      // Handle invalid event gracefully
      handleInvalidEvent(event, error);
    }
  },
};
```
