import { chromium } from "playwright";

const BASE = "http://localhost:3099";
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext()).newPage();

// 1. jwt-generator
await page.goto(`${BASE}/developers/jwt-generator`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.locator("textarea").first().fill('{ "sub": "user-1042", "role": "admin", "exp": 1798761600 }');
await page.waitForTimeout(300);
console.log("jwt-generator:", await page.locator("pre").first().innerText());

// 2. jwt-decoder
await page.goto(`${BASE}/developers/jwt-decoder`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.locator("textarea").first().fill("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkphbmUgRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.1VAmegkQOBsQ-iSZU96z6c8NY7QR9OhhYWYHwHTeGT4");
await page.waitForTimeout(300);
console.log("jwt-decoder:", (await page.locator("pre").first().innerText()).slice(0, 180));

// 3. regex-tester
await page.goto(`${BASE}/developers/regex-tester`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.locator("main input, input").first().fill("order (\\d+)");
await page.locator("textarea").first().fill("order 1042 shipped, order 2077 pending");
await page.waitForTimeout(300);
console.log("regex-tester:", await page.locator("pre").first().innerText());

// 4. hash-generator
await page.goto(`${BASE}/developers/hash-generator`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.locator("textarea").first().fill("hello world");
await page.waitForTimeout(300);
console.log("hash-generator:", await page.locator("pre").first().innerText());

// 5. hmac-generator
await page.goto(`${BASE}/developers/hmac-generator`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.locator("input").first().fill("key");
await page.locator("textarea").first().fill("The quick brown fox jumps over the lazy dog");
await page.waitForTimeout(300);
console.log("hmac-generator:", await page.locator("pre").first().innerText());

// 6. bcrypt-generator
await page.goto(`${BASE}/developers/bcrypt-generator`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.locator("textarea").first().fill("my secret password");
await page.waitForTimeout(400);
console.log("bcrypt-generator:", await page.locator("pre").first().innerText());

await browser.close();
