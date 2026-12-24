const fs = require('fs');
const content = fs.readFileSync('src/app/calculator/lazyComponents.tsx', 'utf8');
// Extract keys from the calculatorComponents object
const match = content.match(/const calculatorComponents: Record<string, \(\) => Promise<any>> = \{([\s\S]*?)\};/);
if (match) {
  const keys = match[1].match(/"([^"]+)":/g);
  if (keys) {
    console.log('Wired components:', keys.length);
    // Print first 10
    console.log('First 10:', keys.slice(0, 10));
  }
}
