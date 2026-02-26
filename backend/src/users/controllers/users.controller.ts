import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { UsersService } from '../services/users.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { ApiBearerAuth, ApiSecurity } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { InstituteId } from 'src/common/decorators/instituteId.decorator';
import { UserId } from 'src/common/decorators/user-id.decorator';

@ApiSecurity('api-key')
@ApiBearerAuth('jwt')
@UseGuards(AuthGuard('jwt'))
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto, @UserId() userId: string, @InstituteId() InstituteId: string) {
    return this.usersService.create(createUserDto, userId, InstituteId);
  }

  @Get()
  findAll( @InstituteId() instituteId: string) {
    return this.usersService.findAll(instituteId);
  }

  @Get(':user')
  findOne(@Param('user') user: string) {
    return this.usersService.findOne(user);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateUserDto: UpdateUserDto, @UserId() userId: string, @InstituteId() InstituteId: string) {
    return this.usersService.update(id, updateUserDto, userId, InstituteId);
  }

  @Patch(':id/reloadtoken')
  updateReloadToken(@Param('id', ParseUUIDPipe) id: string, @Body() updateUserDto: UpdateUserDto, @UserId() userId: string, @InstituteId() InstituteId: string) {
    return this.usersService.updateReloadToken(id, updateUserDto, userId, InstituteId);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string, @UserId() userId: string, @InstituteId() InstituteId: string) {
    return this.usersService.remove(id, userId, InstituteId);
  }
}
