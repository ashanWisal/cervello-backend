import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { CreateQuoteManagerDto } from './dtos/create-quote-manager.dto';
import { QuoteManagerService } from './quote-manager.service';
import { Admin, HR } from '@app/shared/decorators/user-access.decorators';
import { ApiTags } from '@nestjs/swagger';
import { UpdateQuoteManagerDto } from './dtos/update-quote-manager.dto';
import { QuoteManager } from './entities/quote-manager.entity';

ApiTags('quote-managers');
@Controller('quote-managers')
export class QuoteManagerController {
  constructor(private readonly quoteManagerService: QuoteManagerService) {}

  @Post()
  @Admin()
  @HR()
  async create(@Body() dto: CreateQuoteManagerDto) {
    return await this.quoteManagerService.create(dto);
  }

  @Get()
  async findAll() {
    return await this.quoteManagerService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.quoteManagerService.findOne(+id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateQuoteManagerDTo: UpdateQuoteManagerDto,
  ): Promise<QuoteManager> {
    return this.quoteManagerService.update(+id, updateQuoteManagerDTo);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.quoteManagerService.remove(+id);
  }
}
