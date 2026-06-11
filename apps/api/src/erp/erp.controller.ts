import {
  Controller, Post, Body, Headers, UnauthorizedException,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErpService } from './erp.service';
import { PriceSyncDto } from './dto/price-sync.dto';

@Controller('sync')
export class ErpController {
  constructor(
    private readonly erpService: ErpService,
    private readonly config: ConfigService,
  ) {}

  /**
   * ERPNext gọi endpoint này để đồng bộ giá sản phẩm.
   * Header bắt buộc: X-ERP-Key: <giá trị trong env ERP_SYNC_KEY>
   *
   * POST /api/sync/prices
   */
  @Post('prices')
  @HttpCode(HttpStatus.OK)
  async syncPrices(
    @Headers('x-erp-key') key: string,
    @Body() body: PriceSyncDto,
  ) {
    const syncKey = this.config.get<string>('ERP_SYNC_KEY');
    if (!syncKey || key !== syncKey) {
      throw new UnauthorizedException('X-ERP-Key không hợp lệ');
    }
    return this.erpService.syncPrices(body);
  }
}
