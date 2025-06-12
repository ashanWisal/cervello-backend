import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QuoteManager } from './entities/quote-manager.entity';
import { Repository } from 'typeorm';
import { CreateQuoteManagerDto } from './dtos/create-quote-manager.dto';
import { UserService } from '../user/user.service';

@Injectable()
export class QuoteManagerService {
  constructor(
    @InjectRepository(QuoteManager)
    private readonly quoteManagerRepository: Repository<QuoteManager>,
    private readonly userService: UserService,
  ) {}
  async create(createQuoteManagerDto: CreateQuoteManagerDto) {
    let createdUser;

    if (createQuoteManagerDto.user) {
      createdUser = await this.userService.create(createQuoteManagerDto.user);
    } else {
      throw new BadRequestException(
        'User data is required to create QuoteManager',
      );
    }

    const quoteManager = this.quoteManagerRepository.create({
      ...createQuoteManagerDto,
      user: createdUser,
    });

    return await this.quoteManagerRepository.save(quoteManager);
  }
}
