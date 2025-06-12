import { Body, Controller, Post } from '@nestjs/common';
import { CreateQuoteManagerDto } from './dtos/create-quote-manager.dto';
import { QuoteManagerService } from './quote-manager.service';
import { Admin, HR } from '@app/shared/decorators/user-access.decorators';
import { ApiTags } from '@nestjs/swagger';

ApiTags('quote-managers');
@Controller('quote-managers')
export class QuoteManagerController {
  constructor(private readonly quoteManagerService: QuoteManagerService) {}

  @Post()
  @Admin()
  @HR()
  create(@Body() dto: CreateQuoteManagerDto) {
    return this.quoteManagerService.create(dto);
  }
}
