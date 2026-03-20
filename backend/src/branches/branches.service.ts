import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Branch } from './branch.entity';

@Injectable()
export class BranchesService {
  constructor(
    @InjectRepository(Branch)
    private branchesRepository: Repository<Branch>,
  ) {}

  findAll(): Promise<Branch[]> {
    return this.branchesRepository.find();
  }

  async findOne(id: number): Promise<Branch> {
    const branch = await this.branchesRepository.findOneBy({ id });
    if (!branch) {
      throw new Error(`Branch with ID ${id} not found`);
    }
    return branch;
  }

  create(branch: Partial<Branch>): Promise<Branch> {
    const newBranch = this.branchesRepository.create(branch);
    return this.branchesRepository.save(newBranch);
  }

  async update(id: number, branch: Partial<Branch>): Promise<Branch> {
    await this.branchesRepository.update(id, branch);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.branchesRepository.delete(id);
  }
}
