import { PartialType } from '@nestjs/swagger';
import { CreateQuoteManagerDto } from './create-quote-manager.dto';

export class UpdateQuoteManagerDto extends PartialType(CreateQuoteManagerDto) {}
