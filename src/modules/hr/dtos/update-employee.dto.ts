import { PartialType } from '@nestjs/swagger';
import { CreateQEmployeeDto } from './create-employee.dto';

export class UpdateEmployeeDto extends PartialType(CreateQEmployeeDto) {}
