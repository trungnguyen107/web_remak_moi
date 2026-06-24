import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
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
import { WishlistModule } from './wishlist/wishlist.module';
import { SettingsModule } from './settings/settings.module';
import { PagesModule } from './pages/pages.module';
import { ProjectsModule } from './projects/projects.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000, limit: 10 },   // 10 req/s
      { name: 'medium', ttl: 60000, limit: 200 }, // 200 req/min
    ]),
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
    WishlistModule,
    SettingsModule,
    PagesModule,
    ProjectsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
