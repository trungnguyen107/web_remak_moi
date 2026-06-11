import { ConfigService } from '@nestjs/config';
export declare class UploadService {
    private config;
    private uploadDir;
    private webPublicUploadDir;
    constructor(config: ConfigService);
    processAndSave(file: Express.Multer.File): Promise<string>;
}
