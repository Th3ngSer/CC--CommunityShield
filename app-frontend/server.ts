import 'reflect-metadata';
import {NestFactory} from '@nestjs/core';
import type {Express, NextFunction, Request, Response} from 'express';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {AppModule} from './server/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  app.enableCors();

  const expressApp = app.getHttpAdapter().getInstance() as Express;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });

    expressApp.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      return vite.middlewares(req, res, next);
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    expressApp.use(express.static(distDir));
    expressApp.get(/^(?!\/api).*/, (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build.');
      }
    });
  }

  const port = 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`NestJS Responder Portal listening on http://0.0.0.0:${port}`);
}

bootstrap().catch((err) => {
  console.error('Failed to start NestJS server:', err);
  process.exit(1);
});
