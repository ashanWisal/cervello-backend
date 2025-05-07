import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

export class Utils {
  private static configService: ConfigService;

  static initialize(configService: ConfigService) {
    this.configService = configService;
  }

  static async hashPassword(password: string): Promise<string> {
    if (!this.configService) {
      throw new Error(
        'Utils class is not initialized. Call Utils.initialize() first.',
      );
    }
    const saltRounds = this.configService.get<number>('BCRYPT_SALT_ROUNDS');
    return bcrypt.hash(password, saltRounds);
  }

  static async comparePassword(
    password: string,
    hash: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}
