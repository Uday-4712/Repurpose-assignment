import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';

@Resolver(() => User)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Mutation(() => User)
  async register(
    @Args('createUserInput') createUserDto: CreateUserDto,
  ): Promise<User> {
    return await this.usersService.create(createUserDto);
  }

  @Query(() => [User])
  async users(): Promise<User[]> {
    return await this.usersService.findAll();
  }

  @Query(() => User, { nullable: true })
  async user(@Args('id') id: number): Promise<User | undefined> {
    return await this.usersService.findOne(id);
  }
}
