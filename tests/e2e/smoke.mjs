// Local smoke test: loads the built extension in Chrome for Testing, serves a
// SYNTHETIC page at www.youtube.com (no real network), and checks that the skin,
// shell and player bridge work together. It does not prove anything about the
// live YouTube site; see docs/FINDINGS.md for that checklist.
//
// Usage: npm run build && node tests/e2e/smoke.mjs [screenshot-dir]
// Needs: Playwright (npm i -D playwright) and a Chromium that allows --load-extension.
import { chromium } from 'playwright';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';

const root = resolve(import.meta.dirname, '../..');
const extension = join(root, '.output/chrome-mv3');
const fixture = readFileSync(join(root, 'tests/e2e/fixture.html'), 'utf8');
const shots = process.argv[2] ?? null;

// A solid-colour PNG for fake thumbnails, built without any image library.
function png(w, h, [r, g, b]) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const x of buf) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const rows = [];
  for (let y = 0; y < h; y++) {
    const row = Buffer.alloc(1 + w * 3);
    for (let x = 0; x < w; x++) {
      const t = (x + y) / (w + h);
      row[1 + x * 3] = Math.round(r * (0.55 + 0.45 * t));
      row[2 + x * 3] = Math.round(g * (0.55 + 0.45 * t));
      row[3 + x * 3] = Math.round(b * (0.55 + 0.45 * t));
    }
    rows.push(row);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
const palette = [[120, 70, 160], [40, 110, 150], [170, 90, 60], [60, 140, 110], [150, 60, 90], [90, 90, 160], [160, 130, 60], [70, 120, 70]];

const failures = [];
const check = (ok, message) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${message}`);
  if (!ok) failures.push(message);
};

const context = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'qnook-')), {
  executablePath: process.env.CHROME_PATH || undefined,
  headless: true,
  viewport: { width: 1440, height: 900 },
  args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
});

await context.route('https://www.youtube.com/**', (route) =>
  route.fulfill({ status: 200, contentType: 'text/html', body: fixture }),
);
await context.route('https://yt3.ggpht.com/**', (route) =>
  route.fulfill({ status: 200, contentType: 'image/png', body: png(240, 240, [200, 120, 160]) }),
);
await context.route('https://i.ytimg.com/**', (route) => {
  const n = Number(route.request().url().match(/testvideo(\d\d)/)?.[1] ?? 0);
  route.fulfill({ status: 200, contentType: 'image/png', body: png(320, 180, palette[n % palette.length]) });
});

const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto('https://www.youtube.com/');
await page.waitForTimeout(2500);

const html = await page.evaluate(() => ({
  qnook: document.documentElement.getAttribute('data-qnook'),
  skin: document.documentElement.getAttribute('data-qnook-skin'),
  cards: document.documentElement.getAttribute('data-qnook-cards'),
  page: document.documentElement.getAttribute('data-qnook-page'),
  bar: document.documentElement.getAttribute('data-qnook-bar'),
  panel: document.documentElement.getAttribute('data-qnook-panel'),
  shells: document.querySelectorAll('#qnook-shell').length,
  bg: getComputedStyle(document.body).backgroundColor,
  font: getComputedStyle(document.querySelector('#video-title')).fontFamily,
}));
check(html.qnook === 'on' && html.skin === 'grove-1' && html.cards === 'square', `skin attributes set on <html> (${html.skin}, ${html.cards})`);
check(html.page === 'home', `page type detected (${html.page})`);
check(html.bar === 'on', 'player bar switched on');
check(html.panel === 'open', 'queue panel opens on a wide window');
check(html.shells === 1, 'exactly one shell mounted');
check(html.bg === 'rgb(0, 0, 0)', `page background is the Grove colour (${html.bg})`);
check(html.font.includes('Figtree'), 'Figtree applied to YouTube text');

const thumbShape = () =>
  page.evaluate(() =>
    [...document.querySelectorAll('ytd-rich-item-renderer :is(ytd-thumbnail, yt-thumbnail-view-model)')].map((t) => {
      const r = t.getBoundingClientRect();
      return Math.round((r.width / r.height) * 100) / 100;
    }),
  );
const ratios = await thumbShape();
check(ratios.length > 0 && ratios.every((r) => Math.abs(r - 1) < 0.02), `square cards: every thumbnail is 1:1 (${[...new Set(ratios)].join(', ')})`);
const firstRow = await page.evaluate(() => {
  const items = [...document.querySelectorAll('ytd-rich-item-renderer')];
  const top = items[0].getBoundingClientRect().top;
  return items.filter((i) => Math.abs(i.getBoundingClientRect().top - top) < 2).length;
});
check(firstRow >= 4, `square cards: ${firstRow} cards in the first row`);
const avatarHidden = await page.evaluate(() => getComputedStyle(document.querySelector('#avatar-container')).display === 'none');
check(avatarHidden, 'square cards: channel avatar hidden');
await page.hover('ytd-rich-item-renderer:nth-child(2)');
await page.waitForTimeout(400);
const hover = await page.evaluate(() => {
  const t = document.querySelector('ytd-rich-item-renderer:nth-child(2) :is(ytd-thumbnail, yt-thumbnail-view-model)');
  const after = getComputedStyle(t, '::after');
  return { opacity: after.opacity, bg: after.backgroundColor };
});
check(hover.opacity === '1' && hover.bg === 'rgb(46, 219, 127)', `hovered card shows the green play button (${hover.opacity}, ${hover.bg})`);
if (shots) await page.screenshot({ path: join(shots, 'home-hover-1440.png') });
await page.mouse.move(700, 20);
await page.waitForTimeout(300);

// The shadow root is closed, so drive the bar with the keyboard and screen coordinates.
const bar = { y: 900 - 44 };
await page.mouse.click(720, bar.y - 12); // play/pause sits in the centre column
await page.waitForTimeout(600);
const mainPlayer = () => document.querySelector('ytd-watch-flexy #movie_player').getPlayerState();
const paused = await page.evaluate(mainPlayer);
check(paused === 2, 'play/pause button paused the fake player through the bridge');
await page.mouse.click(720, bar.y - 12);
await page.waitForTimeout(600);
const playing = await page.evaluate(mainPlayer);
check(playing === 1, 'play/pause button resumed it (and the bridge ignored the hover-preview player)');

if (shots) await page.screenshot({ path: join(shots, 'home-1440.png') });

await page.setViewportSize({ width: 1100, height: 800 });
await page.waitForTimeout(400);
const narrowPanel = await page.evaluate(() => document.documentElement.getAttribute('data-qnook-panel'));
check(narrowPanel === 'closed', 'queue panel closes automatically below 1200 px');
if (shots) await page.screenshot({ path: join(shots, 'home-1100.png') });

// Turning Qnook off in the popup must remove every trace without a reload.
// Chrome derives an unpacked extension's id from its absolute path.
const extId = [...createHash('sha256').update(extension).digest('hex').slice(0, 32)]
  .map((c) => String.fromCharCode(97 + parseInt(c, 16)))
  .join('');
const popup = await context.newPage();
await popup.goto(`chrome-extension://${extId}/popup.html`);
await popup.waitForSelector('#enabled');
await popup.setViewportSize({ width: 360, height: 900 });
// Theme and colour inputs are visually hidden behind their swatches; choose them like a click would.
const pick = (selector) => popup.locator(selector).evaluate((el) => el.click());
if (shots) await popup.screenshot({ path: join(shots, 'popup.png'), fullPage: true });
await popup.click('label.switch-row');
await page.waitForTimeout(500);
const off = await page.evaluate(() => ({
  attrs: [...document.documentElement.attributes].map((a) => a.name).filter((n) => n.startsWith('data-qnook')),
  shells: document.querySelectorAll('#qnook-shell').length,
  bg: getComputedStyle(document.body).backgroundColor,
}));
check(off.attrs.length === 0 && off.shells === 0, `switching off removes attributes and shell (${off.attrs.join(',') || 'none left'})`);
check(off.bg === 'rgb(15, 15, 15)', `page returns to its own background (${off.bg})`);
await popup.click('label.switch-row');
await page.waitForTimeout(500);
const back = await page.evaluate(() => document.querySelectorAll('#qnook-shell').length);
check(back === 1, 'switching back on restores exactly one shell');
await popup.click('input[name="cardShape"][value="wide"]');
await page.waitForTimeout(500);
const wide = await thumbShape();
check(wide.every((r) => Math.abs(r - 16 / 9) < 0.05), `wide cards: thumbnails back to 16:9 (${[...new Set(wide)].join(', ')})`);
await pick('input[name="skin"][value="dusk-1"]');
await page.waitForTimeout(400);
const duskBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
check(duskBg === 'rgb(10, 10, 12)', `switching to the Dusk skin works without a reload (${duskBg})`);
if (shots) await page.screenshot({ path: join(shots, 'home-dusk-wide.png') });
await pick('input[name="skin"][value="grove-1"]');
await popup.click('input[name="cardShape"][value="square"]');
await page.waitForTimeout(300);

// Accent colours: a preset, a custom colour, and back to the theme's own.
const accentState = () =>
  page.evaluate(() => {
    const t = document.querySelector('ytd-rich-item-renderer :is(ytd-thumbnail, yt-thumbnail-view-model)');
    return {
      inline: document.documentElement.style.getPropertyValue('--qn-accent'),
      text: getComputedStyle(document.documentElement).getPropertyValue('--qn-accent-text').trim(),
      cardButton: getComputedStyle(t, '::after').backgroundColor,
    };
  });
await pick('input[name="accent"][value="#ff5c8a"]');
await page.waitForTimeout(400);
let acc = await accentState();
check(acc.inline === '#ff5c8a' && acc.cardButton === 'rgb(255, 92, 138)', `Pink accent applied to the page (${acc.inline}, ${acc.cardButton})`);
if (shots) await popup.screenshot({ path: join(shots, 'popup-themes.png'), fullPage: true });
await popup.locator('input.picker').evaluate((el) => {
  el.value = '#1a237e';
  el.dispatchEvent(new Event('input', { bubbles: true }));
});
await page.waitForTimeout(700);
acc = await accentState();
check(acc.inline === '#1a237e', `custom accent applied (${acc.inline})`);
check(acc.text !== '#1a237e' && acc.text.length === 7, `dark custom accent gets a lighter readable text colour (${acc.text})`);
await pick('input[name="accent"][value="theme"]');
await page.waitForTimeout(400);
acc = await accentState();
check(acc.inline === '' && acc.cardButton === 'rgb(46, 219, 127)', `theme default removes the custom accent (${acc.cardButton})`);

// Every theme applies without a reload; screenshots for review.
for (const [id, bg] of [['midnight-1', 'rgb(5, 7, 13)'], ['velvet-1', 'rgb(11, 6, 8)'], ['daylight-1', 'rgb(233, 233, 236)'], ['grove-1', 'rgb(0, 0, 0)']]) {
  await pick(`input[name="skin"][value="${id}"]`);
  await page.waitForTimeout(400);
  const got = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check(got === bg, `${id} theme applies (${got})`);
  if (shots && id !== 'grove-1') await page.screenshot({ path: join(shots, `theme-${id}.png`) });
}
await page.waitForTimeout(400);
await popup.close();

// YouTube stops its player (as after leaving a watch page): the bar must keep the
// last video and its time, and play must reopen it at that time.
await page.evaluate(() => window.__stopPlayer());
await page.waitForTimeout(1500);
if (shots) await page.screenshot({ path: join(shots, 'stopped-resume.png') });
{
  const vp = page.viewportSize();
  await page.mouse.click(vp.width / 2, vp.height - 56); // play button, centre of the bar
}
await page.waitForURL(/testvideo03/, { timeout: 5000 }).catch(() => {});
check(/watch\?v=testvideo03/.test(page.url()), `play on a stopped player reopens the last video (${page.url()})`);

// Watch page: the side panel opens in its now playing view and replaces YouTube's up-next column.
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(3000);
const watch = await page.evaluate(() => ({
  page: document.documentElement.getAttribute('data-qnook-page'),
  kind: document.documentElement.getAttribute('data-qnook-watch'),
  panel: document.documentElement.getAttribute('data-qnook-panel'),
  secondary: getComputedStyle(document.querySelector('ytd-watch-flexy #secondary')).display,
}));
check(watch.page === 'watch' && watch.kind === 'video', `watch page detected as a single video (${watch.page}, ${watch.kind})`);
check(watch.panel === 'open', 'side panel opens on the watch page');
check(watch.secondary === 'none', `YouTube's up-next column is hidden while the side panel is open (${watch.secondary})`);
if (shots) await page.screenshot({ path: join(shots, 'watch-now-view.png') });
await page.goto('https://www.youtube.com/');
await page.waitForTimeout(1500);

// A forged command from the page must be ignored without errors.
await page.evaluate(() => window.postMessage({ ns: 'qnook/1', to: 'main', command: { type: 'eval', code: '1' } }, location.origin));
await page.waitForTimeout(300);
check(errors.length === 0, `no page errors (${errors.join(' | ') || 'none'})`);

await context.close();
if (failures.length) {
  console.error(`\n${failures.length} check(s) failed`);
  process.exit(1);
}
console.log('\nAll smoke checks passed');
