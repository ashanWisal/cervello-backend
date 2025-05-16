import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

// Create a reusable configService instance
const configService = new ConfigService();

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = configService.get<number>('BCRYPT_SALT_ROUNDS') || 10;
  return await bcrypt.hash(password, saltRounds);
}

export async function comparePassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}
