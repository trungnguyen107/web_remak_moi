import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as fs from 'fs';
import sharp from 'sharp';

@Injectable()
export class UploadService {
  private uploadDir: string;
  /** Public uploads dir inside the Next.js web app (served as static files) */
  private webPublicUploadDir: string;

  constructor(private config: ConfigService) {
    this.uploadDir = path.join(process.cwd(), 'uploads');

    // Also write to web/public/uploads so Next.js can serve them directly
    // (avoids the "private IP" error when next/image tries to optimise localhost URLs)
    let webPublicBase = config.get<string>('WEB_PUBLIC_DIR');
    if (!webPublicBase) {
      const cwd = process.cwd();
      if (fs.existsSync(path.join(cwd, '..', 'web', 'public'))) {
        webPublicBase = path.join(cwd, '..', 'web', 'public');
      } else {
        webPublicBase = path.join(cwd, 'apps', 'web', 'public');
      }
    }
    this.webPublicUploadDir = path.join(webPublicBase, 'uploads');

    for (const dir of [this.uploadDir, this.webPublicUploadDir]) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
  }

  async processAndSave(file: Express.Multer.File): Promise<string> {
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e6)}.webp`;

    // Convert & save to the API uploads folder
    const buffer = await sharp(file.buffer)
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();

    const apiPath = path.join(this.uploadDir, filename);
    fs.writeFileSync(apiPath, buffer);

    // Also copy to Next.js public folder so it is served as a static asset
    const webPath = path.join(this.webPublicUploadDir, filename);
    fs.writeFileSync(webPath, buffer);

    // Return a relative URL — Next.js serves /public/* at the root
    return `/uploads/${filename}`;
  }
}
