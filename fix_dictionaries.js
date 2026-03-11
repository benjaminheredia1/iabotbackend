const fs = require('fs');
const file = 'src/core/nlp/dictionaries.ts';
let content = fs.readFileSync(file, 'utf8');

// Suppress the unused warnings 
content = content.replace('private initProductVariations(): void {', '// private initProductVariations(): void {');
content = content.replace('private initSecondaryNames(): void {', '// private initSecondaryNames(): void {');
content = content.replace('private initToppingsVariations(): void {', '// private initToppingsVariations(): void {');
content = content.replace('private initSpecificationsVariations(): void {', '// private initSpecificationsVariations(): void {');

fs.writeFileSync(file, content);
