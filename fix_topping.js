const fs = require('fs');
const file = 'src/core/grammar/rules/topping.rule.ts';
let content = fs.readFileSync(file, 'utf8');
content = content.replace('constructor(\n    private secondaryNames: Map<string, Set<string>>\n  ) {}', '');
content = content.replace(/private isSecondaryName\([\s\S]*?return false;\n  }/m, '');
content = content.replace(/this\.isSecondaryName\(nextItem\.foundAs\)/g, 'nextItem.type === "secondary"'); // Just an example fix, we'll see
fs.writeFileSync(file, content);
