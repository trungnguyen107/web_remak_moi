"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("@remak/database");
async function main() {
    const products = await database_1.prisma.products.findMany();
    for (const p of products) {
        const existingKeywords = p.meta_keywords ? p.meta_keywords.split(',').map(s => s.trim()) : [];
        const newKeywords = Array.from(new Set([...existingKeywords, 'vật liệu cách âm', 'vật liệu xây dựng']));
        await database_1.prisma.products.update({
            where: { id: p.id },
            data: { meta_keywords: newKeywords.join(', ') },
        });
        console.log(`Updated keywords for ${p.name}`);
    }
}
main().catch(console.error).finally(() => database_1.prisma.$disconnect());
//# sourceMappingURL=fix-keywords.js.map