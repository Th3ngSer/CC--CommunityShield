import type { HealthResponse } from '@communityshield/contracts';
import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Health endpoint', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.PORT = '3001';
    process.env.WEB_ORIGIN = 'http://localhost:3000';
    process.env.DATABASE_URL =
      'postgresql://communityshield:local-development-only@localhost:5432/communityshield';

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => app.close());

  it('returns a non-sensitive liveness response', async () => {
    const server = app.getHttpServer() as unknown as Server;
    const response = await request(server).get('/api/v1/health').expect(200);
    const body = JSON.parse(response.text) as HealthResponse;

    expect(body).toMatchObject({ status: 'ok', service: 'communityshield-api' });
    expect(body.timestamp).toEqual(expect.any(String));
    expect(body).not.toHaveProperty('database');
  });
});
