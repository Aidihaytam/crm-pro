import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Token manquant');
    }

    try {
      const secret = this.configService.get<string>('JWT_ACCESS_SECRET');
      console.log('DEBUG - JWT_SECRET exists:', !!secret);

      const payload = this.jwtService.verify(token, {
        secret: secret,
      });

      console.log('DEBUG - Token payload:', payload);

      // Normaliser le payload pour avoir userId partout
      request.user = {
        ...payload,
        userId: payload.sub || payload.userId, // Supporte les deux formats
      };

      return true;
    } catch (error: any) {
      console.error('DEBUG - JWT verify error:', error.message);
      throw new UnauthorizedException('Token invalide');
    }
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}