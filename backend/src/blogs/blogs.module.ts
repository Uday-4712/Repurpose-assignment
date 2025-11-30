import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlogsService } from './blogs.service';
import { BlogsResolver } from './blogs.resolver';
import { Blog } from './entities/blog.entity';
import { pubSubProvider } from '../graphql/pubsub.provider';

@Module({
  imports: [TypeOrmModule.forFeature([Blog])],
  providers: [BlogsService, BlogsResolver, pubSubProvider],
  exports: [BlogsService],
})
export class BlogsModule {}
