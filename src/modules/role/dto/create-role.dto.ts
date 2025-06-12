import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsArray, ArrayNotEmpty } from 'class-validator';

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'The name of the role' })
  name: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'A brief description of the role' })
  description: string;

  @IsArray()
  @ArrayNotEmpty()
  @ApiProperty({
    description: 'List of permission IDs associated with the role',
  })
  permissions: number[]; // Assuming permissions are represented by their IDs
}
