import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserPermission } from '../entities/user-permission.entity';
import { Repository } from 'typeorm';
import { AsingPermissionDto } from '../dto/asingPermission.dto';
import { User } from '../entities/user.entity';

@Injectable()
export class PermissionsService {

    constructor(
        @InjectRepository(UserPermission) private readonly userPermissionRepository: Repository<UserPermission>,
        @InjectRepository(User) private readonly user: Repository<User>,
    ) {}

    async create(asingPermissionDto: AsingPermissionDto) {
        try {
            const user = await this.user.findOne({where: {id: asingPermissionDto.userId}});
            if (!user) return 'User not found';
            const userPermission = this.userPermissionRepository.create(asingPermissionDto);
            await this.userPermissionRepository.save(userPermission);
            return userPermission; 
        } catch (error) {
            return 'Error creating user permission';
        }
    }
    

}
