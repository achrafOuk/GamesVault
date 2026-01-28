import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: 'ep-muddy-dust-ag4v6cs0-pooler.c-2.eu-central-1.aws.neon.tech',
  port: 5432,
  username: 'neondb_owner',
  password: 'npg_wJh4DvHSWs9n',
  database: 'neondb',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'], // Path to your TypeORM entities
  synchronize: true,
  // logging: true,
  ssl: {
    rejectUnauthorized: false,
  },
};
