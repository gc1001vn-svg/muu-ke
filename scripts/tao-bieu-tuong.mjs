// Tạo biểu tượng PNG từ public/favicon.svg bằng Chromium có sẵn (Playwright).
// Chạy: npm run icons — chỉ cần chạy lại khi đổi favicon.svg.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
// Playwright cài sẵn toàn máy (không nằm trong dự án).
const goc = execSync('npm root -g').toString().trim();
const { chromium } = createRequire(goc + '/')('playwright');
import { readFileSync } from 'node:fs';

const svg = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8');
const ra = [
  ['icon-192.png', 192, 1],
  ['icon-512.png', 512, 1],
  ['apple-touch-icon.png', 180, 1],
  ['icon-maskable-512.png', 512, 0.8], // chừa lề để Android cắt tròn không mất hình
];
const trinh = await chromium.launch();
const trang = await trinh.newPage();
for (const [ten, co, ty] of ra) {
  await trang.setViewportSize({ width: co, height: co });
  const trong = Math.round(co * ty);
  await trang.setContent(
    `<body style="margin:0;background:#0f1115;display:flex;align-items:center;justify-content:center;width:${co}px;height:${co}px">` +
      svg.replace('<svg ', `<svg width="${trong}" height="${trong}" `) + '</body>',
  );
  await trang.screenshot({ path: new URL(`../public/${ten}`, import.meta.url).pathname });
  console.log('đã tạo', ten);
}
await trinh.close();
