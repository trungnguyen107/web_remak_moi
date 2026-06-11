const fs = require('fs');
const path = require('path');

const dbmlPath = path.join(__dirname, 'REMAK_MEGA_FINAL_CLEAN.dbml');
const prismaPath = path.join(__dirname, 'packages/database/prisma/schema.prisma');

const dbmlContent = fs.readFileSync(dbmlPath, 'utf8');

// Helper to map DBML types to Prisma types
function mapType(dbmlType, isPk) {
  let pType = 'String';
  switch (dbmlType.toLowerCase()) {
    case 'int':
    case 'integer':
      pType = 'Int';
      break;
    case 'varchar':
    case 'varchar(100)':
    case 'varchar(255)':
    case 'varchar(500)':
    case 'varchar(160)':
    case 'varchar(50)':
    case 'varchar(20)':
    case 'varchar(10)':
    case 'varchar(45)':
    case 'text':
      pType = 'String';
      break;
    case 'decimal':
    case 'decimal(15,2)':
    case 'decimal(5,2)':
    case 'decimal(3,2)':
      pType = 'Decimal';
      break;
    case 'boolean':
      pType = 'Boolean';
      break;
    case 'timestamp':
    case 'date':
      pType = 'DateTime';
      break;
    case 'jsonb':
    case 'json':
      pType = 'Json';
      break;
  }
  return pType;
}

let prismaContent = `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite" // Vẫn dùng SQLite tạm để dev, sau này chuyển PostgreSQL
  url      = "file:./dev.db"
}

`;

const tableRegex = /Table\s+(\w+)\s*\{([\s\S]*?)\}/g;
let match;
let relations = {}; // Store relations to add to the other side

while ((match = tableRegex.exec(dbmlContent)) !== null) {
  const tableName = match[1];
  const body = match[2];
  
  // Convert table name to PascalCase
  const modelName = tableName.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
  
  prismaContent += `model ${modelName} {\n`;
  
  const lines = body.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('Note:'));
  
  for (const line of lines) {
    // line format: name type [attributes]
    const parts = line.match(/^(\w+)\s+(\w+(?:\([\d,]+\))?)(?:\s+\[(.*?)\])?/);
    if (!parts) continue;
    
    let fieldName = parts[1];
    let dbmlType = parts[2];
    let attrsStr = parts[3] || '';
    
    let isPk = attrsStr.includes('pk');
    let isUnique = attrsStr.includes('unique');
    let isNotNull = attrsStr.includes('not null');
    let hasDefault = attrsStr.match(/default:\s*([^\]]+)/);
    let hasRef = attrsStr.match(/ref:\s*>\s*(\w+)\.(\w+)/);
    
    let pType = mapType(dbmlType, isPk);
    
    if (isPk) {
      if (pType === 'Int') {
        prismaContent += `  ${fieldName} Int @id @default(autoincrement())\n`;
      } else {
        prismaContent += `  ${fieldName} String @id @default(uuid())\n`;
      }
      continue;
    }
    
    let fieldDef = `  ${fieldName} ${pType}`;
    if (!isNotNull) fieldDef += '?';
    if (isUnique) fieldDef += ' @unique';
    
    if (hasDefault) {
      let defVal = hasDefault[1].trim();
      if (defVal.includes('CURRENT_TIMESTAMP')) defVal = 'now()';
      else if (defVal.includes("'")) defVal = defVal.replace(/'/g, '"');
      else if (defVal.toLowerCase() === 'true' || defVal.toLowerCase() === 'false') defVal = defVal.toLowerCase();
      fieldDef += ` @default(${defVal})`;
    }
    
    prismaContent += fieldDef + '\n';
    
    if (hasRef) {
      const targetTable = hasRef[1];
      const targetModel = targetTable.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
      let relationField = fieldName.endsWith('_id') ? fieldName.replace(/_id$/, '') : fieldName + '_rel';
      
      prismaContent += `  ${relationField} ${targetModel}? @relation(fields: [${fieldName}], references: [id])\n`;
      
      // Store back-relation
      if (!relations[targetModel]) relations[targetModel] = [];
      relations[targetModel].push({
        sourceModel: modelName,
        sourceField: fieldName,
        relationName: relationField + 's' // simple plural
      });
    }
  }
  
  prismaContent += `}\n\n`;
}

// Add back-relations
for (const [model, rels] of Object.entries(relations)) {
  const modelRegex = new RegExp(`model ${model} \\{[\\s\\S]*?\\}`, 'g');
  prismaContent = prismaContent.replace(modelRegex, (m) => {
    let newM = m.slice(0, -1); // remove last brace
    
    // Deduplicate relation names by keeping track of counts
    let nameCounts = {};
    for (const rel of rels) {
       let relName = rel.sourceModel + 's';
       if (nameCounts[relName]) {
          relName = relName + nameCounts[relName];
          nameCounts[rel.sourceModel + 's']++;
       } else {
          nameCounts[relName] = 1;
       }
       
       newM += `  ${relName} ${rel.sourceModel}[] @relation("${rel.sourceModel}To${model}_${rel.sourceField}")\n`;
    }
    newM += `}`;
    return newM;
  });
}

// Ensure relations on the original side also have names
for (const [model, rels] of Object.entries(relations)) {
  for (const rel of rels) {
      const fieldRegex = new RegExp(`  (${rel.sourceField.endsWith('_id') ? rel.sourceField.replace(/_id$/, '') : rel.sourceField + '_rel'}) (${model}\\?) @relation\\(fields: \\[${rel.sourceField}\\], references: \\[id\\]\\)`, 'g');
      prismaContent = prismaContent.replace(fieldRegex, `  $1 $2 @relation("${rel.sourceModel}To${model}_${rel.sourceField}", fields: [${rel.sourceField}], references: [id])`);
  }
}

// Clean up decimals in sqlite
prismaContent = prismaContent.replace(/Decimal/g, 'Float'); 
prismaContent = prismaContent.replace(/Json/g, 'String');


fs.writeFileSync(prismaPath, prismaContent);
console.log('Successfully generated Prisma Schema!');
