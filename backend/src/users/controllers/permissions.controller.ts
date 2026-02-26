import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AsingPermissionDto } from '../dto/asingPermission.dto';
import { PermissionsService } from '../services/permissions.service';
import { ApiBearerAuth, ApiSecurity } from '@nestjs/swagger';
import { ApiKeyGuard } from 'src/common/guards/api-key.guard';
import { AuthGuard } from '@nestjs/passport';

@ApiSecurity('api-key')
@ApiBearerAuth('jwt')
@UseGuards(AuthGuard('jwt'))
@Controller('permissions')
export class PermissionsController {
    constructor(private readonly permissionsService: PermissionsService) {}

    @Post('user')
    create(@Body() asingPermissionDto: AsingPermissionDto) {
        return this.permissionsService.create(asingPermissionDto);
    }
}
