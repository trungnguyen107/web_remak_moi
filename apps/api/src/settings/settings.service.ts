import { Injectable, Inject } from '@nestjs/common';
import { prisma } from '@remak/database';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

const SETTINGS_CACHE_KEY = 'system_settings_cache';

@Injectable()
export class SettingsService {
  constructor(@Inject(CACHE_MANAGER) private cache: any) {}

  async getAllSettings() {
    const cached = await this.cache.get(SETTINGS_CACHE_KEY);
    if (cached) return cached;

    const rawSettings = await prisma.system_settings.findMany();
    const settingsObj: Record<string, string | null> = {};
    
    for (const s of rawSettings) {
      settingsObj[s.setting_key] = s.setting_value;
    }

    await this.cache.set(SETTINGS_CACHE_KEY, settingsObj, 60000); // cache 60s
    return settingsObj;
  }

  async getSetting(key: string) {
    const settings = await this.getAllSettings();
    return settings[key] ?? null;
  }

  async updateSettings(data: Record<string, string>) {
    const keys = Object.keys(data);
    
    // Batch update using transactions or upserts
    await prisma.$transaction(
      keys.map(key => 
        prisma.system_settings.upsert({
          where: { setting_key: key },
          update: { setting_value: data[key], updated_at: new Date() },
          create: {
            setting_key: key,
            setting_value: data[key],
            setting_type: 'string',
            description: `Auto-created setting for ${key}`,
          }
        })
      )
    );

    await this.cache.del(SETTINGS_CACHE_KEY);
    return this.getAllSettings();
  }
}
