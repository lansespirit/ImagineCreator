import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { AIAgentService } from '../services/ai-agent.service';
import { OpenAIService } from '../services/openai.service';

interface ClientInfo {
  userId: string;
  conversationId: string;
  connectedAt: Date;
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3010',
    credentials: true,
  },
  namespace: '/ai-agent',
})
export class AIAgentGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(AIAgentGateway.name);
  private readonly clients = new Map<string, ClientInfo>();

  constructor(
    private readonly aiAgentService: AIAgentService,
    private readonly openAIService: OpenAIService
  ) {}

  afterInit(server: Server) {
    this.logger.log('AI Agent WebSocket Gateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);

    // Extract user information from handshake
    const userId = client.handshake.auth?.userId || (client.handshake.query?.userId as string);
    const conversationId =
      client.handshake.auth?.conversationId || (client.handshake.query?.conversationId as string);

    if (!userId) {
      this.logger.warn(`Client ${client.id} connected without userId`);
      client.disconnect();
      return;
    }

    // Store client information
    this.clients.set(client.id, {
      userId,
      conversationId:
        conversationId || `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      connectedAt: new Date(),
    });

    // Join user-specific room
    client.join(`user_${userId}`);

    // Send welcome message
    client.emit('agent_message', {
      type: 'welcome',
      content:
        "🎨 Welcome to ImagineCreator! I'm your AI assistant. How can I help you create amazing images today?",
      timestamp: new Date(),
      data: {
        capabilities: [
          'Generate images from text descriptions',
          'Edit existing images',
          'Create image variations',
          'Enhance prompts for better results',
        ],
        supportedModels: ['dall-e-2', 'dall-e-3'],
        supportedSizes: ['256x256', '512x512', '1024x1024', '1792x1024', '1024x1792'],
      },
    });

    this.logger.log(
      `User ${userId} connected to conversation ${this.clients.get(client.id)?.conversationId}`
    );
  }

  handleDisconnect(client: Socket) {
    const clientInfo = this.clients.get(client.id);
    if (clientInfo) {
      this.logger.log(
        `User ${clientInfo.userId} disconnected from conversation ${clientInfo.conversationId}`
      );
      this.clients.delete(client.id);
    } else {
      this.logger.log(`Client ${client.id} disconnected`);
    }
  }

  @SubscribeMessage('user_message')
  async handleUserMessage(
    @MessageBody() data: { content: string; metadata?: any },
    @ConnectedSocket() client: Socket
  ) {
    const clientInfo = this.clients.get(client.id);
    if (!clientInfo) {
      client.emit('error', { message: 'Client not properly initialized' });
      return;
    }

    this.logger.log(`Received message from user ${clientInfo.userId}: ${data.content}`);

    try {
      // Acknowledge message receipt
      client.emit('message_received', {
        timestamp: new Date(),
        conversationId: clientInfo.conversationId,
      });

      // Process the message through the AI agent
      await this.processUserMessage(client, clientInfo, data);
    } catch (error) {
      this.logger.error('Error processing user message', error);
      client.emit('agent_message', {
        type: 'error',
        content:
          'I apologize, but I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
        data: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
    }
  }

  @SubscribeMessage('generate_image')
  async handleImageGeneration(
    @MessageBody()
    data: {
      prompt: string;
      model?: string;
      size?: string;
      quality?: string;
      style?: string;
      metadata?: any;
    },
    @ConnectedSocket() client: Socket
  ) {
    const clientInfo = this.clients.get(client.id);
    if (!clientInfo) {
      client.emit('error', { message: 'Client not properly initialized' });
      return;
    }

    this.logger.log(`Image generation request from user ${clientInfo.userId}: ${data.prompt}`);

    try {
      // Send status update
      client.emit('agent_message', {
        type: 'status',
        content: "I'm generating your image now. This usually takes 10-30 seconds...",
        timestamp: new Date(),
        data: { status: 'processing', estimatedTime: '10-30 seconds' },
      });

      // Generate the image
      const result = await this.openAIService.generateImage({
        prompt: data.prompt,
        model: (data.model as any) || 'dall-e-3',
        size: (data.size as any) || '1024x1024',
        quality: (data.quality as any) || 'standard',
        style: (data.style as any) || 'vivid',
        n: 1,
        metadata: {
          userId: clientInfo.userId,
          conversationId: clientInfo.conversationId,
          ...data.metadata,
        },
      });

      if (result.success) {
        client.emit('agent_message', {
          type: 'image_result',
          content: "Here's your generated image! 🎨",
          timestamp: new Date(),
          data: {
            imageUrl: result.imageUrl,
            revisedPrompt: result.revisedPrompt,
            metadata: result.metadata,
          },
        });

        // Broadcast to user's other connections
        this.server.to(`user_${clientInfo.userId}`).emit('image_generated', {
          imageUrl: result.imageUrl,
          prompt: data.prompt,
          revisedPrompt: result.revisedPrompt,
          timestamp: new Date(),
          conversationId: clientInfo.conversationId,
        });
      } else {
        client.emit('agent_message', {
          type: 'error',
          content: `I couldn't generate your image: ${result.error?.message || 'Unknown error'}`,
          timestamp: new Date(),
          data: { error: result.error },
        });
      }
    } catch (error) {
      this.logger.error('Error generating image', error);
      client.emit('agent_message', {
        type: 'error',
        content: 'I encountered an error while generating your image. Please try again.',
        timestamp: new Date(),
        data: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
    }
  }

  @SubscribeMessage('enhance_prompt')
  async handlePromptEnhancement(
    @MessageBody() data: { prompt: string; style?: string; mood?: string },
    @ConnectedSocket() client: Socket
  ) {
    const clientInfo = this.clients.get(client.id);
    if (!clientInfo) {
      client.emit('error', { message: 'Client not properly initialized' });
      return;
    }

    this.logger.log(`Prompt enhancement request from user ${clientInfo.userId}: ${data.prompt}`);

    try {
      // Simple prompt enhancement (in production, you'd use a more sophisticated model)
      const enhancedPrompt = await this.enhancePrompt(data.prompt, data.style, data.mood);

      client.emit('agent_message', {
        type: 'prompt_enhancement',
        content: `Here's an enhanced version of your prompt:`,
        timestamp: new Date(),
        data: {
          originalPrompt: data.prompt,
          enhancedPrompt,
          suggestions: [
            'Added more descriptive details',
            'Improved artistic style specification',
            'Enhanced lighting and composition',
          ],
        },
      });
    } catch (error) {
      this.logger.error('Error enhancing prompt', error);
      client.emit('agent_message', {
        type: 'error',
        content: 'I encountered an error while enhancing your prompt. Please try again.',
        timestamp: new Date(),
        data: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
    }
  }

  @SubscribeMessage('get_job_status')
  async handleJobStatusRequest(
    @MessageBody() data: { jobId: string },
    @ConnectedSocket() client: Socket
  ) {
    const clientInfo = this.clients.get(client.id);
    if (!clientInfo) {
      client.emit('error', { message: 'Client not properly initialized' });
      return;
    }

    try {
      const job = await this.aiAgentService.getJobStatus(data.jobId);

      if (job) {
        client.emit('job_status', {
          jobId: data.jobId,
          status: job.status,
          createdAt: job.createdAt,
          updatedAt: job.updatedAt,
          completedAt: job.completedAt,
          response: job.response,
          error: job.error,
        });
      } else {
        client.emit('error', { message: 'Job not found' });
      }
    } catch (error) {
      this.logger.error('Error getting job status', error);
      client.emit('error', { message: 'Error getting job status' });
    }
  }

  @SubscribeMessage('cancel_job')
  async handleJobCancellation(
    @MessageBody() data: { jobId: string },
    @ConnectedSocket() client: Socket
  ) {
    const clientInfo = this.clients.get(client.id);
    if (!clientInfo) {
      client.emit('error', { message: 'Client not properly initialized' });
      return;
    }

    try {
      const success = await this.aiAgentService.cancelJob(data.jobId);

      if (success) {
        client.emit('job_cancelled', {
          jobId: data.jobId,
          timestamp: new Date(),
        });
      } else {
        client.emit('error', { message: 'Job not found or cannot be cancelled' });
      }
    } catch (error) {
      this.logger.error('Error cancelling job', error);
      client.emit('error', { message: 'Error cancelling job' });
    }
  }

  @SubscribeMessage('typing_start')
  async handleTypingStart(@MessageBody() data: any, @ConnectedSocket() client: Socket) {
    const clientInfo = this.clients.get(client.id);
    if (!clientInfo) return;

    // Show typing indicator
    client.emit('agent_typing', {
      typing: true,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('typing_stop')
  async handleTypingStop(@MessageBody() data: any, @ConnectedSocket() client: Socket) {
    const clientInfo = this.clients.get(client.id);
    if (!clientInfo) return;

    // Hide typing indicator
    client.emit('agent_typing', {
      typing: false,
      timestamp: new Date(),
    });
  }

  private async processUserMessage(
    client: Socket,
    clientInfo: ClientInfo,
    data: { content: string; metadata?: any }
  ) {
    // Parse message intent
    const intent = this.parseMessageIntent(data.content);

    switch (intent.type) {
      case 'generate_image':
        await this.handleImageGeneration(
          {
            prompt: intent.prompt,
            metadata: {
              conversationId: clientInfo.conversationId,
              ...data.metadata,
            },
          },
          client
        );
        break;

      case 'enhance_prompt':
        await this.handlePromptEnhancement({ prompt: intent.prompt }, client);
        break;

      case 'get_help':
        client.emit('agent_message', {
          type: 'help',
          content: `🎨 **ImagineCreator AI Assistant Help**

I can help you with:
• **Generate Images**: "Generate a sunset over mountains" or "Create a cyberpunk city"
• **Enhance Prompts**: "Enhance this prompt: cute dog in park"
• **Get Information**: "What can you do?" or "Help me"

**Available Models:**
• DALL-E 3 (latest, best quality)
• DALL-E 2 (good for variations)

**Supported Sizes:**
• Square: 1024x1024
• Portrait: 1024x1792  
• Landscape: 1792x1024

Just describe what you want to create! 🚀`,
          timestamp: new Date(),
          data: { type: 'help' },
        });
        break;

      default:
        client.emit('agent_message', {
          type: 'clarification',
          content:
            "I'm not sure what you'd like me to do. Would you like to:\n• Generate a new image\n• Enhance a prompt\n• Get help\n\nJust let me know what you have in mind!",
          timestamp: new Date(),
          data: { originalMessage: data.content },
        });
    }
  }

  private parseMessageIntent(content: string): { type: string; prompt?: string } {
    const lowerContent = content.toLowerCase();

    if (
      lowerContent.includes('generate') ||
      lowerContent.includes('create') ||
      lowerContent.includes('make')
    ) {
      return { type: 'generate_image', prompt: content };
    }

    if (
      lowerContent.includes('enhance') ||
      lowerContent.includes('improve') ||
      lowerContent.includes('better')
    ) {
      return { type: 'enhance_prompt', prompt: content };
    }

    if (
      lowerContent.includes('help') ||
      lowerContent.includes('what can') ||
      lowerContent.includes('how')
    ) {
      return { type: 'get_help' };
    }

    return { type: 'unknown', prompt: content };
  }

  private async enhancePrompt(prompt: string, style?: string, mood?: string): Promise<string> {
    // Simple enhancement logic - in production, use a more sophisticated model
    const enhancements = [
      'highly detailed',
      'professional photography',
      'beautiful lighting',
      'ultra-realistic',
      '8k resolution',
      'award-winning',
      'cinematic',
      'masterpiece',
    ];

    let enhanced = prompt;

    if (style) {
      enhanced += `, ${style} style`;
    }

    if (mood) {
      enhanced += `, ${mood} mood`;
    }

    const randomEnhancement = enhancements[Math.floor(Math.random() * enhancements.length)];
    enhanced += `, ${randomEnhancement}`;

    return enhanced;
  }

  /**
   * Broadcast message to all connections of a user
   */
  async broadcastToUser(userId: string, event: string, data: any) {
    this.server.to(`user_${userId}`).emit(event, data);
  }

  /**
   * Get connected clients count
   */
  getConnectedClientsCount(): number {
    return this.clients.size;
  }

  /**
   * Get connected users
   */
  getConnectedUsers(): string[] {
    return Array.from(new Set(Array.from(this.clients.values()).map(client => client.userId)));
  }
}
