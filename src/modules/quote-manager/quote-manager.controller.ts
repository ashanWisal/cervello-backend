import { Admin, HR } from '@app/shared/decorators/user-access.decorators';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateQuoteManagerDto } from './dtos/create-quote-manager.dto';
import { UpdateQuoteManagerDto } from './dtos/update-quote-manager.dto';
import { QuoteManager } from './entities/quote-manager.entity';
import { QuoteManagerService } from './quote-manager.service';

ApiTags('quote-managers');
@Controller('quote-managers')
export class QuoteManagerController {
  constructor(private readonly quoteManagerService: QuoteManagerService) {}

  @Post()
  @Admin()
  @HR()
  async create(@Body() dto: CreateQuoteManagerDto): Promise<QuoteManager> {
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
