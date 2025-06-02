// src/category/dto/update-category.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateTypeDto } from '../../shipment/dtos/create-type.dto';

export class UpdateTypeDto extends PartialType(CreateTypeDto) {}
