import { Resolver, Query, Mutation, Args, Subscription } from '@nestjs/graphql';
import { BlogsService } from './blogs.service';
import { Blog } from './entities/blog.entity';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UseGuards, Inject } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { PubSub } from 'graphql-subscriptions';
import { PUB_SUB } from '../graphql/pubsub.provider';

@Resolver(() => Blog)
export class BlogsResolver {
  constructor(
    private readonly blogsService: BlogsService,
    @Inject(PUB_SUB) private readonly pubSub: PubSub,
  ) {}

  @Query(() => [Blog])
  async blogs(): Promise<Blog[]> {
    return await this.blogsService.findAll();
  }

  @Query(() => Blog, { nullable: true })
  async blog(@Args('id') id: number): Promise<Blog | undefined> {
    return await this.blogsService.findOne(id);
  }

  @Mutation(() => Blog)
  @UseGuards(JwtAuthGuard)
  async createBlog(
    @Args('createBlogInput') createBlogDto: CreateBlogDto,
    @CurrentUser() user: User,
  ): Promise<Blog> {
    const blog = await this.blogsService.create(createBlogDto, user);
    await this.pubSub.publish('blogCreated', { blogCreated: blog });
    return blog;
  }

  @Subscription(() => Blog, {
    name: 'blogCreated',
  })
  blogCreated() {
    return (this.pubSub as any).asyncIterator('blogCreated');
  }
}
