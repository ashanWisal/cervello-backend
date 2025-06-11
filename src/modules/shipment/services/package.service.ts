import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Package } from '../entities/package.entity';
import { CreatePackageDto } from '../dtos/create-package.dto';

@Injectable()
export class PackageService {
  constructor(
    @InjectRepository(Package)
    private readonly packageRepository: Repository<Package>,
  ) {}

  async createPackage(
    packages: CreatePackageDto[],
    shipment_id: number,
  ): Promise<Package[]> {
    const packageEntities = packages.map((pkg) =>
      this.packageRepository.create({
        ...pkg,
        shipment: { id: shipment_id },
      }),
    );

    return await this.packageRepository.save(packageEntities);
  }
}
