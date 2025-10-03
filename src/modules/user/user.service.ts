import { hashPassword } from '@modules/auth/helpers/password.helper';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    try {
      return await this.userRepository.createQueryBuilder('user').getMany();
    } catch (error) {
      throw new Error('Failed to fetch users' + error.message);
    }
  }

  async findByEmail(email: string): Promise<User> {
    try {
      const user = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('user.region', 'region')
        .where('user.email = :email', { email })
        .select(['user', 'role.name', 'region.name'])
        .getOne();
      return user;
    } catch (error) {
      throw new Error('Failed to fetch user by email' + error.message);
    }
  }

  async findOne(id: number): Promise<User> {
    try {
      const user = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('user.region', 'region')
        .where('user.id = :id', { id })
        .select(['user', 'role.name', 'region.name'])
        .getOne();
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    } catch (error) {
      throw new Error('Failed to fetch user by ID' + error.message);
    }
  }

  async create(userData: Partial<User>): Promise<User> {
    try {
      const user = this.userRepository.create(userData);
      return await this.userRepository.save(user);
    } catch (error) {
      throw new Error('Failed to create user' + error.message);
    }
  }

  async register(userData: Partial<User>): Promise<User> {
    try {
      if (!userData.password) {
        throw new Error('Password is required for registration');
      }
      const hashedPassword = await hashPassword(userData.password);
      const user = this.userRepository.create({
        ...userData,
        password: hashedPassword,
      });
      await this.userRepository.save(user);
      // Fetch the user with relations after creation
      return await this.userRepository.findOne({
        where: { id: user.id },
        relations: ['role', 'region'],
      });
      // return await this.userRepository.save(user);
    } catch (error) {
      throw new Error('Failed to register user' + error.message);
    }
  }

  async activateUser(email: string): Promise<User> {
    try {
      console.log('Activating user with ID:', email);
      const user = await this.findByEmail(email);
      if (!user) {
        throw new Error('User not found');
      }
      user.is_verified = true;
      const res = await this.userRepository.save(user);
      console.log('Activating user res ID:', res);
      return res;
    } catch (error) {
      throw new Error('Failed to activate user' + error.message);
    }
  }

  async deactivateUser(id: number, terminate_reason: string): Promise<User> {
    try {
      const user = await this.findOne(id);
      if (!user) {
        throw new Error(`User not found at ID: ${id}`);
      }

      user.is_active = false;
      user.terminate_reason = terminate_reason;
      user.terminated_at = new Date()
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ');
      const res = await this.userRepository.save(user);
      return res;
    } catch (error) {
      throw new Error('Failed to deactivate user' + error.message);
    }
  }

  async update(id: number, userData: Partial<User>): Promise<User> {
    try {
      await this.userRepository.update(id, userData);
      return await this.findOne(id);
    } catch (error) {
      throw new Error('Failed to update user' + error.message);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const user = await this.findOne(id);
      if (!user) {
        throw new Error('User not found');
      }
      await this.userRepository.delete(id);
    } catch (error) {
      throw new Error('Failed to delete user' + error.message);
    }
  }

  // Authorized and unauthorized password update methods
  async updatePassword(
    id: number,
    oldPassword: string,
    newPassword: string,
    confirmPassword: string,
  ): Promise<void> {
    try {
      const user = await this.findOne(id);
      if (!user) {
        throw new Error('User not found');
      }

      if (newPassword !== confirmPassword) {
        throw new Error('New password and confirm password do not match');
      }

      const isOldPasswordValid = await bcrypt.compare(
        oldPassword,
        user.password,
      );
      if (!isOldPasswordValid) {
        throw new Error('Old password is incorrect');
      }

      const hashedPassword = await hashPassword(newPassword);
      user.password = hashedPassword;
      await this.userRepository.save(user);
    } catch (error) {
      throw new Error('Failed to update password' + error.message);
    }
  }

  async adminUpdatePassword(id: number, newPassword: string): Promise<void> {
    try {
      const user = await this.findOne(id);
      if (!user) {
        throw new Error('User not found');
      }

      const hashedPassword = await hashPassword(newPassword);
      user.password = hashedPassword;
      await this.userRepository.save(user);
    } catch (error) {
      throw new Error('Failed to update password by admin' + error.message);
    }
  }

  async resetPassword(
    email: string,
    newPassword: string,
    confirmPassword: string,
  ): Promise<void> {
    try {
      const user = await this.findByEmail(email);
      if (!user) {
        throw new Error('User not found');
      }

      if (newPassword !== confirmPassword) {
        throw new Error('New password and confirm password do not match');
      }

      const hashedPassword = await hashPassword(newPassword);
      user.password = hashedPassword;
      await this.userRepository.save(user);
    } catch (error) {
      throw new Error('Failed to reset password' + error.message);
    }
  }

  async userEntityDetails(extraRelationKey, user: User) {
    console.log('Fetching user details with extra relation:', extraRelationKey);
    const userWithRelation = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.region', 'region')
      .leftJoinAndSelect(extraRelationKey, 'related')
      .where('user.id = :id', { id: user.id })
      .getOne();

    return userWithRelation;
  }
}
