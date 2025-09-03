import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, IsNumber, IsNotEmpty } from 'class-validator';

export class EmailRecipientDto {
  @ApiProperty({
    description: 'Recipient email address',
    example: 'user@example.com',
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email address is required' })
  email: string;

  @ApiProperty({
    description: 'Recipient full name',
    example: 'John Doe',
  })
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Full name is required' })
  name: string;

  @ApiProperty({
    description: 'User role in the system',
    example: 'customer',
  })
  @IsString({ message: 'Role must be a string' })
  @IsNotEmpty({ message: 'User role is required' })
  role: string;

  @ApiProperty({
    description: 'User ID',
    example: 123,
  })
  @IsNumber({}, { message: 'User ID must be a number' })
  userId: number;
}
