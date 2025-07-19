# AG-UI Practical Integration Examples

## Table of Contents

1. [React Integration](#react-integration)
2. [Vue Integration](#vue-integration)
3. [Next.js Integration](#nextjs-integration)
4. [Express.js Backend](#expressjs-backend)
5. [Real-time Chat Application](#real-time-chat-application)
6. [Tool-Enabled Agent](#tool-enabled-agent)
7. [Multi-Agent Workflows](#multi-agent-workflows)

## React Integration

### Basic React Chat Component

```tsx
import React, { useState, useEffect, useRef } from 'react';
import { HttpAgent, AgentSubscriber } from '@ag-ui/client';
import { Message, Tool } from '@ag-ui/core';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  streaming?: boolean;
}

const ChatComponent: React.FC = () => {
  const [agent] = useState(
    () =>
      new HttpAgent({
        url: '/api/agent',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      })
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [currentStreamingId, setCurrentStreamingId] = useState<string | null>(
    null
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const subscriber: AgentSubscriber = {
      onRunStartedEvent: () => {
        setIsLoading(true);
        setStreamingText('');
      },

      onRunFinishedEvent: () => {
        setIsLoading(false);
        setCurrentStreamingId(null);
      },

      onTextMessageStartEvent: ({ event }) => {
        const newMessage: ChatMessage = {
          id: event.messageId,
          role: 'assistant',
          content: '',
          timestamp: new Date(),
          streaming: true,
        };

        setMessages(prev => [...prev, newMessage]);
        setCurrentStreamingId(event.messageId);
      },

      onTextMessageContentEvent: ({ event, textMessageBuffer }) => {
        setStreamingText(textMessageBuffer);

        // Update the streaming message
        setMessages(prev =>
          prev.map(msg =>
            msg.id === event.messageId
              ? { ...msg, content: textMessageBuffer }
              : msg
          )
        );
      },

      onTextMessageEndEvent: ({ event }) => {
        setMessages(prev =>
          prev.map(msg =>
            msg.id === event.messageId ? { ...msg, streaming: false } : msg
          )
        );
        setStreamingText('');
        setCurrentStreamingId(null);
      },

      onRunErrorEvent: ({ event }) => {
        setIsLoading(false);
        console.error('Agent error:', event.message);
        alert(`Error: ${event.message}`);
      },
    };

    const subscription = agent.subscribe(subscriber);

    return () => subscription.unsubscribe();
  }, [agent]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    // Add user message to agent
    agent.addMessage({
      id: userMessage.id,
      role: 'user',
      content: userMessage.content,
    });

    try {
      await agent.runAgent({
        tools: [weatherTool, calculatorTool],
      });
    } catch (error) {
      console.error('Failed to run agent:', error);
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map(message => (
          <div key={message.id} className={`message ${message.role}`}>
            <div className="message-content">
              {message.content}
              {message.streaming && <span className="cursor">|</span>}
            </div>
            <div className="message-timestamp">
              {message.timestamp.toLocaleTimeString()}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="input-form">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type your message..."
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading || !input.trim()}>
          {isLoading ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  );
};

// Tool definitions
const weatherTool: Tool = {
  name: 'getWeather',
  description: 'Get weather information for a location',
  parameters: {
    type: 'object',
    properties: {
      location: { type: 'string', description: 'City name' },
    },
    required: ['location'],
  },
};

const calculatorTool: Tool = {
  name: 'calculate',
  description: 'Perform mathematical calculations',
  parameters: {
    type: 'object',
    properties: {
      expression: { type: 'string', description: 'Mathematical expression' },
    },
    required: ['expression'],
  },
};

export default ChatComponent;
```

### React Hook for AG-UI

```tsx
import { useEffect, useState, useCallback } from 'react';
import { HttpAgent, AgentSubscriber } from '@ag-ui/client';
import { Message, Tool } from '@ag-ui/core';

interface UseAgentOptions {
  url: string;
  headers?: Record<string, string>;
  tools?: Tool[];
  initialMessages?: Message[];
}

interface UseAgentResult {
  agent: HttpAgent;
  messages: Message[];
  isLoading: boolean;
  streamingText: string;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
}

export const useAgent = (options: UseAgentOptions): UseAgentResult => {
  const [agent] = useState(() => new HttpAgent(options));
  const [messages, setMessages] = useState<Message[]>(
    options.initialMessages || []
  );
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const subscriber: AgentSubscriber = {
      onRunStartedEvent: () => {
        setIsLoading(true);
        setError(null);
      },

      onRunFinishedEvent: () => {
        setIsLoading(false);
      },

      onTextMessageContentEvent: ({ textMessageBuffer }) => {
        setStreamingText(textMessageBuffer);
      },

      onTextMessageEndEvent: () => {
        setStreamingText('');
      },

      onNewMessage: ({ message }) => {
        setMessages(prev => [...prev, message]);
      },

      onRunErrorEvent: ({ event }) => {
        setIsLoading(false);
        setError(event.message);
      },
    };

    const subscription = agent.subscribe(subscriber);
    return () => subscription.unsubscribe();
  }, [agent]);

  const sendMessage = useCallback(
    async (content: string) => {
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content,
      };

      agent.addMessage(userMessage);
      setMessages(prev => [...prev, userMessage]);

      try {
        await agent.runAgent({ tools: options.tools });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    },
    [agent, options.tools]
  );

  const clearMessages = useCallback(() => {
    agent.setMessages([]);
    setMessages([]);
  }, [agent]);

  return {
    agent,
    messages,
    isLoading,
    streamingText,
    error,
    sendMessage,
    clearMessages,
  };
};
```

## Vue Integration

### Vue 3 Chat Component

```vue
<template>
  <div class="chat-container">
    <div class="messages">
      <div
        v-for="message in messages"
        :key="message.id"
        :class="['message', message.role]"
      >
        <div class="message-content">
          {{ message.content }}
          <span v-if="message.streaming" class="cursor">|</span>
        </div>
        <div class="message-timestamp">
          {{ formatTime(message.timestamp) }}
        </div>
      </div>
    </div>

    <form @submit.prevent="sendMessage" class="input-form">
      <input
        v-model="input"
        type="text"
        placeholder="Type your message..."
        :disabled="isLoading"
      />
      <button type="submit" :disabled="isLoading || !input.trim()">
        {{ isLoading ? 'Sending...' : 'Send' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { HttpAgent, AgentSubscriber } from '@ag-ui/client';
import { Message, Tool } from '@ag-ui/core';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  streaming?: boolean;
}

const agent = new HttpAgent({
  url: '/api/agent',
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
});

const messages = ref<ChatMessage[]>([]);
const input = ref('');
const isLoading = ref(false);
const streamingText = ref('');

let subscription: { unsubscribe: () => void } | null = null;

onMounted(() => {
  const subscriber: AgentSubscriber = {
    onRunStartedEvent: () => {
      isLoading.value = true;
    },

    onRunFinishedEvent: () => {
      isLoading.value = false;
    },

    onTextMessageStartEvent: ({ event }) => {
      const newMessage: ChatMessage = {
        id: event.messageId,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        streaming: true,
      };

      messages.value.push(newMessage);
    },

    onTextMessageContentEvent: ({ event, textMessageBuffer }) => {
      const messageIndex = messages.value.findIndex(
        m => m.id === event.messageId
      );
      if (messageIndex !== -1) {
        messages.value[messageIndex].content = textMessageBuffer;
      }
    },

    onTextMessageEndEvent: ({ event }) => {
      const messageIndex = messages.value.findIndex(
        m => m.id === event.messageId
      );
      if (messageIndex !== -1) {
        messages.value[messageIndex].streaming = false;
      }
    },

    onRunErrorEvent: ({ event }) => {
      isLoading.value = false;
      console.error('Agent error:', event.message);
      alert(`Error: ${event.message}`);
    },
  };

  subscription = agent.subscribe(subscriber);
});

onUnmounted(() => {
  subscription?.unsubscribe();
});

const sendMessage = async () => {
  if (!input.value.trim() || isLoading.value) return;

  const userMessage: ChatMessage = {
    id: Date.now().toString(),
    role: 'user',
    content: input.value,
    timestamp: new Date(),
  };

  messages.value.push(userMessage);

  agent.addMessage({
    id: userMessage.id,
    role: 'user',
    content: userMessage.content,
  });

  input.value = '';

  try {
    await agent.runAgent({
      tools: [weatherTool],
    });
  } catch (error) {
    console.error('Failed to run agent:', error);
  }
};

const formatTime = (date: Date): string => {
  return date.toLocaleTimeString();
};

const weatherTool: Tool = {
  name: 'getWeather',
  description: 'Get weather information',
  parameters: {
    type: 'object',
    properties: {
      location: { type: 'string' },
    },
    required: ['location'],
  },
};
</script>

<style scoped>
.chat-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px 0;
}

.message {
  margin-bottom: 20px;
  padding: 12px;
  border-radius: 8px;
}

.message.user {
  background-color: #007bff;
  color: white;
  margin-left: 20%;
}

.message.assistant {
  background-color: #f8f9fa;
  color: #333;
  margin-right: 20%;
}

.cursor {
  animation: blink 1s infinite;
}

@keyframes blink {
  0%,
  50% {
    opacity: 1;
  }
  51%,
  100% {
    opacity: 0;
  }
}

.input-form {
  display: flex;
  gap: 10px;
  padding: 20px 0;
}

.input-form input {
  flex: 1;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.input-form button {
  padding: 12px 24px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.input-form button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}
</style>
```

## Next.js Integration

### Next.js API Route

```typescript
// pages/api/agent.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { AgentProcessor } from '@/lib/agent-processor';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const input = req.body;
    const processor = new AgentProcessor();

    // Set up Server-Sent Events
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control',
    });

    // Process agent request
    await processor.process(input, event => {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    });

    res.end();
  } catch (error) {
    console.error('Agent processing error:', error);
    res.write(
      `data: ${JSON.stringify({
        type: 'RUN_ERROR',
        message: error.message,
      })}\n\n`
    );
    res.end();
  }
}
```

### Next.js Page Component

```tsx
// pages/chat.tsx
import { useState, useEffect } from 'react';
import { HttpAgent } from '@ag-ui/client';
import ChatComponent from '@/components/ChatComponent';

const ChatPage = () => {
  const [agent, setAgent] = useState<HttpAgent | null>(null);

  useEffect(() => {
    const newAgent = new HttpAgent({
      url: '/api/agent',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    setAgent(newAgent);
  }, []);

  if (!agent) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold text-center mb-8">
          AI Chat Assistant
        </h1>
        <ChatComponent agent={agent} />
      </div>
    </div>
  );
};

export default ChatPage;
```

## Express.js Backend

### Express Server with AG-UI

```typescript
import express from 'express';
import { AgentProcessor } from './agent-processor';
import { RunAgentInput } from '@ag-ui/core';

const app = express();
app.use(express.json());

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  next();
});

// Agent endpoint
app.post('/api/agent', async (req, res) => {
  try {
    const input: RunAgentInput = req.body;
    const processor = new AgentProcessor();

    // Set up Server-Sent Events
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });

    // Send initial event
    res.write(
      `data: ${JSON.stringify({
        type: 'RUN_STARTED',
        threadId: input.threadId,
        runId: input.runId,
      })}\n\n`
    );

    // Process agent request
    await processor.process(input, event => {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    });

    // Send completion event
    res.write(
      `data: ${JSON.stringify({
        type: 'RUN_FINISHED',
        threadId: input.threadId,
        runId: input.runId,
        result: { success: true },
      })}\n\n`
    );

    res.end();
  } catch (error) {
    console.error('Agent error:', error);
    res.write(
      `data: ${JSON.stringify({
        type: 'RUN_ERROR',
        message: error.message,
      })}\n\n`
    );
    res.end();
  }
});

// Tool execution endpoint
app.post('/api/tools/:toolName', async (req, res) => {
  const { toolName } = req.params;
  const { arguments: args } = req.body;

  try {
    const result = await executetool(toolName, args);
    res.json({ result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

## Real-time Chat Application

### Complete Chat Application

```typescript
// chat-app.ts
import { HttpAgent, AgentSubscriber } from '@ag-ui/client';
import { Message, Tool } from '@ag-ui/core';

class ChatApplication {
  private agent: HttpAgent;
  private messages: Message[] = [];
  private isConnected = false;

  constructor(apiUrl: string, authToken: string) {
    this.agent = new HttpAgent({
      url: apiUrl,
      headers: {
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json',
      },
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    const subscriber: AgentSubscriber = {
      onRunStartedEvent: ({ event }) => {
        this.onConnectionStart(event.runId);
      },

      onRunFinishedEvent: ({ event }) => {
        this.onConnectionEnd(event.result);
      },

      onTextMessageStartEvent: ({ event }) => {
        this.onMessageStart(event.messageId);
      },

      onTextMessageContentEvent: ({ event, textMessageBuffer }) => {
        this.onMessageContent(event.messageId, textMessageBuffer);
      },

      onTextMessageEndEvent: ({ event, textMessageBuffer }) => {
        this.onMessageEnd(event.messageId, textMessageBuffer);
      },

      onToolCallStartEvent: ({ event }) => {
        this.onToolStart(event.toolCallName, event.toolCallId);
      },

      onToolCallResultEvent: ({ event }) => {
        this.onToolResult(event.toolCallId, event.content);
      },

      onRunErrorEvent: ({ event }) => {
        this.onError(event.message);
      },
    };

    this.agent.subscribe(subscriber);
  }

  async sendMessage(content: string): Promise<void> {
    if (!content.trim()) return;

    const userMessage: Message = {
      id: this.generateId(),
      role: 'user',
      content: content.trim(),
    };

    this.messages.push(userMessage);
    this.agent.addMessage(userMessage);

    this.renderMessage(userMessage);

    try {
      await this.agent.runAgent({
        tools: this.getAvailableTools(),
        context: this.getContext(),
      });
    } catch (error) {
      this.onError(error.message);
    }
  }

  private getAvailableTools(): Tool[] {
    return [
      {
        name: 'getWeather',
        description: 'Get current weather for a location',
        parameters: {
          type: 'object',
          properties: {
            location: { type: 'string', description: 'City name' },
          },
          required: ['location'],
        },
      },
      {
        name: 'calculate',
        description: 'Perform mathematical calculations',
        parameters: {
          type: 'object',
          properties: {
            expression: { type: 'string', description: 'Math expression' },
          },
          required: ['expression'],
        },
      },
    ];
  }

  private getContext(): Array<{ description: string; value: string }> {
    return [
      {
        description: 'Current time',
        value: new Date().toISOString(),
      },
      {
        description: 'User timezone',
        value: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    ];
  }

  private onConnectionStart(runId: string): void {
    this.isConnected = true;
    this.showStatus('Connected to agent...');
  }

  private onConnectionEnd(result: any): void {
    this.isConnected = false;
    this.showStatus('Ready');
  }

  private onMessageStart(messageId: string): void {
    this.createStreamingMessage(messageId);
  }

  private onMessageContent(messageId: string, content: string): void {
    this.updateStreamingMessage(messageId, content);
  }

  private onMessageEnd(messageId: string, content: string): void {
    this.finalizeMessage(messageId, content);
  }

  private onToolStart(toolName: string, toolCallId: string): void {
    this.showToolExecution(toolName, toolCallId);
  }

  private onToolResult(toolCallId: string, result: string): void {
    this.hideToolExecution(toolCallId);
  }

  private onError(message: string): void {
    this.showError(message);
  }

  // UI Methods
  private renderMessage(message: Message): void {
    const messageElement = document.createElement('div');
    messageElement.className = `message ${message.role}`;
    messageElement.innerHTML = `
      <div class="message-content">${message.content}</div>
      <div class="message-timestamp">${new Date().toLocaleTimeString()}</div>
    `;

    document.getElementById('messages')?.appendChild(messageElement);
    this.scrollToBottom();
  }

  private createStreamingMessage(messageId: string): void {
    const messageElement = document.createElement('div');
    messageElement.id = `message-${messageId}`;
    messageElement.className = 'message assistant streaming';
    messageElement.innerHTML = `
      <div class="message-content"></div>
      <div class="message-timestamp">${new Date().toLocaleTimeString()}</div>
    `;

    document.getElementById('messages')?.appendChild(messageElement);
    this.scrollToBottom();
  }

  private updateStreamingMessage(messageId: string, content: string): void {
    const messageElement = document.getElementById(`message-${messageId}`);
    const contentElement = messageElement?.querySelector('.message-content');
    if (contentElement) {
      contentElement.textContent = content;
    }
    this.scrollToBottom();
  }

  private finalizeMessage(messageId: string, content: string): void {
    const messageElement = document.getElementById(`message-${messageId}`);
    messageElement?.classList.remove('streaming');

    const message: Message = {
      id: messageId,
      role: 'assistant',
      content,
    };

    this.messages.push(message);
  }

  private showStatus(status: string): void {
    const statusElement = document.getElementById('status');
    if (statusElement) {
      statusElement.textContent = status;
    }
  }

  private showToolExecution(toolName: string, toolCallId: string): void {
    const toolElement = document.createElement('div');
    toolElement.id = `tool-${toolCallId}`;
    toolElement.className = 'tool-execution';
    toolElement.innerHTML = `
      <div class="tool-name">Running ${toolName}...</div>
      <div class="tool-spinner"></div>
    `;

    document.getElementById('tools')?.appendChild(toolElement);
  }

  private hideToolExecution(toolCallId: string): void {
    const toolElement = document.getElementById(`tool-${toolCallId}`);
    toolElement?.remove();
  }

  private showError(message: string): void {
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.textContent = `Error: ${message}`;

    document.getElementById('errors')?.appendChild(errorElement);

    setTimeout(() => {
      errorElement.remove();
    }, 5000);
  }

  private scrollToBottom(): void {
    const messagesContainer = document.getElementById('messages');
    if (messagesContainer) {
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

// Initialize the application
const chatApp = new ChatApplication(
  '/api/agent',
  localStorage.getItem('authToken') || ''
);

// Set up form submission
document.getElementById('chat-form')?.addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('message-input') as HTMLInputElement;
  if (input.value.trim()) {
    chatApp.sendMessage(input.value);
    input.value = '';
  }
});
```

## Tool-Enabled Agent

### Weather Tool Implementation

```typescript
// weather-tool.ts
import { Tool } from '@ag-ui/core';

export const weatherTool: Tool = {
  name: 'getWeather',
  description: 'Get current weather information for a specific location',
  parameters: {
    type: 'object',
    properties: {
      location: {
        type: 'string',
        description: 'City name, state, or country',
      },
      units: {
        type: 'string',
        enum: ['metric', 'imperial', 'kelvin'],
        default: 'metric',
        description: 'Temperature units',
      },
    },
    required: ['location'],
  },
};

export async function executeWeatherTool(args: any): Promise<any> {
  const { location, units = 'metric' } = args;

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&units=${units}&appid=${process.env.WEATHER_API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      location: data.name,
      temperature: data.main.temp,
      description: data.weather[0].description,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      units,
    };
  } catch (error) {
    console.error('Weather tool error:', error);
    throw new Error(`Failed to get weather data: ${error.message}`);
  }
}
```

### Tool-Enabled Chat Agent

```typescript
// tool-agent.ts
import { HttpAgent, AgentSubscriber } from '@ag-ui/client';
import { Tool } from '@ag-ui/core';
import { weatherTool, executeWeatherTool } from './weather-tool';

class ToolEnabledAgent {
  private agent: HttpAgent;
  private toolHandlers = new Map<string, (args: any) => Promise<any>>();

  constructor(config: { url: string; headers?: Record<string, string> }) {
    this.agent = new HttpAgent(config);
    this.setupTools();
    this.setupEventHandlers();
  }

  private setupTools(): void {
    // Register tool handlers
    this.toolHandlers.set('getWeather', executeWeatherTool);
    this.toolHandlers.set('calculate', this.handleCalculation.bind(this));
  }

  private setupEventHandlers(): void {
    const subscriber: AgentSubscriber = {
      onToolCallEndEvent: async ({ event, toolCallName, toolCallArgs }) => {
        console.log(`Executing tool: ${toolCallName}`, toolCallArgs);

        const handler = this.toolHandlers.get(toolCallName);
        if (!handler) {
          console.error(`No handler for tool: ${toolCallName}`);
          return;
        }

        try {
          const result = await handler(toolCallArgs);
          console.log(`Tool result:`, result);

          // Add tool result to conversation
          this.agent.addMessage({
            id: this.generateId(),
            role: 'tool',
            content: JSON.stringify(result),
            toolCallId: event.toolCallId,
          });
        } catch (error) {
          console.error(`Tool execution error:`, error);

          // Add error message
          this.agent.addMessage({
            id: this.generateId(),
            role: 'tool',
            content: `Error: ${error.message}`,
            toolCallId: event.toolCallId,
          });
        }
      },
    };

    this.agent.subscribe(subscriber);
  }

  private async handleCalculation(args: any): Promise<any> {
    const { expression } = args;

    try {
      // Simple math expression evaluation (in production, use a proper math library)
      const result = eval(expression);
      return { expression, result };
    } catch (error) {
      throw new Error(`Invalid mathematical expression: ${expression}`);
    }
  }

  async sendMessage(content: string): Promise<void> {
    const userMessage = {
      id: this.generateId(),
      role: 'user' as const,
      content,
    };

    this.agent.addMessage(userMessage);

    await this.agent.runAgent({
      tools: [weatherTool, calculatorTool],
    });
  }

  subscribe(subscriber: AgentSubscriber) {
    return this.agent.subscribe(subscriber);
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

const calculatorTool: Tool = {
  name: 'calculate',
  description: 'Perform mathematical calculations',
  parameters: {
    type: 'object',
    properties: {
      expression: {
        type: 'string',
        description: 'Mathematical expression to evaluate',
      },
    },
    required: ['expression'],
  },
};

export { ToolEnabledAgent };
```

## Multi-Agent Workflows

### Sequential Multi-Agent System

```typescript
// multi-agent-workflow.ts
import { AbstractAgent, AgentSubscriber } from '@ag-ui/client';
import { RunAgentInput, BaseEvent } from '@ag-ui/core';
import { Observable, concat, EMPTY } from 'rxjs';

interface WorkflowAgent {
  name: string;
  agent: AbstractAgent;
  condition?: (input: RunAgentInput) => boolean;
}

class SequentialWorkflow extends AbstractAgent {
  private agents: WorkflowAgent[] = [];

  addAgent(
    name: string,
    agent: AbstractAgent,
    condition?: (input: RunAgentInput) => boolean
  ): void {
    this.agents.push({ name, agent, condition });
  }

  protected run(input: RunAgentInput): Observable<BaseEvent> {
    const applicableAgents = this.agents.filter(
      ({ condition }) => !condition || condition(input)
    );

    if (applicableAgents.length === 0) {
      return EMPTY;
    }

    // Create observables for each agent
    const agentObservables = applicableAgents.map(({ agent }) =>
      agent.run(input)
    );

    // Run agents sequentially
    return concat(...agentObservables);
  }
}

// Usage example
const workflow = new SequentialWorkflow();

// Add research agent
workflow.addAgent(
  'research',
  new HttpAgent({ url: '/api/research-agent' }),
  input => input.messages.some(m => m.content.includes('research'))
);

// Add analysis agent
workflow.addAgent(
  'analysis',
  new HttpAgent({ url: '/api/analysis-agent' }),
  input => input.messages.some(m => m.content.includes('analyze'))
);

// Add summary agent
workflow.addAgent('summary', new HttpAgent({ url: '/api/summary-agent' }));

// Use the workflow
workflow.subscribe({
  onRunStartedEvent: ({ event }) => {
    console.log('Workflow started');
  },

  onRunFinishedEvent: ({ event }) => {
    console.log('Workflow completed');
  },
});

await workflow.runAgent({
  tools: [weatherTool],
  context: [{ description: 'Task type', value: 'research and analysis' }],
});
```
