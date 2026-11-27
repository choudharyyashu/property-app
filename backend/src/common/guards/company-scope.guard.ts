import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';

/**
 * CompanyScopeGuard — PLACEHOLDER for Phase 2.
 *
 * In Phase 2, this guard will:
 * 1. Read req.user.companyId (set by JwtAuthGuard).
 * 2. Verify that the requested resource belongs to the user's company.
 * 3. Bypass for SUPER_ADMIN role (SaaS-level access).
 * 4. Reject with 403 if the company IDs don't match.
 *
 * This is the application-layer replacement for PostgreSQL RLS,
 * enforcing multi-company data isolation in MySQL.
 *
 * Currently allows all requests (not applied to any routes).
 */
@Injectable()
export class CompanyScopeGuard implements CanActivate {
  private readonly logger = new Logger(CompanyScopeGuard.name);

  canActivate(_context: ExecutionContext): boolean {
    // Phase 2: Implement company-scope isolation
    this.logger.warn('CompanyScopeGuard is a placeholder — not enforcing company isolation');
    return true;
  }
}
