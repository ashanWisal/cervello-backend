import { GenerateInvoiceDto } from '@app/modules/quote-manager/dtos/generate-invoice.dto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from '../entities/shipment-invoice.entity';
import { ShipmentService } from './shipment.service';

@Injectable()
export class ShipmentInvoiceService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
    private readonly shipmentService: ShipmentService,
  ) {}
  async generateInvoice(id: number, dto: GenerateInvoiceDto): Promise<Invoice> {
    const shipment = await this.shipmentService.updateAccessorialCharges(
      id,
      dto,
    );

    const invoice = this.invoiceRepository.create({
      shipment_order: { id },
      total_amount: shipment.total_amount,
      invoice_date: new Date(),
    });

    return await this.invoiceRepository.save(invoice);
  }
}
