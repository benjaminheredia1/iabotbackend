const fs = require('fs');
const file = 'src/core/grammar/rules/product.rule.ts';
let content = fs.readFileSync(file, 'utf8');
content = content.replace('private productVariations: Map<string, Set<string>>,\n', '');
content = content.replace(/for \(const \[mainKey, variations\][\s\S]*?return false;/m, 'return false;');
fs.writeFileSync(file, content);
