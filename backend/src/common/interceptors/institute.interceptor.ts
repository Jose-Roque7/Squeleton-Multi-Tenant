import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class InstituteInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();

    // 👇 Solo aplicar en POST
    if (req.method !== 'POST') {
      return next.handle();
    }

    if (!req.user || !req.body) {
      return next.handle();
    }

    if (!req.user?.instituteId){
      return next.handle();
    }

    if (!req.body.instituteId) {
      req.body.instituteId = req.user.instituteId;
    }

    return next.handle();
  }
}