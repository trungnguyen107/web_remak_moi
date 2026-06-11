import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { ErpModule } from '../erp/erp.module';

@Module({
  imports: [ErpModule],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
