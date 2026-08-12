const fs = require('fs');

const json = JSON.parse(fs.readFileSync('./src/i18n/dictionaries/en.json', 'utf8'));

function generateType(obj, indent = '  ') {
  if (typeof obj === 'string') return 'string';
  if (typeof obj === 'number') return 'number';
  if (typeof obj === 'boolean') return 'boolean';
  if (Array.isArray(obj)) {
    if (obj.length > 0) {
      return `Array<${generateType(obj[0], indent)}>`
    }
    return 'any[]';
  }
  if (typeof obj === 'object' && obj !== null) {
    let result = '{\n';
    for (const [key, value] of Object.entries(obj)) {
      result += `${indent}${key}: ${generateType(value, indent + '  ')};\n`;
    }
    result += `${indent.substring(0, indent.length - 2)}}`;
    return result;
  }
  return 'any';
}

const typeStr = `export interface Dictionary ${generateType(json)}\n`;

fs.writeFileSync('./src/i18n/dictionaries/index.ts', typeStr);
console.log('Done generating types');
