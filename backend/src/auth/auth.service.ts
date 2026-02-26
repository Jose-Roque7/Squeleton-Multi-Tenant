import { Injectable } from '@nestjs/common';
import { AuthDto } from './dto/auth.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { Repository } from 'typeorm';
import { comparePassword } from 'src/common/utils/bycriptHas';
import { JwtService } from '@nestjs/jwt';
import { format } from 'path';
import { formatName } from '../common/format/formatName';
import { LogService } from 'src/log/log.service';

@Injectable()
export class AuthService {

    constructor(@InjectRepository(User) private readonly userRepository: Repository<User>,
        private jwtService: JwtService,
        private readonly userLogService: LogService,
    ) {}


    async login(authDto: AuthDto) {
        const users = await this.userRepository.findOne({where: {user: authDto.user}, relations: ['userPermissions.permission']});
        if (!users) return 'Invalid User';
        if (users.status === false) return 'User Disabled';
        const passwordMatch = await comparePassword(authDto.password, users.password);
        if (!passwordMatch) return 'Invalid User';
        const { password, createdAt, userPermissions , tokenVersion , updatedAt, ...res } = users;
        await this.userLogService.login(users.id, users.instituteId, 'Inicio de Sesión');
        let payload: any;
        if (res.instituteId === null) {
            payload = {
                id: users.id,
                user: users.user,
                userName: formatName(users),
                gender: users.gender,
                role: users.role,
                permissions: userPermissions.map(({permission}) => permission.name),
                tokenVersion: users.tokenVersion,
            };
        } else {
            payload = {
                id: users.id,
                user: users.user,
                userName: formatName(users),
                gender: users.gender,
                role: users.role,
                permissions: userPermissions.map(({permission}) => permission.name),
                tokenVersion: users.tokenVersion,
                instituteId: users.instituteId,
            };
        }
        
        return {accesToken: this.jwtService.sign(payload) };
    }
}
