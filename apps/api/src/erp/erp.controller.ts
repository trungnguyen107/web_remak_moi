import {
  Controller, Post, Get, Body, Headers, Param, UnauthorizedException,
  HttpCode, HttpStatus, UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErpService } from './erp.service';
import { PriceSyncDto } from './dto/price-sync.dto';
import { AdminGuard } from '../auth/admin.guard';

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

  /**
   * Admin xem trước kết quả match item_code với sản phẩm trong DB.
   * POST /api/sync/admin/preview-match
   */
  @Post('admin/preview-match')
  @UseGuards(AdminGuard)
  previewMatch(
    @Body() body: { items: { item_code: string; item_name: string; balance_qty: number }[] },
  ) {
    return this.erpService.previewStockMatch(body.items);
  }

  /**
   * Admin xác nhận áp dụng erp_item_code và tồn kho.
   * POST /api/sync/admin/apply-codes
   */
  @Post('admin/apply-codes')
  @UseGuards(AdminGuard)
  applyCodes(
    @Body() body: { mappings: { item_code: string; product_id: number; variant_id?: number | null; balance_qty: number }[] },
  ) {
    return this.erpService.applyStockCodes(body.mappings);
  }

  /**
   * Lấy danh sách sản phẩm web gợi ý khớp với ERPNext qua Jaccard similarity.
   * GET /api/sync/auto-match
   */
  @Get('auto-match')
  @UseGuards(AdminGuard)
  autoMatch() {
    return this.erpService.autoMatchItems();
  }

  /**
   * Admin xác nhận áp dụng mapping từ gợi ý Auto-match.
   * POST /api/sync/admin/apply-auto-match
   */
  @Post('admin/apply-auto-match')
  @UseGuards(AdminGuard)
  applyAutoMatch(
    @Body() body: { mappings: { product_id: number; variant_id?: number | null; item_code: string }[] },
  ) {
    return this.erpService.applyAutoMatch(body.mappings);
  }

  /**
   * Admin lấy giá + thông tin item từ ERPNext theo SKU sản phẩm web.
   * GET /api/sync/admin/item-price/:sku
   */
  @Get('admin/item-price/:sku')
  @UseGuards(AdminGuard)
  fetchItemPrice(@Param('sku') sku: string) {
    return this.erpService.fetchItemPrice(sku);
  }
}
