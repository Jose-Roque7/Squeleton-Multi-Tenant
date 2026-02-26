import { Injectable } from '@nestjs/common';
import { CreateInstituteDto } from './dto/create-institute.dto';
import { UpdateInstituteDto } from './dto/update-institute.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Institute } from './entities/institute.entity';

@Injectable()
export class InstituteService {

  constructor( @InjectRepository(Institute) private readonly instituteRepository: Repository<Institute> ) {}

  async create(createInstituteDto: CreateInstituteDto) {
    const institute = this.instituteRepository.create(createInstituteDto);
    if (!institute) return 'Error al crear el instituto';
    await this.instituteRepository.save(institute);
    return 'Instituto creado';
  }

  async findAll() {
    const institutes = await this.instituteRepository.find();
    return institutes;
  }

  async findOne(id: string) {
    const institute = await this.instituteRepository.findOneBy({ id });
    return institute;
  }

  async update(id: string, updateInstituteDto: UpdateInstituteDto) {
    const institute = await this.instituteRepository.findOneBy({ id });
    if (!institute) return 'Instituto no encontrado';
    await this.instituteRepository.update(id, updateInstituteDto);
    return 'Instituto actualizado';
  }

  async remove(id: string) {
    const institute = await this.instituteRepository.findOneBy({ id });
    if (!institute) return 'Instituto no encontrado';
    await this.instituteRepository.delete(id);
    return 'Instituto eliminado';
  }
}
