import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

/**
 * E2E test for the health endpoint.
 *
 * NOTE: This test requires a running MySQL database with
 * DATABASE_URL configured in .env. If no database is available,
 * the health endpoint should still respond with status "degraded".
 */
describe('HealthController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    // Set a dummy DATABASE_URL if not already configured
    // so the app can start (it won't connect to a real DB)
    if (!process.env.DATABASE_URL) {
      process.env.DATABASE_URL = 'mysql://test:test@localhost:3306/test_db';
    }

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/v1/health (GET) should return health status', () => {
    return request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('status');
        expect(res.body).toHaveProperty('timestamp');
        expect(res.body).toHaveProperty('application', 'WhatsLandlord API');
        expect(res.body).toHaveProperty('version', '0.1.0');
        expect(res.body).toHaveProperty('database');
        expect(res.body.database).toHaveProperty('type', 'MySQL 8.0+ (InnoDB)');
      });
  });
});
