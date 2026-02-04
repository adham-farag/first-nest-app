import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { Roles_key } from '../decorators/roles.decorator';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const requireRole = this.reflector.getAllAndOverride<string[]>(Roles_key, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requireRole) return true;
    const { user } = context.switchToHttp().getRequest();
    return user && user.role && requireRole.some((role) => user.role === role);
  }
}
