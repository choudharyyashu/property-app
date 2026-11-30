import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';

@Injectable()
export class CompanyScopeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Unauthenticated or public routes pass through
    if (!user) {
      return true;
    }

    // SUPER_ADMIN has global SaaS access
    if (user.role === 'SUPER_ADMIN' || user.role === 'super_admin') {
      return true;
    }

    const companyIdParam =
      request.params.companyId || request.body?.companyId || request.query?.companyId;

    if (companyIdParam && user.companyId && companyIdParam !== user.companyId) {
      throw new ForbiddenException(
        'Access denied: You cannot access or modify resources belonging to another company.',
      );
    }

    return true;
  }
}
