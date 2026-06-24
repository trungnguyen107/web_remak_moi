import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  async getSettings() {
    return this.settingsService.getAllSettings();
  }

  @UseGuards(JwtGuard)
  @Patch()
  async updateSettings(@Body() data: Record<string, string>) {
    return this.settingsService.updateSettings(data);
  }
}
