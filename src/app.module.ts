import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Make environment variables available globally
      envFilePath: '.env', // Load the .env file
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
