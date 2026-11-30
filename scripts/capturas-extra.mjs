import { chromium, devices } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const out = '../logitrack-evidencias/';
const b = await chromium.launch({ channel: 'msedge' });
const desk = await b.newPage({ viewport: { width: 1100, height: 700 } });
for (const n of ['inicial', 'final']) {
  await desk.goto(pathToFileURL(resolve(out + `lh-${n}.report.html`)).href, { waitUntil: 'load' });
  await desk.waitForTimeout(1500);
  await desk.screenshot({ path: `${out}lh-${n}.png` });
}
const mob = await b.newContext({ ...devices['Pixel 7'] });
const p = await mob.newPage();
for (const [u, f] of [['https://logitrack-express-di.vercel.app/', 'vercel'], ['http://localhost:8090/', 'docker-nginx'], ['http://logitrack-web.s3-website.localhost.localstack.cloud:4566/', 'localstack-s3']]) {
  await p.goto(u, { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}${f}.png` });
}
await b.close();
