import { TypeOrmModuleOptions } from '@nestjs/typeorm';

const isLocalDb = !process.env.DB_HOST || process.env.DB_HOST === 'db' || process.env.DB_HOST === 'localhost';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.DB_HOST ?? 'ep-muddy-dust-ag4v6cs0-pooler.c-2.eu-central-1.aws.neon.tech',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USER ?? 'neondb_owner',
  password: process.env.DB_PASSWORD ?? 'npg_wJh4DvHSWs9n',
  database: process.env.DB_NAME ?? 'neondb',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: true,
  // ssl: { rejectUnauthorized: false },
  // logging: true,
  ssl: true
  // ...(isLocalDb ? {} : { ssl: { rejectUnauthorized: false } }),
};
