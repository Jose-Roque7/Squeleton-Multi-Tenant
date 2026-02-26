import { Injectable } from '@nestjs/common';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { hashPassword } from 'src/common/utils/bycriptHas';
import { LogService } from 'src/log/log.service';
import { Institute } from 'src/institute/entities/institute.entity';
import { UserRole } from 'src/common/enums/userRole.enum';

@Injectable()
export class UsersService {

  constructor(@InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Institute) private readonly instituteRepository: Repository<Institute>,
    private readonly userLogService: LogService,
  ) {}

  async create(createUserDto: CreateUserDto, userId: string, InstituteId: string) {
    let userSiglas: string | null = null;
    const institute = await this.instituteRepository.findOne({ where: { id: createUserDto.instituteId }});
    if (!institute) return 'Institute not found';
    if (createUserDto.role === UserRole.STUDENT) userSiglas = await this.userStudentSiglas(institute);
    if (userSiglas) createUserDto.user = userSiglas;
    const { password, ...rest} = createUserDto;
    const user = await this.findOne(createUserDto.user);
    if (user === 'User not found') {
      const newUser = this.userRepository.create({...rest, password:await hashPassword(password)});
      await this.userRepository.save(newUser);
      const { password: _, createdAt, tokenVersion , updatedAt, ...userWithoutSensitive } = newUser;
      await this.userLogService.create( userId, InstituteId, 'Creación de Usuario');
    return userWithoutSensitive;;
    } else {
      return 'User already exists';
    }
  }

  async userStudentSiglas(institute: Institute ): Promise<string> {
    const siglas = institute!.siglas;
    const currentYear = new Date().getFullYear();
    const users = await this.userRepository.find({ where: {user: Like(`${siglas}-%`)}});
    const currentYearUsers = users.filter((u) => {
      const parts = u.user.split("-");
      return Number(parts[1]) === currentYear;
    });
    let nextSequence = 1;
    if (currentYearUsers.length > 0) {
      const sequences = currentYearUsers.map((u) => {
        const parts = u.user.split("-");
        return Number(parts[2]);
      });
      const maxSequence = Math.max(...sequences);
      nextSequence = maxSequence + 1;
    }
    const formattedSequence = nextSequence.toString().padStart(4, "0");
    const newUserCode = `${siglas}-${currentYear}-${formattedSequence}`;
    return newUserCode;
  }

  async findAll(instituteId: string) {
    const users = await this.userRepository.find({where: {instituteId}, relations: ['userPermissions.permission']});
    const institute = instituteId;
    return users.map(user =>{
      const { password, createdAt, userPermissions ,instituteId, tokenVersion , updatedAt, ...res } = user;
      let userWithoutSensitive;
      if (institute) {
        userWithoutSensitive = {...res, permissions: userPermissions.map(({permission}) => permission.name)};
      } else {
        userWithoutSensitive = {...res, instituteId, permissions: userPermissions.map(({permission}) => permission.name)};
      }
      
      return userWithoutSensitive;
    }) ;
  }

  async findOne(user: string) {
    const users = await this.userRepository.findOne({where: {user}, relations: ['userPermissions.permission']});
    if (!users) {
      return 'User not found';
    }
    const { password, createdAt, userPermissions , tokenVersion , updatedAt, ...res } = users;
    const userWithoutSensitive = {...res, permissions: userPermissions.map(({permission}) => permission.name)};
    return userWithoutSensitive ;
  }

  async findOneToken(id: string) {
    const user = await this.userRepository.findOne({where: {id}, select: ['tokenVersion']});
    if (!user) {
      return 'User not found';
    }
    return user;
  }

 async update(id: string, updateUserDto: UpdateUserDto, userId: string, InstituteId: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) return 'User not found';
    if (updateUserDto.password) {
      updateUserDto.password = await hashPassword(updateUserDto.password);
    }
    if (updateUserDto.role && updateUserDto.role !== user.role) {
      (updateUserDto as any).tokenVersion = user.tokenVersion + 1;
    }
    await this.userRepository.update(id, updateUserDto);
    const userUpdate = await this.userRepository.findOne({ where: { id } });
    if (!userUpdate) return 'User not found';
    const { password, createdAt, tokenVersion , updatedAt, ...userWithoutSensitive } = userUpdate;
    await this.userLogService.update(userId, InstituteId, 'Actualización de Usuario');
    return userWithoutSensitive;
  }

  async updateReloadToken(id: string, updateUserDto: UpdateUserDto , userId: string, InstituteId: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) return 'User not found';
    if (updateUserDto.password) {
      updateUserDto.password = await hashPassword(updateUserDto.password);
    }
    await this.userRepository.update(id,{...updateUserDto, tokenVersion: user.tokenVersion + 1});
    const userUpdate = await this.userRepository.findOne({ where: { id } });
    if (!userUpdate) return 'User not found';
    const { password, createdAt, tokenVersion , updatedAt, ...userWithoutSensitive } = userUpdate;
    await this.userLogService.update(userId, InstituteId, 'Actualización de Usuario con Reload Token');
    return userWithoutSensitive;
  }

  async remove(id: string, userId: string, InstituteId: string) {
    const user = await this.userRepository.findOne({where: {id: id}});
    if (!user) return 'User not found';
    await this.userRepository.delete(id);
    await this.userLogService.delete(userId, InstituteId, 'Eliminación de Usuario');
    return 'executed';
  }
}
