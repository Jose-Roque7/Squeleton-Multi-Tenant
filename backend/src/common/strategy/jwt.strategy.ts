import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/services/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    const user : any = await this.usersService.findOneToken(payload.id);
    if (!user) {
      throw new UnauthorizedException('Usuario no existe');
    }
    if (user.tokenVersion !== payload.tokenVersion) {
      throw new UnauthorizedException('Token inválido');
    }

    return {
      id: payload.id,
      user: payload.user,
      userName: payload.userName,
      role: payload.role,
      gender: payload.gender,
      permissions: payload.permissions,
      tokenVersion: payload.tokenVersion,
      instituteId: payload?.instituteId,
    };
  }
}
