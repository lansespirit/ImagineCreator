import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { MetricsWebSocketGateway } from '../../gateways/metrics-websocket.gateway';
import { MetricType } from '@imagine-creator/shared';
import { Socket } from 'socket.io';

describe('MetricsWebSocketGateway', () => {
  let gateway: MetricsWebSocketGateway;
  let jwtService: jest.Mocked<JwtService>;

  const mockSocket = {
    id: 'socket-123',
    handshake: {
      auth: {},
      headers: {},
    },
    join: jest.fn(),
    disconnect: jest.fn(),
    emit: jest.fn(),
  } as unknown as Socket;

  beforeEach(async () => {
    const mockJwtService = {
      verifyAsync: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MetricsWebSocketGateway,
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    gateway = module.get<MetricsWebSocketGateway>(MetricsWebSocketGateway);
    jwtService = module.get(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  describe('handleConnection', () => {
    it('should authenticate and connect user successfully', async () => {
      const token = 'valid-jwt-token';
      const payload = { sub: 'user-123', email: 'test@example.com' };

      mockSocket.handshake.auth.token = token;
      jwtService.verifyAsync.mockResolvedValue(payload);

      await gateway.handleConnection(mockSocket);

      expect(jwtService.verifyAsync).toHaveBeenCalledWith(token);
      expect(mockSocket.join).toHaveBeenCalledWith('user:user-123');
      expect(mockSocket.emit).toHaveBeenCalledWith('connected', {
        message: 'Successfully connected to metrics updates',
        userId: 'user-123',
        timestamp: expect.any(String),
      });
    });

    it('should handle authentication via authorization header', async () => {
      const token = 'valid-jwt-token';
      const payload = { sub: 'user-123', email: 'test@example.com' };

      mockSocket.handshake.headers.authorization = `Bearer ${token}`;
      jwtService.verifyAsync.mockResolvedValue(payload);

      await gateway.handleConnection(mockSocket);

      expect(jwtService.verifyAsync).toHaveBeenCalledWith(token);
      expect(mockSocket.join).toHaveBeenCalledWith('user:user-123');
    });

    it('should disconnect client without token', async () => {
      // No token provided
      mockSocket.handshake.auth = {};
      mockSocket.handshake.headers = {};

      await gateway.handleConnection(mockSocket);

      expect(mockSocket.disconnect).toHaveBeenCalled();
      expect(jwtService.verifyAsync).not.toHaveBeenCalled();
    });

    it('should disconnect client with invalid token', async () => {
      const invalidToken = 'invalid-jwt-token';
      mockSocket.handshake.auth.token = invalidToken;
      jwtService.verifyAsync.mockRejectedValue(new Error('Invalid token'));

      await gateway.handleConnection(mockSocket);

      expect(jwtService.verifyAsync).toHaveBeenCalledWith(invalidToken);
      expect(mockSocket.disconnect).toHaveBeenCalled();
    });

    it('should disconnect client with token missing userId', async () => {
      const token = 'valid-jwt-token-without-user-id';
      const payload = { email: 'test@example.com' }; // Missing sub field

      mockSocket.handshake.auth.token = token;
      jwtService.verifyAsync.mockResolvedValue(payload);

      await gateway.handleConnection(mockSocket);

      expect(mockSocket.disconnect).toHaveBeenCalled();
    });
  });

  describe('handleDisconnect', () => {
    it('should handle client disconnection', () => {
      // First connect the client
      const userId = 'user-123';
      gateway['connectedClients'].set(mockSocket.id, {
        userId,
        subscribedTypes: [],
        subscribedCategories: [],
      });

      gateway.handleDisconnect(mockSocket);

      expect(gateway['connectedClients'].has(mockSocket.id)).toBe(false);
    });

    it('should handle disconnection of unknown client', () => {
      // Client not in connected clients map
      expect(() => gateway.handleDisconnect(mockSocket)).not.toThrow();
    });
  });

  describe('handleSubscribeMetrics', () => {
    beforeEach(() => {
      // Set up authenticated client
      gateway['connectedClients'].set(mockSocket.id, {
        userId: 'user-123',
        subscribedTypes: [],
        subscribedCategories: [],
      });
    });

    it('should update client subscription preferences', () => {
      const payload = {
        types: [MetricType.USAGE, MetricType.PERFORMANCE],
        categories: ['image_generation', 'api_response'],
      };

      gateway.handleSubscribeMetrics(mockSocket, payload);

      const subscription = gateway['connectedClients'].get(mockSocket.id);
      expect(subscription?.subscribedTypes).toEqual([MetricType.USAGE, MetricType.PERFORMANCE]);
      expect(subscription?.subscribedCategories).toEqual(['image_generation', 'api_response']);

      expect(mockSocket.emit).toHaveBeenCalledWith('subscription_updated', {
        types: [MetricType.USAGE, MetricType.PERFORMANCE],
        categories: ['image_generation', 'api_response'],
        timestamp: expect.any(String),
      });
    });

    it('should handle subscription without types and categories', () => {
      const payload = {};

      gateway.handleSubscribeMetrics(mockSocket, payload);

      const subscription = gateway['connectedClients'].get(mockSocket.id);
      expect(subscription?.subscribedTypes).toEqual([]);
      expect(subscription?.subscribedCategories).toEqual([]);
    });

    it('should emit error for unauthenticated client', () => {
      // Remove client from connected clients
      gateway['connectedClients'].delete(mockSocket.id);

      const payload = {
        types: [MetricType.USAGE],
      };

      gateway.handleSubscribeMetrics(mockSocket, payload);

      expect(mockSocket.emit).toHaveBeenCalledWith('error', {
        message: 'Client not authenticated',
      });
    });
  });

  describe('handleUnsubscribeMetrics', () => {
    beforeEach(() => {
      // Set up authenticated client with subscriptions
      gateway['connectedClients'].set(mockSocket.id, {
        userId: 'user-123',
        subscribedTypes: [MetricType.USAGE],
        subscribedCategories: ['image_generation'],
      });
    });

    it('should clear all subscriptions', () => {
      gateway.handleUnsubscribeMetrics(mockSocket);

      const subscription = gateway['connectedClients'].get(mockSocket.id);
      expect(subscription?.subscribedTypes).toEqual([]);
      expect(subscription?.subscribedCategories).toEqual([]);

      expect(mockSocket.emit).toHaveBeenCalledWith('subscription_updated', {
        types: [],
        categories: [],
        timestamp: expect.any(String),
      });
    });

    it('should emit error for unauthenticated client', () => {
      gateway['connectedClients'].delete(mockSocket.id);

      gateway.handleUnsubscribeMetrics(mockSocket);

      expect(mockSocket.emit).toHaveBeenCalledWith('error', {
        message: 'Client not authenticated',
      });
    });
  });

  describe('handleGetLiveStats', () => {
    beforeEach(() => {
      gateway['connectedClients'].set(mockSocket.id, {
        userId: 'user-123',
        subscribedTypes: [],
        subscribedCategories: [],
      });
    });

    it('should return live stats for authenticated user', async () => {
      await gateway.handleGetLiveStats(mockSocket);

      expect(mockSocket.emit).toHaveBeenCalledWith('live_stats', {
        userId: 'user-123',
        stats: expect.any(Object),
        timestamp: expect.any(String),
      });
    });

    it('should emit error for unauthenticated client', async () => {
      gateway['connectedClients'].delete(mockSocket.id);

      await gateway.handleGetLiveStats(mockSocket);

      expect(mockSocket.emit).toHaveBeenCalledWith('error', {
        message: 'Client not authenticated',
      });
    });
  });

  describe('handleMetricRecorded', () => {
    let mockServer: any;

    beforeEach(() => {
      mockServer = {
        to: jest.fn().mockReturnThis(),
        emit: jest.fn(),
      };
      gateway.server = mockServer;
    });

    it('should broadcast user metric update to user room', () => {
      const metricUpdate = {
        userId: 'user-123',
        type: MetricType.USAGE,
        metric: {
          id: 'metric-123',
          userId: 'user-123',
          type: MetricType.USAGE,
          category: 'image_generation',
          action: 'generate_image',
          value: 1,
          metadata: {},
          timestamp: new Date(),
        },
      };

      gateway.handleMetricRecorded(metricUpdate);

      expect(mockServer.to).toHaveBeenCalledWith('user:user-123');
      expect(mockServer.emit).toHaveBeenCalledWith('metric_update', {
        type: MetricType.USAGE,
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
        timestamp: expect.any(Date),
      });
    });

    it('should broadcast system metric to all clients', () => {
      const systemMetricUpdate = {
        userId: null,
        type: MetricType.SYSTEM,
        metric: {
          id: 'metric-456',
          userId: null,
          type: MetricType.SYSTEM,
          category: 'system_performance',
          action: 'cpu_usage',
          value: 75.5,
          metadata: {},
          timestamp: new Date(),
        },
      };

      gateway.handleMetricRecorded(systemMetricUpdate);

      expect(mockServer.emit).toHaveBeenCalledWith('system_metric_update', {
        type: MetricType.SYSTEM,
        category: 'system_performance',
        action: 'cpu_usage',
        value: 75.5,
        timestamp: expect.any(Date),
      });
    });

    it('should not broadcast non-system metrics without userId', () => {
      const invalidUpdate = {
        userId: null,
        type: MetricType.USAGE, // Not a system metric
        metric: {
          id: 'metric-789',
          userId: null,
          type: MetricType.USAGE,
          category: 'image_generation',
          action: 'generate_image',
          value: 1,
          metadata: {},
          timestamp: new Date(),
        },
      };

      gateway.handleMetricRecorded(invalidUpdate);

      expect(mockServer.to).not.toHaveBeenCalled();
      // Should only emit system_metric_update for SYSTEM type
      expect(mockServer.emit).not.toHaveBeenCalledWith('metric_update', expect.any(Object));
    });
  });

  describe('handlePing', () => {
    it('should respond with pong', () => {
      gateway.handlePing(mockSocket);

      expect(mockSocket.emit).toHaveBeenCalledWith('pong', {
        timestamp: expect.any(String),
        clientId: mockSocket.id,
      });
    });
  });

  describe('utility methods', () => {
    beforeEach(() => {
      gateway['connectedClients'].set('client-1', {
        userId: 'user-1',
        subscribedTypes: [],
        subscribedCategories: [],
      });
      gateway['connectedClients'].set('client-2', {
        userId: 'user-2',
        subscribedTypes: [],
        subscribedCategories: [],
      });
    });

    it('should return connected clients count', () => {
      const count = gateway.getConnectedClientsCount();
      expect(count).toBe(2);
    });

    it('should return connected users', () => {
      const users = gateway.getConnectedUsers();
      expect(users).toEqual(['user-1', 'user-2']);
    });

    it('should disconnect specific user', () => {
      const mockServerSockets = new Map();
      mockServerSockets.set('client-1', { disconnect: jest.fn() });
      mockServerSockets.set('client-2', { disconnect: jest.fn() });

      gateway.server = {
        sockets: {
          sockets: mockServerSockets,
        },
      } as any;

      gateway.disconnectUser('user-1');

      expect(mockServerSockets.get('client-1').disconnect).toHaveBeenCalledWith(true);
      expect(mockServerSockets.get('client-2').disconnect).not.toHaveBeenCalled();
    });
  });
});