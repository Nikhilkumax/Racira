const fs = require('fs');
const content = fs.readFileSync('C:/Racira/racira-nextjs/src/app/calculator/lazyComponents.tsx', 'utf-8');

// Extract calculatorComponents object
const match = content.match(/const calculatorComponents: Record<string, \(\) => Promise<any>> = \{([\s\S]*?)\};/);
if (match) {
  const objContent = match[1];
  // Count keys (lines with "slug":)
  const keys = objContent.match(/"[^"]+":\s*\(\) =>/g);
  console.log('Total components in calculatorComponents:', keys ? keys.length : 0);
} else {
  console.log('Could not find calculatorComponents');
}