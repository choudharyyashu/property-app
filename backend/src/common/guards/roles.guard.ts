import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';

/**
 * RolesGuard — PLACEHOLDER for Phase 2.
 *
 * In Phase 2, this guard will:
 * 1. Read required roles from @Roles() decorator metadata.
 * 2. Compare against req.user.role (set by JwtAuthGuard).
 * 3. Reject with 403 if the user lacks the required role.
 *
 * Supported roles (from architecture blueprint):
 * SUPER_ADMIN, COMPANY_ADMIN, PROPERTY_MANAGER, OWNER, TENANT, STAFF, COLLECTION_MANAGER
 *
 * Currently allows all requests (not applied to any routes).
 */
@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  canActivate(_context: ExecutionContext): boolean {
    // Phase 2: Implement role-based authorization
    this.logger.warn('RolesGuard is a placeholder — not enforcing roles');
    return true;
  }
}
