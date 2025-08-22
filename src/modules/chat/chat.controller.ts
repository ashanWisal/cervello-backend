import { GetUser } from '@app/shared/decorators/get-user.decorator';
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { User } from '../user/entities/user.entity';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('rooms')
  async getUserRooms(@GetUser() user: User) {
    return this.chatService.getUserRooms(user.id);
  }

  // For Initiating Msg, When user will click on Start Chats!
  @Post('rooms/initiate')
  async createDirectRoom(
    @GetUser() user: User,
    @Body() body: { other_user_id: number; shipment_id: number },
  ) {
    return await this.chatService.findOrCreateDirectRoom(
      user.id,
      body.other_user_id,
      body.shipment_id,
    );
  }

  @Get('room/shipment/:shipmentId')
  async getRoomByShipmentId(@Param('shipmentId') shipmentId: number) {
    return await this.chatService.findRoomByShipment({
      shipmentId: Number(shipmentId),
    });
  }

  // Paginated messages API for infinite scroll
  @Get('/rooms/:roomId/messages')
  async getRoomMessages(
    @Param('roomId') roomId: number,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
  ) {
    return this.chatService.getMessagesPaginated(roomId, page, limit);
  }

  @Get('/rooms/:roomId/participants')
  async getRoomParticipants(@Param('roomId') roomId: number) {
    return this.chatService.getRoomParticipants(roomId);
  }

  @Get('rooms/:roomId/can-send-quotation')
  async canSendQuotation(
    @Param('roomId', ParseIntPipe) roomId: number,
    @Req() request: any,
  ) {
    const userId = request.user.id;
    return await this.chatService.canSendQuotation(roomId, userId);
  }

  // @Post(':roomId/message')
  // async sendMessage(@Param('roomId') roomId: number, @Body() body: SendMessageDto, @Req() req) {
  //   return this.chatService.sendMessage(roomId, req.user, body.message);
  // }
  // @Get('rooms/:roomId/messages')
  // async getRoomMessages(
  //   @Param('roomId') roomId: number,
  //   @Req() req
  // ) {
  //   const canAccess = await this.chatService.isRoomParticipant(roomId, req.user.id);
  //   if (!canAccess) throw new ForbiddenException();
  //   return this.chatService.getMessages(roomId);
  // }
}
