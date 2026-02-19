import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userRepository.find({
      select: [
        'id',
        'email',
        'firstName',
        'lastName',
        'phone',
        'role',
        'isActive',
        'productName',
        'managerId',
        'createdAt',
      ],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      select: [
        'id',
        'email',
        'firstName',
        'lastName',
        'phone',
        'role',
        'isActive',
        'productName',
        'managerId',
        'createdAt',
      ],
    });
    if (!user) throw new NotFoundException('Utilisateur non trouve');
    return user;
  }

  async create(data: any): Promise<User> {
    console.log('DEBUG - Données reçues:', data);
    console.log('DEBUG - productName:', data.productName);
    console.log('DEBUG - role:', data.role);

    const existing = await this.userRepository.findOne({
      where: { email: data.email },
    });
    if (existing) throw new ConflictException('Email deja utilise');

    // Vérifier que le commercial a un produit (productName)
    if (data.role === 'commercial' && !data.productName) {
      throw new ConflictException(
        'Un commercial doit avoir un produit assigne',
      );
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = this.userRepository.create({
      ...data,
      passwordHash: hashedPassword,
      isActive: true,
    });

    const saved = await this.userRepository.save(user);
    // TypeORM save peut retourner User | User[], on s'assure de retourner un seul User
    return Array.isArray(saved) ? saved[0] : saved;
  }

  async update(id: number, data: any): Promise<User> {
    const user = await this.findOne(id);

    // Vérifier que le commercial a un produit
    if (data.role === 'commercial' && !data.productName && !user.productName) {
      throw new ConflictException(
        'Un commercial doit avoir un produit assigne',
      );
    }

    // Si on passe de non-commercial à commercial, vérifier le produit
    if (
      data.role === 'commercial' &&
      user.role !== 'commercial' &&
      !data.productName
    ) {
      throw new ConflictException(
        'Un commercial doit avoir un produit assigne',
      );
    }

    Object.assign(user, data);
    return this.userRepository.save(user);
  }

  async updatePassword(id: number, newPassword: string): Promise<void> {
    const user = await this.findOne(id);
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await this.userRepository.save(user);
  }

  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);
    user.isActive = false;
    await this.userRepository.save(user);
  }
}