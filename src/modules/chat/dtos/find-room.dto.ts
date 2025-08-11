import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';

export class FindChatRoomsDto {
  @ApiProperty({
    description: 'Room Id where are messages are being broadcasted',
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  shipmentId?: number;

  @ApiProperty({
    description: 'User Id who is sending messages',
    example: 101,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  userId?: number;

  @ApiProperty({
    description: 'Creator Id of the room',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  creatorId?: number;
}
