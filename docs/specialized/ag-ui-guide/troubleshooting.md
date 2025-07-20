# AG-UI Troubleshooting and Best Practices

## Table of Contents

1. [Common Issues and Solutions](#common-issues-and-solutions)
2. [Performance Best Practices](#performance-best-practices)
3. [Error Handling Patterns](#error-handling-patterns)
4. [Security Guidelines](#security-guidelines)
5. [Testing Strategies](#testing-strategies)
6. [Production Deployment](#production-deployment)
7. [Monitoring and Debugging](#monitoring-and-debugging)

## Common Issues and Solutions

### 1. Connection Issues

#### Problem: Agent fails to connect

```typescript
// ❌ Common mistake
const agent = new HttpAgent({
  url: 'localhost:3000/api/agent', // Missing protocol
});

// ✅ Correct approach
const agent = new HttpAgent({
  url: 'https://api.example.com/agent', // Full URL with protocol
  headers: {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json',
  },
});
```

#### Problem: CORS errors in browser

```typescript
// Backend configuration (Express.js)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL);
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});
```

### 2. Event Stream Issues

#### Problem: Events not received

```typescript
// ❌ Incorrect content type
res.writeHead(200, {
  'Content-Type': 'application/json', // Wrong for SSE
});

// ✅ Correct SSE headers
res.writeHead(200, {
  'Content-Type': 'text/event-stream',
  'Cache-Control': 'no-cache',
  Connection: 'keep-alive',
});
```

#### Problem: Malformed SSE events

```typescript
// ❌ Incorrect format
res.write(JSON.stringify(event)); // Missing SSE format

// ✅ Correct SSE format
res.write(`data: ${JSON.stringify(event)}\n\n`);
```

### 3. State Management Issues

#### Problem: State synchronization problems

```typescript
// ❌ Mutating state directly
agent.state.property = newValue;

// ✅ Proper state updates
agent.setState({
  ...agent.state,
  property: newValue,
});
```

#### Problem: Memory leaks with subscriptions

```typescript
// ❌ Not cleaning up subscriptions
const subscription = agent.subscribe(subscriber);

// ✅ Proper cleanup
const subscription = agent.subscribe(subscriber);

// In cleanup (useEffect, onUnmounted, etc.)
return () => subscription.unsubscribe();
```

### 4. Type Safety Issues

#### Problem: Runtime type errors

```typescript
// ❌ No validation
const message = data; // Might be invalid

// ✅ Validate with schemas
import { MessageSchema } from '@ag-ui/core';

try {
  const message = MessageSchema.parse(data);
} catch (error) {
  console.error('Invalid message format:', error);
}
```

## Performance Best Practices

### 1. Event Processing Optimization

#### Debounce High-Frequency Events

```typescript
import { debounceTime } from 'rxjs/operators';

const debouncedSubscriber: AgentSubscriber = {
  onTextMessageContentEvent: ({ textMessageBuffer }) => {
    // This will be called for every character
    // Consider debouncing for UI updates
    debouncedUpdateUI(textMessageBuffer);
  },
};

// Implement debounced UI updates
const debouncedUpdateUI = debounce((text: string) => {
  updateUI(text);
}, 50); // 50ms debounce
```

#### Batch State Updates

```typescript
class BatchedStateManager {
  private batchTimeout: NodeJS.Timeout | null = null;
  private pendingUpdates: any[] = [];

  scheduleUpdate(update: any) {
    this.pendingUpdates.push(update);

    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
    }

    this.batchTimeout = setTimeout(() => {
      this.processBatch();
    }, 16); // ~60fps
  }

  private processBatch() {
    if (this.pendingUpdates.length > 0) {
      const finalUpdate = this.pendingUpdates.reduce(
        (acc, update) => ({ ...acc, ...update }),
        {}
      );

      this.applyUpdate(finalUpdate);
      this.pendingUpdates = [];
    }

    this.batchTimeout = null;
  }
}
```

### 2. Memory Management

#### Efficient Message History

```typescript
class MessageBuffer {
  private maxMessages = 1000;
  private messages: Message[] = [];

  addMessage(message: Message) {
    this.messages.push(message);

    if (this.messages.length > this.maxMessages) {
      // Remove oldest messages
      this.messages = this.messages.slice(-this.maxMessages);
    }
  }

  getMessages(): Message[] {
    return this.messages;
  }
}
```

#### Lazy Loading for Large Conversations

```typescript
class LazyMessageLoader {
  private pageSize = 50;
  private currentPage = 0;

  async loadMessages(threadId: string, page: number = 0): Promise<Message[]> {
    const offset = page * this.pageSize;

    const response = await fetch(
      `/api/messages/${threadId}?offset=${offset}&limit=${this.pageSize}`
    );

    return response.json();
  }

  async loadMoreMessages(threadId: string): Promise<Message[]> {
    this.currentPage++;
    return this.loadMessages(threadId, this.currentPage);
  }
}
```

### 3. Network Optimization

#### Connection Pooling

```typescript
class ConnectionPool {
  private pool: HttpAgent[] = [];
  private maxConnections = 5;

  async getAgent(): Promise<HttpAgent> {
    if (this.pool.length > 0) {
      return this.pool.pop()!;
    }

    if (this.pool.length < this.maxConnections) {
      return new HttpAgent({
        url: '/api/agent',
        headers: this.getAuthHeaders(),
      });
    }

    // Wait for an agent to become available
    return new Promise(resolve => {
      const checkPool = () => {
        if (this.pool.length > 0) {
          resolve(this.pool.pop()!);
        } else {
          setTimeout(checkPool, 100);
        }
      };
      checkPool();
    });
  }

  releaseAgent(agent: HttpAgent): void {
    this.pool.push(agent);
  }
}
```

## Error Handling Patterns

### 1. Comprehensive Error Handling

```typescript
class RobustAgent extends AbstractAgent {
  private errorHandlers = new Map<string, (error: Error) => void>();

  constructor(config: AgentConfig) {
    super(config);
    this.setupErrorHandlers();
  }

  private setupErrorHandlers() {
    this.errorHandlers.set('NETWORK_ERROR', this.handleNetworkError.bind(this));
    this.errorHandlers.set('TIMEOUT_ERROR', this.handleTimeoutError.bind(this));
    this.errorHandlers.set('AUTH_ERROR', this.handleAuthError.bind(this));
    this.errorHandlers.set('RATE_LIMIT', this.handleRateLimitError.bind(this));
  }

  subscribe(subscriber: AgentSubscriber) {
    const errorAwareSubscriber = {
      ...subscriber,
      onRunErrorEvent: ({ event }) => {
        const handler = this.errorHandlers.get(event.code || 'UNKNOWN');
        if (handler) {
          handler(new Error(event.message));
        } else {
          this.handleUnknownError(event);
        }

        // Call original handler
        subscriber.onRunErrorEvent?.({ event });
      },
    };

    return super.subscribe(errorAwareSubscriber);
  }

  private handleNetworkError(error: Error): void {
    console.warn('Network error, attempting reconnection...');
    // Implement exponential backoff
    setTimeout(() => {
      this.reconnect();
    }, this.getBackoffDelay());
  }

  private handleTimeoutError(error: Error): void {
    console.warn('Request timeout, retrying with longer timeout...');
    // Increase timeout and retry
  }

  private handleAuthError(error: Error): void {
    console.error('Authentication error, redirecting to login...');
    // Redirect to login or refresh token
  }

  private handleRateLimitError(error: Error): void {
    console.warn('Rate limit exceeded, implementing backoff...');
    // Implement rate limiting backoff
  }

  private handleUnknownError(event: any): void {
    console.error('Unknown error:', event);
    // Log to error tracking service
  }
}
```

### 2. Retry Logic with Exponential Backoff

```typescript
class RetryHandler {
  private maxRetries: number;
  private baseDelay: number;

  constructor(maxRetries = 3, baseDelay = 1000) {
    this.maxRetries = maxRetries;
    this.baseDelay = baseDelay;
  }

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    let lastError: Error;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;

        if (attempt === this.maxRetries) {
          throw error;
        }

        const delay = this.baseDelay * Math.pow(2, attempt);
        await this.sleep(delay);
      }
    }

    throw lastError!;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

## Security Guidelines

### 1. Authentication and Authorization

```typescript
class SecureAgent extends HttpAgent {
  private tokenRefreshPromise: Promise<string> | null = null;

  protected async requestInit(input: RunAgentInput): RequestInit {
    const token = await this.getValidToken();

    return {
      ...super.requestInit(input),
      headers: {
        ...super.requestInit(input).headers,
        Authorization: `Bearer ${token}`,
      },
    };
  }

  private async getValidToken(): Promise<string> {
    const token = localStorage.getItem('auth_token');
    const expiry = localStorage.getItem('token_expiry');

    if (!token || !expiry) {
      throw new Error('No authentication token');
    }

    if (Date.now() > parseInt(expiry)) {
      return this.refreshToken();
    }

    return token;
  }

  private async refreshToken(): Promise<string> {
    if (this.tokenRefreshPromise) {
      return this.tokenRefreshPromise;
    }

    this.tokenRefreshPromise = this.performTokenRefresh();

    try {
      const token = await this.tokenRefreshPromise;
      return token;
    } finally {
      this.tokenRefreshPromise = null;
    }
  }

  private async performTokenRefresh(): Promise<string> {
    const refreshToken = localStorage.getItem('refresh_token');

    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      throw new Error('Token refresh failed');
    }

    const { token, expiresIn } = await response.json();

    localStorage.setItem('auth_token', token);
    localStorage.setItem(
      'token_expiry',
      (Date.now() + expiresIn * 1000).toString()
    );

    return token;
  }
}
```

### 2. Input Validation and Sanitization

```typescript
import { z } from 'zod';
import DOMPurify from 'dompurify';

const MessageInputSchema = z.object({
  content: z.string().min(1).max(10000),
  attachments: z.array(z.string().url()).optional(),
});

class SecureMessageHandler {
  validateInput(input: any): boolean {
    try {
      MessageInputSchema.parse(input);
      return true;
    } catch (error) {
      console.error('Invalid input:', error);
      return false;
    }
  }

  sanitizeContent(content: string): string {
    // Remove potentially dangerous HTML/JavaScript
    return DOMPurify.sanitize(content, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'code', 'pre'],
      ALLOWED_ATTR: [],
    });
  }

  processMessage(rawMessage: any): Message | null {
    if (!this.validateInput(rawMessage)) {
      return null;
    }

    return {
      id: this.generateSecureId(),
      role: 'user',
      content: this.sanitizeContent(rawMessage.content),
    };
  }

  private generateSecureId(): string {
    // Use crypto.randomUUID() for secure ID generation
    return crypto.randomUUID();
  }
}
```

## Testing Strategies

### 1. Unit Testing Agents

```typescript
import { jest } from '@jest/globals';
import { HttpAgent } from '@ag-ui/client';
import { of, throwError } from 'rxjs';

describe('HttpAgent', () => {
  let agent: HttpAgent;
  let mockFetch: jest.Mock;

  beforeEach(() => {
    mockFetch = jest.fn();
    global.fetch = mockFetch;

    agent = new HttpAgent({
      url: 'http://test.com/agent',
      headers: { Authorization: 'Bearer test-token' },
    });
  });

  it('should handle successful responses', async () => {
    const mockResponse = {
      ok: true,
      body: {
        getReader: () => ({
          read: jest
            .fn()
            .mockResolvedValueOnce({
              done: false,
              value: new TextEncoder().encode(
                'data: {"type": "RUN_STARTED"}\n\n'
              ),
            })
            .mockResolvedValueOnce({
              done: true,
              value: null,
            }),
        }),
      },
    };

    mockFetch.mockResolvedValue(mockResponse);

    const result = await agent.runAgent();

    expect(mockFetch).toHaveBeenCalledWith(
      'http://test.com/agent',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      })
    );
  });

  it('should handle network errors', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'));

    await expect(agent.runAgent()).rejects.toThrow('Network error');
  });
});
```

### 2. Integration Testing

```typescript
describe('Agent Integration', () => {
  let testServer: any;
  let agent: HttpAgent;

  beforeAll(async () => {
    testServer = await createTestServer();
    agent = new HttpAgent({
      url: `http://localhost:${testServer.port}/agent`,
    });
  });

  afterAll(async () => {
    await testServer.close();
  });

  it('should complete a full conversation flow', async () => {
    const events: any[] = [];

    agent.subscribe({
      onEvent: ({ event }) => {
        events.push(event);
      },
    });

    agent.addMessage({
      id: '1',
      role: 'user',
      content: 'Hello',
    });

    const result = await agent.runAgent();

    expect(events).toContainEqual(
      expect.objectContaining({ type: 'RUN_STARTED' })
    );
    expect(events).toContainEqual(
      expect.objectContaining({ type: 'RUN_FINISHED' })
    );
    expect(result.newMessages).toHaveLength(1);
  });
});
```

### 3. Mock Event Streams

```typescript
class MockAgent extends AbstractAgent {
  private eventSequence: any[] = [];

  setEventSequence(events: any[]) {
    this.eventSequence = events;
  }

  protected run(input: RunAgentInput): Observable<BaseEvent> {
    return new Observable(subscriber => {
      this.eventSequence.forEach((event, index) => {
        setTimeout(() => {
          subscriber.next(event);

          if (index === this.eventSequence.length - 1) {
            subscriber.complete();
          }
        }, index * 100);
      });
    });
  }
}

// Usage in tests
const mockAgent = new MockAgent();
mockAgent.setEventSequence([
  { type: 'RUN_STARTED', runId: 'test-run' },
  { type: 'TEXT_MESSAGE_START', messageId: 'msg-1' },
  { type: 'TEXT_MESSAGE_CONTENT', messageId: 'msg-1', delta: 'Hello' },
  { type: 'TEXT_MESSAGE_END', messageId: 'msg-1' },
  { type: 'RUN_FINISHED', runId: 'test-run' },
]);
```

## Production Deployment

### 1. Environment Configuration

```typescript
// config/production.ts
export const productionConfig = {
  agent: {
    url: process.env.AGENT_API_URL!,
    timeout: parseInt(process.env.AGENT_TIMEOUT || '30000'),
    maxRetries: parseInt(process.env.AGENT_MAX_RETRIES || '3'),
  },
  logging: {
    level: process.env.LOG_LEVEL || 'error',
    enableConsole: process.env.NODE_ENV !== 'production',
  },
  monitoring: {
    enableMetrics: process.env.ENABLE_METRICS === 'true',
    metricsEndpoint: process.env.METRICS_ENDPOINT,
  },
};
```

### 2. Health Checks

```typescript
class AgentHealthChecker {
  private agent: HttpAgent;

  constructor(agent: HttpAgent) {
    this.agent = agent;
  }

  async checkHealth(): Promise<boolean> {
    try {
      const healthAgent = this.agent.clone();

      const result = await healthAgent.runAgent({
        runId: 'health-check-' + Date.now(),
        context: [{ description: 'Health check', value: 'ping' }],
      });

      return result.result?.status === 'healthy';
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}
```

### 3. Monitoring and Metrics

```typescript
class AgentMetrics {
  private metrics = {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    averageResponseTime: 0,
    lastRequestTime: 0,
  };

  recordRequest(startTime: number, success: boolean): void {
    const duration = Date.now() - startTime;

    this.metrics.totalRequests++;
    this.metrics.lastRequestTime = Date.now();

    if (success) {
      this.metrics.successfulRequests++;
    } else {
      this.metrics.failedRequests++;
    }

    // Update average response time
    this.metrics.averageResponseTime =
      (this.metrics.averageResponseTime + duration) / 2;
  }

  getMetrics() {
    return {
      ...this.metrics,
      successRate: this.metrics.successfulRequests / this.metrics.totalRequests,
      errorRate: this.metrics.failedRequests / this.metrics.totalRequests,
    };
  }
}
```

## Monitoring and Debugging

### 1. Comprehensive Logging

```typescript
class AgentLogger {
  private logLevel: 'debug' | 'info' | 'warn' | 'error';

  constructor(logLevel: 'debug' | 'info' | 'warn' | 'error' = 'info') {
    this.logLevel = logLevel;
  }

  createSubscriber(): AgentSubscriber {
    return {
      onEvent: ({ event }) => {
        this.debug('Event received:', event);
      },

      onRunStartedEvent: ({ event }) => {
        this.info('Agent run started:', event.runId);
      },

      onRunFinishedEvent: ({ event }) => {
        this.info('Agent run finished:', event.runId);
      },

      onRunErrorEvent: ({ event }) => {
        this.error('Agent error:', event.message);
      },

      onToolCallStartEvent: ({ event }) => {
        this.info('Tool call started:', event.toolCallName);
      },

      onToolCallResultEvent: ({ event }) => {
        this.info('Tool call completed:', event.toolCallId);
      },
    };
  }

  private debug(message: string, data?: any): void {
    if (this.shouldLog('debug')) {
      console.debug(`[AG-UI] ${message}`, data);
    }
  }

  private info(message: string, data?: any): void {
    if (this.shouldLog('info')) {
      console.info(`[AG-UI] ${message}`, data);
    }
  }

  private warn(message: string, data?: any): void {
    if (this.shouldLog('warn')) {
      console.warn(`[AG-UI] ${message}`, data);
    }
  }

  private error(message: string, data?: any): void {
    if (this.shouldLog('error')) {
      console.error(`[AG-UI] ${message}`, data);
    }
  }

  private shouldLog(level: string): boolean {
    const levels = ['debug', 'info', 'warn', 'error'];
    return levels.indexOf(level) >= levels.indexOf(this.logLevel);
  }
}
```

### 2. Performance Monitoring

```typescript
class PerformanceMonitor {
  private measurements = new Map<string, number>();

  startMeasurement(key: string): void {
    this.measurements.set(key, Date.now());
  }

  endMeasurement(key: string): number {
    const startTime = this.measurements.get(key);
    if (!startTime) {
      console.warn(`No measurement found for key: ${key}`);
      return 0;
    }

    const duration = Date.now() - startTime;
    this.measurements.delete(key);

    console.log(`[Performance] ${key}: ${duration}ms`);
    return duration;
  }

  createSubscriber(): AgentSubscriber {
    return {
      onRunStartedEvent: ({ event }) => {
        this.startMeasurement(`run-${event.runId}`);
      },

      onRunFinishedEvent: ({ event }) => {
        this.endMeasurement(`run-${event.runId}`);
      },

      onToolCallStartEvent: ({ event }) => {
        this.startMeasurement(`tool-${event.toolCallId}`);
      },

      onToolCallResultEvent: ({ event }) => {
        this.endMeasurement(`tool-${event.toolCallId}`);
      },
    };
  }
}
```

This comprehensive guide covers the most common issues, best practices, and
advanced patterns for working with AG-UI. Use these patterns as a foundation for
building robust, performant, and secure agent-driven applications.
