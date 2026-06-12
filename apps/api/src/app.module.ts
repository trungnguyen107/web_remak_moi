import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { createKeyv } from '@keyv/redis';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { ArticlesModule } from './articles/articles.module';
import { ContactModule } from './contact/contact.module';
import { UsersModule } from './users/users.module';
import { UploadModule } from './upload/upload.module';
import { CustomersModule } from './customers/customers.module';
import { ErpModule } from './erp/erp.module';
import { OrdersModule } from './orders/orders.module';
import { CalculatorModule } from './calculator/calculator.module';
import { CartModule } from './cart/cart.module';
import { DiscountsModule } from './discounts/discounts.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { FlashSalesModule } from './flash-sales/flash-sales.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService): any => {
        const redisUrl = config.get<string>('REDIS_URL');
        return redisUrl ? { stores: [createKeyv(redisUrl)] } : {};
      },
    }),
    AuthModule,
    ProductsModule,
    CategoriesModule,
    ArticlesModule,
    ContactModule,
    UsersModule,
    UploadModule,
    CustomersModule,
    ErpModule,
    OrdersModule,
    CalculatorModule,
    CartModule,
    DiscountsModule,
    AnalyticsModule,
    FlashSalesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
