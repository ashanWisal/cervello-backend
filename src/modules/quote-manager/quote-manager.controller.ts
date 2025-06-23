import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  AdminOnly,
  HROnly,
  QuoteManagerOnly,
} from '@shared/decorators/user-access.decorators';
import { CreateQuoteManagerDto } from './dtos/create-quote-manager.dto';
import { UpdateQuoteManagerDto } from './dtos/update-quote-manager.dto';
import { QuoteManager } from './entities/quote-manager.entity';
import { QuoteManagerService } from './quote-manager.service';
import { QuoteAmountDto } from './dtos/quote-amount.dto';
import { Shipment } from '../shipment/entities/shipment.entity';

ApiTags('quote-managers');
@Controller('quote-managers')
export class QuoteManagerController {
  constructor(private readonly quoteManagerService: QuoteManagerService) {}

  @Post()
  @AdminOnly()
  @HROnly()
  async create(@Body() dto: CreateQuoteManagerDto): Promise<QuoteManager> {
    return await this.quoteManagerService.create(dto);
  }

  @QuoteManagerOnly()
  @Patch('send-quotation:id')
  async sendQuotation(
    @Param('id') id: number,
    @Body() { quote_amount }: QuoteAmountDto,
  ): Promise<Shipment> {
    return this.quoteManagerService.createQuotation(id, quote_amount);
  }

  @Get()
  async findAll(): Promise<QuoteManager[]> {
    return await this.quoteManagerService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<QuoteManager> {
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
  remove(@Param('id') id: string): Promise<void> {
    return this.quoteManagerService.remove(+id);
  }
}
