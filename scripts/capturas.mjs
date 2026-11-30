// Capturas en emulación móvil (Pixel 7) + registro de consola. Uso: node scripts/capturas.mjs <url> <prefijo>
import { chromium, devices } from 'playwright';
const [url = 'http://localhost:8103', pre = 'v1'] = process.argv.slice(2);
const out = '../logitrack-evidencias/';
const browser = await chromium.launch({ channel: 'msedge' });
const ctx = await browser.newContext({ ...devices['Pixel 7'] });
const page = await ctx.newPage();
const consola = [];
page.on('console', (m) => consola.push(`[${m.type()}] ${m.text()}`));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.screenshot({ path: `${out}${pre}-lista.png` });
// Acción: inspeccionar el primer paquete en tránsito
await page.locator('app-package-card ion-button').first().click();
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}${pre}-tras-inspeccionar.png` });
// Búsqueda en tiempo real
await page.locator('ion-searchbar input').fill('G7');
await page.waitForTimeout(600);
await page.screenshot({ path: `${out}${pre}-busqueda.png` });
await page.locator('ion-searchbar input').fill('ZZZZ');
await page.waitForTimeout(600);
await page.screenshot({ path: `${out}${pre}-vacio.png` });
console.log('CONSOLA:\n' + (consola.join('\n') || '(sin mensajes)'));
await browser.close();
