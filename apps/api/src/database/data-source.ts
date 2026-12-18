import 'reflect-metadata';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';

// The TypeORM CLI loads this file directly, without Nest's ConfigModule.
config({ quiet: true });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required to run database migrations.');
}

export default new DataSource({
  type: 'postgres',
  url: databaseUrl,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : false,
  synchronize: false,
  migrationsRun: false,
  entities: [__dirname + '/../modules/**/*.entity.{js,ts}'],
  migrations: [__dirname + '/migrations/*.{js,ts}'],
});
