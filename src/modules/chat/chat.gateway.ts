import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { WsAuthGuard } from './gaurds/ws.gaurds';

@WebSocketGateway({
  cors: true,
  namespace: '/chat_space',
  path: '/socket.io',
  transports: ['websocket'],
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  constructor(
    private readonly chatService: ChatService,
    private jwtService: JwtService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = this.extractTokenFromClient(client);
      if (!token) {
        client.emit('error', { message: 'Authentication required' });
        client.disconnect();
        return;
      }
      const payload = await this.jwtService.verifyAsync(
        token.replace('Bearer ', ''),
        {
          secret: process.env.JWT_SECRET,
        },
      );
      client.data.user = payload;
      client.data.userId = payload.id;
      client.join(`${client.data.userId}`);
      console.log(
        `User connected: ${client.data.userId} (${client.data.user.full_name || 'Unknown User'})`,
      );
    } catch (error) {
      console.error('Connection authentication failed:', error.message);
      client.emit('error', { message: 'Authentication failed' });
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: number },
  ) {
    const userId = client.data.user.id;

    const isParticipant = await this.chatService.isRoomParticipant(
      data.roomId,
      userId,
    );

    if (!isParticipant) {
      client.emit('error', { message: 'Access denied to room' });
      return;
    }
    client.join(`room_${data.roomId}`);
    client.emit('joined_room', {
      roomId: data.roomId,
      message: 'Successfully joined room',
      userId: userId,
    });
    // Notify OTHER users in the room (not the one who just joined)
    client.to(`room_${data.roomId}`).emit('user_joined_room', {
      userId: userId,
      username: client.data.user.full_name || 'Unknown User',
      roomId: data.roomId,
    });
    await this.server.in(`room_${data.roomId}`).fetchSockets();
  }

  // Send message - this is the standard pattern
  @UseGuards(WsAuthGuard)
  @SubscribeMessage('send_message')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: number; message: string },
  ) {
    const userId = client.data.user.id;

    try {
      const savedMessage = await this.chatService.sendMessage(
        data.roomId,
        userId,
        data.message,
      );
      // 1. Confirm to sender that message was sent
      client.emit('message_sent', {
        messageId: savedMessage.message,
        status: 'sent',
      });
      // 2. Broadcast to all users in room (including sender for multi-device sync)
      client.to(`room_${data.roomId}`).emit('new_message', savedMessage);

      // 3. Send push notifications to offline users (optional)
      // await this.chatService.sendPushNotifications(data.roomId, savedMessage, userId);

      // return { success: true, messageId: savedMessage.id };
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  // Handle typing indicators
  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: number; userId: number; isTyping: boolean },
  ) {
    client.to(`room_${data.roomId}`).emit('user_typing', {
      userId: data.userId,
      isTyping: data.isTyping,
    });
  }

  @SubscribeMessage('mark_read')
  async handleMarkRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: number },
  ) {
    try {
      const userId = client.data.user.id;
      await this.chatService.markMessageRead(data.roomId, userId);
      // Confirm to sender
      client.emit('message_marked_read', {
        roomId: data.roomId,
      });

      // Notify message sender about read receipt (optional)
      const messages = await this.chatService.getMessages(data.roomId);
      if (messages && messages[0].sender !== userId) {
        this.server.to(`user_${messages[0].sender}`).emit('message_read_by', {
          roomId: data.roomId,
          readBy: userId,
          readAt: new Date(),
        });
      }
    } catch (error) {
      client.emit('mark_read_error', {
        roomId: data.roomId,
        message: error.message,
      });
    }
  }

  @UseGuards(WsAuthGuard)
  @SubscribeMessage('get_messages')
  async handleGetMessages(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: number; page?: number; limit?: number },
  ) {
    try {
      const canAccess = await this.chatService.isRoomParticipant(
        data.roomId,
        client.data.userId,
      );
      if (!canAccess) {
        client.emit('error', { message: 'Access denied to this room' });
        return;
      }
      const messages = await this.chatService.getMessagesPaginated(
        data.roomId,
        data.page || 1,
        data.limit || 50,
      );
      client.emit('messages_history', {
        roomId: data.roomId,
        messages,
        page: data.page || 1,
      });
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  // New: Get online users in a room
  @SubscribeMessage('get_online_users')
  async handleGetOnlineUsers(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: number },
  ) {
    const roomSockets = await this.server
      .in(`room_${data.roomId}`)
      .fetchSockets();
    const onlineUsers = roomSockets
      .map((socket) => ({
        userId: socket.data.userId,
        username: socket.data.user.full_name,
      }))
      .filter((user) => user.userId !== client.data.userId); // Exclude self
    client.emit('online_users', {
      roomId: data.roomId,
      users: onlineUsers,
    });
  }

  private extractTokenFromClient(client: Socket): string | null {
    return (
      (client.handshake.query?.token as string) ||
      (client.handshake.auth?.token as string) ||
      (client.handshake.headers?.authorization as string) ||
      (client.handshake.headers?.['x-auth-token'] as string) ||
      null
    );
  }
}
