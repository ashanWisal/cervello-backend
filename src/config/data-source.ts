import * as dotenv from 'dotenv';
import * as path from 'path';
import { DataSource } from 'typeorm';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '3306', 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [path.join(__dirname, '..', '**/*.entity.{ts,js}')],
  synchronize: false,
  migrations: [path.join(__dirname, '..', 'database/migrations/**/*.{ts,js}')],
  migrationsTableName: 'migrations',
  logging: true,
});
