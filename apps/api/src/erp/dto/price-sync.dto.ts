import {
  IsString, IsNumber, IsOptional, IsArray,
  ValidateNested, ArrayMinSize, IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';

export class PriceItemDto {
  @IsString()
  item_code: string;

  @IsString()
  price_list: string;

  @IsNumber()
  price_list_rate: number;

  @IsString()
  currency: string;

  @IsString()
  uom: string;

  @IsOptional()
  @IsString()
  valid_from?: string;

  @IsOptional()
  @IsString()
  valid_upto?: string;

  @IsOptional()
  @IsString()
  warehouse?: string;
}

export class PriceSyncDto {
  @IsDateString()
  synced_at: string;

  @IsString()
  price_list: string;

  @IsArray()
  @IsString({ each: true })
  warehouses: string[];

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PriceItemDto)
  prices: PriceItemDto[];
}
