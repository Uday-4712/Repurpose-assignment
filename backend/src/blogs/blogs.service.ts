import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Blog } from './entities/blog.entity';
import { CreateBlogDto } from './dto/create-blog.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class BlogsService {
  constructor(
    @InjectRepository(Blog)
    private blogsRepository: Repository<Blog>,
  ) {}

  async create(createBlogDto: CreateBlogDto, author: User): Promise<Blog> {
    const blog = this.blogsRepository.create({
      ...createBlogDto,
      author,
      authorId: author.id,
    });
    return await this.blogsRepository.save(blog);
  }

  async findAll(): Promise<Blog[]> {
    return await this.blogsRepository.find({
      relations: ['author'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Blog | undefined> {
    return await this.blogsRepository.findOne({
      where: { id },
      relations: ['author'],
    });
  }
}
