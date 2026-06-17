export declare class SettingsService {
    private cache;
    constructor(cache: any);
    getAllSettings(): Promise<any>;
    getSetting(key: string): Promise<any>;
    updateSettings(data: Record<string, string>): Promise<any>;
}
