import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Blog } from '../blogs/entities/blog.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'rpg-assignment.db',
      entities: [User, Blog],
      synchronize: true,
    }),
  ],
})
export class DatabaseModule {}
