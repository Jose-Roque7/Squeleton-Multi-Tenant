import { Injectable } from '@nestjs/common';
import { UserLog } from './entities/userlog.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Institute } from '../institute/entities/institute.entity';
import { ActionLogUser } from 'src/common/enums/actionLogUser.enum';

@Injectable()
export class LogService {

    constructor(@InjectRepository(UserLog) private readonly userLogRepository: Repository<UserLog>) {}

    async create(userId:string, instituteId: string, description: string) {
        let userLogEntity;
        if (!instituteId || instituteId === null || instituteId === undefined) {
            userLogEntity = this.userLogRepository.create({
                userId,
                action: ActionLogUser.CREATE,
                description
            });
        }else {
            userLogEntity = this.userLogRepository.create({
                userId,
                instituteId,
                action: ActionLogUser.CREATE,
                description
            });
        }
        await this.userLogRepository.save(userLogEntity);
        return 'executed';
    }

    async update(userId:string, instituteId: string, description: string) {
        let userLogEntity;
        if (!instituteId || instituteId === null || instituteId === undefined) {
            userLogEntity = this.userLogRepository.create({
                userId,
                action: ActionLogUser.UPDATE,
                description
            });
        }else {
            userLogEntity = this.userLogRepository.create({
                userId,
                instituteId,
                action: ActionLogUser.UPDATE,
                description
            });
        }
        await this.userLogRepository.save(userLogEntity);
        return 'executed';
    }

    async delete(userId:string, instituteId: string, description: string) {
        let userLogEntity;
        if (!instituteId || instituteId === null || instituteId === undefined) {
            userLogEntity = this.userLogRepository.create({
                userId,
                action: ActionLogUser.DELETE,
                description
            });
        }else {
            userLogEntity = this.userLogRepository.create({
                userId,
                instituteId,
                action: ActionLogUser.DELETE,
                description
            });
        }
        await this.userLogRepository.save(userLogEntity);
        return 'executed';
    }

    async login(userId:string, instituteId: string, description: string) {
        let userLogEntity;
        if (!instituteId || instituteId === null || instituteId === undefined) {
            userLogEntity = this.userLogRepository.create({
                userId,
                action: ActionLogUser.LOGIN,
                description
            });
        }else {
            userLogEntity = this.userLogRepository.create({
                userId,
                instituteId,
                action: ActionLogUser.LOGIN,
                description
            });
        }
        await this.userLogRepository.save(userLogEntity);
        return 'executed';
    }
}
