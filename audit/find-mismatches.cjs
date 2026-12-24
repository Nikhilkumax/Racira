const fs = require('fs');

// Load lazyComponents keys
const lazyContent = fs.readFileSync('src/app/calculator/lazyComponents.tsx', 'utf8');
const match = lazyContent.match(/const calculatorComponents: Record<string, \(\) => Promise<any>> = \{([\s\S]*?)\};/);
const lazyKeys = new Set();
if (match) {
  const keys = match[1].match(/"([^"]+)":/g);
  if (keys) {
    keys.forEach(k => lazyKeys.add(k.slice(1, -1))); // remove quotes and colon
  }
}
console.log('LazyComponents count:', lazyKeys.size);

// Load registry via require (need to use ts-node or just parse the file)
// Let's parse the registry.ts file directly
const registryContent = fs.readFileSync('src/domains/calculator/registry.ts', 'utf8');

// This is complex - let's use the already-working tsx script approach instead
// I'll create a new tsx script that uses the imports
