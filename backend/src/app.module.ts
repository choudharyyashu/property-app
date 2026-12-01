import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { appConfig, validateConfig } from './config/app.config';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { PropertiesModule } from './modules/properties/properties.module';
import { TenantsModule } from './modules/tenants/tenants.module';
import { BillingModule } from './modules/billing/billing.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

@Module({
  imports: [
    // ── Configuration ──
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
      validate: validateConfig,
      envFilePath: ['.env', '.env.local'],
    }),

    // ── Database ──
    DatabaseModule,

    // ── Health Check ──
    HealthModule,

    // ── Phase 2, 3, 4 & 5 Modules ──
    UsersModule,
    AuthModule,
    PropertiesModule,
    TenantsModule,
    BillingModule,

    // ── Future Phase Modules ──
    // RolesModule,         // Phase 2
    // CompaniesModule,     // Phase 3
    // PropertiesModule,    // Phase 3
    // UnitsModule,         // Phase 3
    // OwnersModule,       // Phase 3
    // TenantsModule,       // Phase 3
    // LeasesModule,       // Phase 3
    // InvoicesModule,      // Phase 4 (BLOCKED - financial rules pending)
    // PaymentsModule,      // Phase 4 (BLOCKED - financial rules pending)
    // LedgerModule,        // Phase 4 (BLOCKED - financial rules pending)
    // MaintenanceModule,   // Phase 4
    // DocumentsModule,     // Phase 3
    // NotificationsModule, // Phase 3
    // ReportsModule,       // Phase 5 (BLOCKED - financial rules pending)
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
  ],
})
export class AppModule {}
