import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && await bcrypt.compare(pass, user.password)) {
      if (user.status !== 'approved') {
        throw new UnauthorizedException('User not approved');
      }
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id, role: user.role, branch_id: user.branch_id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async register(userDto: Partial<User>) {
    if (!userDto.password) {
        throw new UnauthorizedException('Password is required');
    }
    
    // Check for duplicate email
    if (userDto.email) {
      const existingUser = await this.usersService.findByEmail(userDto.email);
      if (existingUser) {
        throw new ConflictException('Email is already registered. Please login or use a different email.');
      }
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(userDto.password, salt);
    const user: Partial<User> = {
      ...userDto,
      status: 'approved',
      password: hashedPassword,
    };
    return this.usersService.create(user);
  }
}
