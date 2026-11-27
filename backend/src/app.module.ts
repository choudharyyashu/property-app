import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { appConfig, validateConfig } from './config/app.config';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';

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

    // ── Future Phase Modules ──
    // AuthModule,          // Phase 2
    // UsersModule,         // Phase 2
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
})
export class AppModule {}
