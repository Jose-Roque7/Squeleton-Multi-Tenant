import { Module } from '@nestjs/common';
import { LogService } from './log.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserLog } from './entities/userlog.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserLog])],
  providers: [LogService],
  exports: [LogService],
})
export class LogModule {}
