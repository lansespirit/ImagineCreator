import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ namespace: '/jobs', cors: { origin: '*' } })
export class JobsGateway {
  @WebSocketServer()
  server!: Server;

  @SubscribeMessage('subscribe')
  handleSubscribe(@ConnectedSocket() client: Socket, @MessageBody() data: { jobId?: string; userId?: string }) {
    if (data?.jobId) client.join(`job:${data.jobId}`);
    if (data?.userId) client.join(`user:${data.userId}`);
    return { ok: true };
  }
}

