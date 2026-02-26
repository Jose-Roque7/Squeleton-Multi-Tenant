import { Module } from '@nestjs/common';
import { UsersService } from './services/users.service';
import { UsersController } from './controllers/users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Permission } from './entities/permission.entity';
import { UserPermission } from './entities/user-permission.entity';
import { PermissionsController } from './controllers/permissions.controller';
import { PermissionsService } from './services/permissions.service';
import { LogModule } from 'src/log/log.module';
import { Institute } from 'src/institute/entities/institute.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Permission, UserPermission, Institute]), LogModule],
  controllers: [UsersController, PermissionsController],
  providers: [UsersService, PermissionsService],
  exports: [UsersService],
})
export class UsersModule {}
