import { OtpTypeEnum } from '@app/shared/enums/otp-type.enum';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class ValidateOtpDto {
  @ApiProperty({
    description: 'The OTP code sent to the user.',
    example: '123456',
  })
  @IsString()
  code: string;

  @ApiProperty({
    description: 'The type of OTP. Possible values are defined in OtpTypeEnum.',
    example: 'email',
  })
  @IsEnum(OtpTypeEnum)
  type: OtpTypeEnum;

  @ApiProperty({
    description: 'The email address associated with the OTP.',
    example: 'user@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description:
      'The ID of the user associated with the OTP. This field is optional.',
    example: 123,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  userId?: number;
}
