import { Module } from '@nestjs/common';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { GraphQLModule } from '@nestjs/graphql';
import { join } from 'path';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { BlogsModule } from './blogs/blogs.module';

@Module({
  imports: [
    DatabaseModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      installSubscriptionHandlers: true,
      subscriptions: {
        'graphql-ws': {
          onConnect: (context: any) => {
            const { connectionParams, extra } = context;
            const authHeader =
              connectionParams?.authorization ||
              extra?.request?.headers?.authorization ||
              '';

            return {
              authorization: authHeader,
            };
          },
        },
        'subscriptions-transport-ws': {
          onConnect: (connectionParams: any) => {
            const authHeader = connectionParams?.authorization || '';

            return {
              authorization: authHeader,
            };
          },
        },
      },
      context: ({ req, connection, connectionParams, extra }) => {
        if (connection) {
          const authHeader =
            connection.context?.authorization ||
            connectionParams?.authorization ||
            extra?.request?.headers?.authorization ||
            '';

          const request = {
            headers: {
              authorization: authHeader,
            },
          };
          return { req: request };
        }
        return { req };
      },
    }),
    UsersModule,
    AuthModule,
    BlogsModule,
  ],
})
export class AppModule {}
