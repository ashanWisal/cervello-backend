import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../auth/gaurds/auth.gaurd';
import { GetUser } from '@app/shared/decorators/get-user.decorator';
import { User } from '@modules/user/entities/user.entity';
import { DocumentUploadService } from '../services/document-upload.service';

@Controller('chat/documents')
@UseGuards(JwtAuthGuard)
export class DocumentUploadController {
  constructor(private readonly documentUploadService: DocumentUploadService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(
    @GetUser() user: User,
    @UploadedFile() file: Express.Multer.File,
    @Body('documentType') documentType: string,
    @Body('roomId', ParseIntPipe) roomId: number,
  ) {
    return await this.documentUploadService.uploadAndSendDocument(
      file,
      documentType,
      roomId,
      user.id,
    );
  }
}
