"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const cache_manager_1 = require("@nestjs/cache-manager");
const throttler_1 = require("@nestjs/throttler");
const core_1 = require("@nestjs/core");
const redis_1 = require("@keyv/redis");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const auth_module_1 = require("./auth/auth.module");
const products_module_1 = require("./products/products.module");
const categories_module_1 = require("./categories/categories.module");
const articles_module_1 = require("./articles/articles.module");
const contact_module_1 = require("./contact/contact.module");
const users_module_1 = require("./users/users.module");
const upload_module_1 = require("./upload/upload.module");
const customers_module_1 = require("./customers/customers.module");
const erp_module_1 = require("./erp/erp.module");
const orders_module_1 = require("./orders/orders.module");
const calculator_module_1 = require("./calculator/calculator.module");
const cart_module_1 = require("./cart/cart.module");
const discounts_module_1 = require("./discounts/discounts.module");
const analytics_module_1 = require("./analytics/analytics.module");
const flash_sales_module_1 = require("./flash-sales/flash-sales.module");
const wishlist_module_1 = require("./wishlist/wishlist.module");
const settings_module_1 = require("./settings/settings.module");
const pages_module_1 = require("./pages/pages.module");
const projects_module_1 = require("./projects/projects.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            throttler_1.ThrottlerModule.forRoot([
                { name: 'short', ttl: 1000, limit: 10 },
                { name: 'medium', ttl: 60000, limit: 200 },
            ]),
            cache_manager_1.CacheModule.registerAsync({
                isGlobal: true,
                inject: [config_1.ConfigService],
                useFactory: (config) => {
                    const redisUrl = config.get('REDIS_URL');
                    return redisUrl ? { stores: [(0, redis_1.createKeyv)(redisUrl)] } : {};
                },
            }),
            auth_module_1.AuthModule,
            products_module_1.ProductsModule,
            categories_module_1.CategoriesModule,
            articles_module_1.ArticlesModule,
            contact_module_1.ContactModule,
            users_module_1.UsersModule,
            upload_module_1.UploadModule,
            customers_module_1.CustomersModule,
            erp_module_1.ErpModule,
            orders_module_1.OrdersModule,
            calculator_module_1.CalculatorModule,
            cart_module_1.CartModule,
            discounts_module_1.DiscountsModule,
            analytics_module_1.AnalyticsModule,
            flash_sales_module_1.FlashSalesModule,
            wishlist_module_1.WishlistModule,
            settings_module_1.SettingsModule,
            pages_module_1.PagesModule,
            projects_module_1.ProjectsModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [
            app_service_1.AppService,
            { provide: core_1.APP_GUARD, useClass: throttler_1.ThrottlerGuard },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map