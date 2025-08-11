// src/user/dto/create-user.dto.ts

import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

export class SendMessageDto {
  @ApiProperty({
    description: 'Room Id where are messages are being broadcasted',
    example: 1,
  })
  @IsNumber()
  roomId: number;

  @ApiProperty({
    description: 'User Id who is sending messages',
    example: 101,
  })
  @IsNumber()
  userId: number;

  @ApiProperty({
    description: 'Message which user wants to send',
    example: 'hell0',
  })
  @IsString()
  message: string;
}
