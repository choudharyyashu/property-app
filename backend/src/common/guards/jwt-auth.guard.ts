import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';

/**
 * JwtAuthGuard — PLACEHOLDER for Phase 2.
 *
 * In Phase 2, this guard will:
 * 1. Extract the JWT access token from the Authorization header.
 * 2. Verify the token signature and expiration.
 * 3. Attach the decoded user payload (sub, companyId, role) to req.user.
 * 4. Reject with 401 if the token is missing, expired, or invalid.
 *
 * Currently allows all requests (not applied to any routes).
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly logger = new Logger(JwtAuthGuard.name);

  canActivate(_context: ExecutionContext): boolean {
    // Phase 2: Implement JWT verification
    this.logger.warn('JwtAuthGuard is a placeholder — not enforcing authentication');
    return true;
  }
}
