import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePackageDto } from '../dtos/create-package.dto';
import { Package } from '../entities/package.entity';

@Injectable()
export class PackageService {
  constructor(
    @InjectRepository(Package)
    private readonly packageRepository: Repository<Package>,
  ) {}

  async createBulk(
    shipment_id: number,
    packages: CreatePackageDto[],
  ): Promise<Package[]> {
    const entities = packages?.map((pkg) =>
      this.packageRepository.create({
        ...pkg,
        shipment: { id: shipment_id },
      }),
    );

    return await this.packageRepository.save(entities);
  }
}
