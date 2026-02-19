import { Controller, Get, Post, Body } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';

@Controller('products')
export class ProductsController {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  @Get()
  async findAll() {
    return this.productRepository.find({ where: { isActive: true } });
  }

  @Get('init')
  async init() {
    const products = [
      { name: 'Orange', color: '#FF6600' },
      { name: 'Maroc Telecom', color: '#0066CC' },
    ];

    for (const prod of products) {
      const exists = await this.productRepository.findOne({ where: { name: prod.name } });
      if (!exists) {
        await this.productRepository.save(prod);
      }
    }

    return { message: 'Produits initialisés', products: await this.productRepository.find() };
  }
}
