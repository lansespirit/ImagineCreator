# AG-UI Agent Implementation Patterns

## Table of Contents

1. [Agent Architecture](#agent-architecture)
2. [HTTP Agent Implementation](#http-agent-implementation)
3. [Custom Agent Patterns](#custom-agent-patterns)
4. [Agent Configuration](#agent-configuration)
5. [State Management Patterns](#state-management-patterns)
6. [Tool Integration](#tool-integration)
7. [Advanced Implementation Patterns](#advanced-implementation-patterns)

## Agent Architecture

### AbstractAgent Base Class

All agents inherit from `AbstractAgent`, which provides:

- **Event Stream Management**: Observable-based event processing
- **State Management**: Persistent state across runs
- **Message History**: Conversation tracking
- **Subscriber System**: Event-driven architecture
- **Lifecycle Management**: Initialization, execution, and cleanup

### Agent Lifecycle

```
Creation → Configuration → Subscription → Execution → Cleanup
```

### Core Methods

```typescript
abstract class AbstractAgent {
  // Abstract method - must be implemented
  protected abstract run(input: RunAgentInput): Observable<BaseEvent>;

  // Public API methods
  runAgent(parameters?: RunAgentParameters): Promise<RunAgentResult>;
  subscribe(subscriber: AgentSubscriber): { unsubscribe: () => void };
  abortRun(): void;
  clone(): AbstractAgent;

  // Protected lifecycle hooks
  protected onInitialize(input: RunAgentInput): Promise<void>;
  protected onError(error: Error): void;
  protected onFinalize(): void;
}
```

## HTTP Agent Implementation

### Basic HTTP Agent Usage

```typescript
import { HttpAgent } from '@ag-ui/client';

const agent = new HttpAgent({
  url: 'https://api.example.com/agent',
  headers: {
    Authorization: 'Bearer your-token',
    'Content-Type': 'application/json',
  },
  threadId: 'conversation-123',
  debug: true,
});

// Execute agent
const result = await agent.runAgent({
  tools: [weatherTool],
  context: [locationContext],
});
```

### Custom HTTP Configuration

```typescript
class CustomHttpAgent extends HttpAgent {
  protected requestInit(input: RunAgentInput): RequestInit {
    const baseConfig = super.requestInit(input);

    return {
      ...baseConfig,
      headers: {
        ...baseConfig.headers,
        'X-Custom-Header': 'custom-value',
        'X-Request-ID': generateRequestId(),
      },
      timeout: 30000, // 30 second timeout
      credentials: 'include',
    };
  }
}
```

### Request/Response Handling

```typescript
class EnhancedHttpAgent extends HttpAgent {
  protected async run(input: RunAgentInput): Observable<BaseEvent> {
    // Pre-process input
    const processedInput = this.preprocessInput(input);

    // Make HTTP request
    const response$ = runHttpRequest(
      this.url,
      this.requestInit(processedInput)
    );

    // Transform response stream
    return response$.pipe(
      // Add request logging
      tap(event => this.logEvent(event)),

      // Transform to BaseEvent
      transformHttpEventStream,

      // Add error handling
      catchError(error => this.handleError(error)),

      // Add retry logic
      retry(3)
    );
  }

  private preprocessInput(input: RunAgentInput): RunAgentInput {
    return {
      ...input,
      // Add metadata
      forwardedProps: {
        ...input.forwardedProps,
        timestamp: Date.now(),
        clientVersion: '1.0.0',
      },
    };
  }
}
```

## Custom Agent Patterns

### WebSocket Agent

```typescript
import { Observable, Subject } from 'rxjs';
import { AbstractAgent } from '@ag-ui/client';

interface WebSocketAgentConfig extends AgentConfig {
  wsUrl: string;
  reconnectInterval?: number;
}

class WebSocketAgent extends AbstractAgent {
  private ws: WebSocket | null = null;
  private eventSubject = new Subject<BaseEvent>();

  constructor(private config: WebSocketAgentConfig) {
    super(config);
  }

  protected run(input: RunAgentInput): Observable<BaseEvent> {
    return new Observable(subscriber => {
      this.connect();

      // Send input
      this.send(input);

      // Subscribe to events
      const subscription = this.eventSubject.subscribe(subscriber);

      // Cleanup on unsubscribe
      return () => {
        subscription.unsubscribe();
        this.disconnect();
      };
    });
  }

  private connect(): void {
    this.ws = new WebSocket(this.config.wsUrl);

    this.ws.onmessage = event => {
      try {
        const data = JSON.parse(event.data);
        this.eventSubject.next(data);
      } catch (error) {
        console.error('WebSocket message parsing error:', error);
      }
    };

    this.ws.onerror = error => {
      this.eventSubject.error(error);
    };

    this.ws.onclose = () => {
      // Implement reconnection logic
      setTimeout(() => this.connect(), this.config.reconnectInterval || 1000);
    };
  }

  private send(data: any): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  private disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
```

### Local Agent (In-Memory)

```typescript
class LocalAgent extends AbstractAgent {
  private processor: LocalProcessor;

  constructor(config: AgentConfig & { processor: LocalProcessor }) {
    super(config);
    this.processor = config.processor;
  }

  protected run(input: RunAgentInput): Observable<BaseEvent> {
    return new Observable(subscriber => {
      // Emit start event
      subscriber.next({
        type: EventType.RUN_STARTED,
        threadId: input.threadId,
        runId: input.runId,
      });

      // Process locally
      this.processor
        .process(input)
        .then(result => {
          // Emit result events
          subscriber.next({
            type: EventType.TEXT_MESSAGE_START,
            messageId: generateId(),
            role: 'assistant',
          });

          // Stream result
          for (const chunk of result.chunks) {
            subscriber.next({
              type: EventType.TEXT_MESSAGE_CONTENT,
              messageId: generateId(),
              delta: chunk,
            });
          }

          // Emit end event
          subscriber.next({
            type: EventType.RUN_FINISHED,
            threadId: input.threadId,
            runId: input.runId,
            result: result.data,
          });

          subscriber.complete();
        })
        .catch(error => {
          subscriber.error(error);
        });
    });
  }
}
```

### Multi-Agent Orchestrator

```typescript
class OrchestratorAgent extends AbstractAgent {
  private agents: Map<string, AbstractAgent> = new Map();

  addAgent(name: string, agent: AbstractAgent): void {
    this.agents.set(name, agent);
  }

  protected run(input: RunAgentInput): Observable<BaseEvent> {
    return new Observable(subscriber => {
      const strategy = this.determineStrategy(input);

      switch (strategy) {
        case 'sequential':
          this.runSequential(input, subscriber);
          break;
        case 'parallel':
          this.runParallel(input, subscriber);
          break;
        case 'conditional':
          this.runConditional(input, subscriber);
          break;
      }
    });
  }

  private runSequential(input: RunAgentInput, subscriber: any): void {
    const agentNames = Array.from(this.agents.keys());
    let currentIndex = 0;

    const runNext = () => {
      if (currentIndex >= agentNames.length) {
        subscriber.complete();
        return;
      }

      const agent = this.agents.get(agentNames[currentIndex]);
      const agentEvents$ = agent.run(input);

      agentEvents$.subscribe({
        next: event => subscriber.next(event),
        error: error => subscriber.error(error),
        complete: () => {
          currentIndex++;
          runNext();
        },
      });
    };

    runNext();
  }

  private runParallel(input: RunAgentInput, subscriber: any): void {
    const agentObservables = Array.from(this.agents.values()).map(agent =>
      agent.run(input)
    );

    merge(...agentObservables).subscribe(subscriber);
  }
}
```

## Agent Configuration

### Environment-Based Configuration

```typescript
interface AgentEnvironmentConfig {
  development: Partial<AgentConfig>;
  production: Partial<AgentConfig>;
  testing: Partial<AgentConfig>;
}

class ConfigurableAgent extends HttpAgent {
  constructor(baseConfig: HttpAgentConfig, envConfig: AgentEnvironmentConfig) {
    const env = process.env.NODE_ENV || 'development';
    const config = {
      ...baseConfig,
      ...envConfig[env],
    };

    super(config);
  }
}
```

### Dynamic Configuration

```typescript
class DynamicAgent extends AbstractAgent {
  private configProvider: ConfigProvider;

  constructor(configProvider: ConfigProvider) {
    super();
    this.configProvider = configProvider;
  }

  protected async run(input: RunAgentInput): Observable<BaseEvent> {
    // Get runtime configuration
    const config = await this.configProvider.getConfig(input);

    // Create agent based on config
    const agent = this.createAgent(config);

    return agent.run(input);
  }

  private createAgent(config: any): AbstractAgent {
    switch (config.type) {
      case 'http':
        return new HttpAgent(config);
      case 'websocket':
        return new WebSocketAgent(config);
      default:
        throw new Error(`Unknown agent type: ${config.type}`);
    }
  }
}
```

## State Management Patterns

### Persistent State Agent

```typescript
class PersistentStateAgent extends AbstractAgent {
  private storage: StateStorage;

  constructor(config: AgentConfig & { storage: StateStorage }) {
    super(config);
    this.storage = config.storage;
  }

  protected async onInitialize(input: RunAgentInput): Promise<void> {
    // Load state from storage
    const savedState = await this.storage.load(input.threadId);
    if (savedState) {
      this.setState(savedState);
    }
  }

  protected async onFinalize(): Promise<void> {
    // Save state to storage
    await this.storage.save(this.threadId, this.state);
  }

  subscribe(subscriber: AgentSubscriber) {
    // Add state persistence to subscriber
    const persistentSubscriber = {
      ...subscriber,
      onStateChanged: async params => {
        // Save state changes
        await this.storage.save(this.threadId, params.state);

        // Call original handler
        if (subscriber.onStateChanged) {
          await subscriber.onStateChanged(params);
        }
      },
    };

    return super.subscribe(persistentSubscriber);
  }
}
```

### State Validation Agent

```typescript
class ValidatedStateAgent extends AbstractAgent {
  private stateSchema: z.ZodSchema;

  constructor(config: AgentConfig & { stateSchema: z.ZodSchema }) {
    super(config);
    this.stateSchema = config.stateSchema;
  }

  setState(state: State): void {
    try {
      const validatedState = this.stateSchema.parse(state);
      super.setState(validatedState);
    } catch (error) {
      console.error('State validation error:', error);
      throw new Error('Invalid state format');
    }
  }

  subscribe(subscriber: AgentSubscriber) {
    const validatingSubscriber = {
      ...subscriber,
      onStateChanged: params => {
        try {
          this.stateSchema.parse(params.state);
          return subscriber.onStateChanged?.(params);
        } catch (error) {
          console.error('State validation error:', error);
        }
      },
    };

    return super.subscribe(validatingSubscriber);
  }
}
```

## Tool Integration

### Tool-Aware Agent

```typescript
class ToolAwareAgent extends AbstractAgent {
  private toolExecutor: ToolExecutor;

  constructor(config: AgentConfig & { toolExecutor: ToolExecutor }) {
    super(config);
    this.toolExecutor = config.toolExecutor;
  }

  subscribe(subscriber: AgentSubscriber) {
    const toolSubscriber = {
      ...subscriber,
      onToolCallEndEvent: async ({ event, toolCallName, toolCallArgs }) => {
        // Execute tool
        const result = await this.toolExecutor.execute(
          toolCallName,
          toolCallArgs
        );

        // Add tool result to messages
        this.addMessage({
          id: generateId(),
          role: 'tool',
          content: JSON.stringify(result),
          toolCallId: event.toolCallId,
        });

        // Call original handler
        if (subscriber.onToolCallEndEvent) {
          await subscriber.onToolCallEndEvent({
            event,
            toolCallName,
            toolCallArgs,
          });
        }
      },
    };

    return super.subscribe(toolSubscriber);
  }
}
```

### Async Tool Handler

```typescript
class AsyncToolAgent extends AbstractAgent {
  private pendingToolCalls = new Map<string, Promise<any>>();

  subscribe(subscriber: AgentSubscriber) {
    const asyncSubscriber = {
      ...subscriber,
      onToolCallStartEvent: ({ event }) => {
        // Start async tool execution
        const promise = this.executeToolAsync(
          event.toolCallName,
          event.toolCallId
        );
        this.pendingToolCalls.set(event.toolCallId, promise);

        // Handle result when ready
        promise
          .then(result => {
            this.addMessage({
              id: generateId(),
              role: 'tool',
              content: JSON.stringify(result),
              toolCallId: event.toolCallId,
            });
          })
          .catch(error => {
            console.error('Tool execution error:', error);
          })
          .finally(() => {
            this.pendingToolCalls.delete(event.toolCallId);
          });

        return subscriber.onToolCallStartEvent?.({ event });
      },
    };

    return super.subscribe(asyncSubscriber);
  }

  private async executeToolAsync(
    toolName: string,
    toolCallId: string
  ): Promise<any> {
    // Simulate async tool execution
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { result: `Tool ${toolName} executed successfully` };
  }
}
```

## Advanced Implementation Patterns

### Retry Agent

```typescript
class RetryAgent extends AbstractAgent {
  private maxRetries: number;
  private retryDelay: number;

  constructor(
    config: AgentConfig & { maxRetries?: number; retryDelay?: number }
  ) {
    super(config);
    this.maxRetries = config.maxRetries || 3;
    this.retryDelay = config.retryDelay || 1000;
  }

  async runAgent(parameters?: RunAgentParameters): Promise<RunAgentResult> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        return await super.runAgent(parameters);
      } catch (error) {
        lastError = error;

        if (attempt < this.maxRetries) {
          console.log(`Attempt ${attempt + 1} failed, retrying...`);
          await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        }
      }
    }

    throw lastError;
  }
}
```

### Caching Agent

```typescript
class CachingAgent extends AbstractAgent {
  private cache = new Map<string, RunAgentResult>();

  async runAgent(parameters?: RunAgentParameters): Promise<RunAgentResult> {
    const cacheKey = this.generateCacheKey(parameters);

    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    const result = await super.runAgent(parameters);
    this.cache.set(cacheKey, result);

    return result;
  }

  private generateCacheKey(parameters?: RunAgentParameters): string {
    return JSON.stringify({
      messages: this.messages,
      tools: parameters?.tools,
      context: parameters?.context,
    });
  }
}
```

### Rate-Limited Agent

```typescript
class RateLimitedAgent extends AbstractAgent {
  private rateLimiter: RateLimiter;

  constructor(config: AgentConfig & { rateLimiter: RateLimiter }) {
    super(config);
    this.rateLimiter = config.rateLimiter;
  }

  async runAgent(parameters?: RunAgentParameters): Promise<RunAgentResult> {
    await this.rateLimiter.acquire();

    try {
      return await super.runAgent(parameters);
    } finally {
      this.rateLimiter.release();
    }
  }
}
```
