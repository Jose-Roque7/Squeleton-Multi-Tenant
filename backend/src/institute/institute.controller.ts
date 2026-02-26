import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { InstituteService } from './institute.service';
import { CreateInstituteDto } from './dto/create-institute.dto';
import { UpdateInstituteDto } from './dto/update-institute.dto';
import { ApiBearerAuth, ApiSecurity } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { InstituteId } from 'src/common/decorators/instituteId.decorator';

@ApiSecurity('api-key')
@ApiBearerAuth('jwt')
@UseGuards(AuthGuard('jwt'))
@Controller('institute')
export class InstituteController {
  constructor(private readonly instituteService: InstituteService) {}

  @Post()
  create(@Body() createInstituteDto: CreateInstituteDto) {
    return this.instituteService.create(createInstituteDto);
  }

  @Get()
  findAll(@InstituteId() instituteId: string) {
    return this.instituteService.findOne(instituteId);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateInstituteDto: UpdateInstituteDto) {
    return this.instituteService.update(id, updateInstituteDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.instituteService.remove(id);
  }
}
