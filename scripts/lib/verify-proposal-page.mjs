import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
export async function verifyProposalPage({ origin, slug, id, commit, deploymentId, bypass, accessUrl, dir = 'artifacts/proposal-verification' }) {
await mkdir(dir, { recursive: true });
const browser = await chromium.launch();
const report = { id, commit, deploymentId, slug, origin, checks: [], verified: false };
try {
  // Bypass header is sent exclusively to the pinned deployment origin, never to assets/third parties.
  const context = await browser.newContext();
  if (bypass) await context.route('**/*', async route => {
    const request = route.request();
    if (new URL(request.url()).origin === origin) await route.continue({ headers: { ...request.headers(), ...(bypass && { 'x-vercel-protection-bypass': bypass }) } });
    else await route.continue();
  });
  const page = await context.newPage();
  if (accessUrl) { assert.equal(new URL(accessUrl).origin, origin); await page.goto(accessUrl, { waitUntil: 'domcontentloaded' }); }
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const http = await page.goto(`${origin}/${slug}`, { waitUntil: 'domcontentloaded' });
    assert.equal(http.status(), 200);
    assert.match(await page.locator('meta[name=robots]').getAttribute('content'), /noindex.*nofollow/);
    assert.match((await http.allHeaders())['x-robots-tag'], /noindex.*nofollow/);
    const wrapper = page.locator(`[data-flight-proposal="${slug}"]`);
    assert.equal(await wrapper.count(), 1);
    assert.match(await wrapper.innerText(), /Proposta Flight P\.R\./);
    assert.match(await wrapper.getAttribute('data-proposal-digest'), /^[a-f0-9]{64}$/);
    const iframe = page.locator('iframe'); await iframe.waitFor();
    assert.equal(await iframe.getAttribute('sandbox'), 'allow-scripts');
    const frame = page.frameLocator('iframe');
    await frame.locator('[data-proposal-content]').waitFor();
    await frame.locator('[data-proposal-content] > *').first().waitFor({ state: 'visible' });
    await page.waitForTimeout(1000);
    const state = await frame.locator('[data-proposal-content]').evaluate(async root => {
      const images = [...root.querySelectorAll('img')];
      for (const img of images) { img.loading = 'eager'; try { await img.decode(); } catch { /* The assertion below reports failed images with their URL. */ } }
      return { images: images.map(img => ({ src: img.currentSrc || img.src, ok: img.complete && img.naturalWidth > 0 })), width: root.scrollWidth, viewport: innerWidth };
    });
    assert(state.images.every(img => img.ok), `Broken images: ${JSON.stringify(state.images.filter(img => !img.ok))}`);
    assert(state.width <= state.viewport + 2, 'Horizontal overflow on proposal');
    await page.screenshot({ path: `${dir}/${viewport.width}-hero.png`, fullPage: true });
    const links = frame.locator('[data-proposal-content] a[href^="#"]');
    for (let i = 0; i < Math.min(await links.count(), 12); i++) {
      const link = links.nth(i), href = await link.getAttribute('href');
      if (href.length <= 1) continue;
      assert(await frame.locator(`[id="${href.slice(1)}"]`).count(), `Missing navigation target ${href}`);
      if (await link.isVisible()) { await link.click(); assert.equal(new URL(page.url()).pathname, `/${slug}`); }
    }
    await frame.locator('[data-proposal-content]').evaluate(root => {
      const form = document.createElement('form'); form.method = 'POST'; root.appendChild(form); form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); form.remove();
    });
    await frame.getByRole('status').filter({ hasText: 'nessuna richiesta' }).waitFor();
    await frame.getByRole('button', { name: 'Chiudi avviso' }).click();
    const details = frame.locator('[data-proposal-content] details');
    if (await details.count()) { await details.first().locator('summary').click(); assert.equal(await details.first().getAttribute('open'), ''); }
    await page.screenshot({ path: `${dir}/${viewport.width}.png`, fullPage: true });
    report.checks.push({ viewport, images: state.images.length, internalLinks: await links.count(), robots: true, sandbox: true, demoSubmitIntercepted: true, noOverflow: true });
  }
  assert.deepEqual(errors, [], `Browser errors: ${errors.join('; ')}`);
  report.verified = true;
} finally {
  await writeFile(`${dir}/report.json`, JSON.stringify(report, null, 2));
  await browser.close();
}

return report;
}
