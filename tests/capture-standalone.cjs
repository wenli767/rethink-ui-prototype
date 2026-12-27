// Standalone-only capture path. Navigation follows tests/fidelity.cjs.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');

const html = 'rethink-standalone.html';
const url = pathToFileURL(path.resolve(html)).href;
const output = process.env.CAPTURES || 'verification/captures';
const expected = fs.readdirSync('reference/captures')
  .filter(name => name.endsWith('.webp')).map(name => name.slice(0, -5)).sort();
const viewport = { width: 390, height: 780 };
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

async function capture() {
  assert.equal(expected.length, 26, 'Review reference coverage when the capture set changes');
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const issues = [];
  const saved = new Set();
  const supplemental = [];
  try {
    const page = await browser.newPage({
      viewport, hasTouch: true, serviceWorkers: 'block', timezoneId: 'UTC', locale: 'en-US',
    });
    page.setDefaultTimeout(8000);
    page.on('pageerror', e => issues.push(e.message));
    page.on('requestfailed', request => issues.push('Failed resource: ' + request.url().slice(0, 100)));
    await page.route('**/*', route => {
      if (route.request().url() === url) return route.continue();
      issues.push('Unexpected external resource: ' + route.request().resourceType());
      return route.abort();
    });
    await page.clock.install({ time: new Date('2026-01-02T11:55:00Z') });
    await page.goto(url);
    await page.clock.pauseAt(new Date('2026-01-02T12:00:00Z'));
    const button = name => page.getByRole('button', { name, exact: typeof name === 'string' }).first();
    const tap = name => button(name).click();
    const click = text => page.getByText(text, { exact: true }).filter({ visible: true }).first().click();
    const back = () => page.keyboard.press('Escape');
    async function scenario(name) {
      await page.keyboard.press('Control+Shift+d');
      await tap(name);
      await page.clock.fastForward(3500);
      await page.clock.runFor(300);
    }
    async function shot(name) {
      assert(expected.includes(name) && !saved.has(name), 'Unexpected or duplicate capture: ' + name);
      await page.clock.runFor(350);
      await page.evaluate(async () => {
        await document.fonts.ready;
        if (![...document.fonts].some(f => f.family.includes('Roboto') && f.status === 'loaded'))
          throw Error('Embedded Roboto failed to load');
        if ([...document.images].some(img => !img.complete || !img.naturalWidth))
          throw Error('Incomplete image');
      });
      assert.deepEqual(issues, []);
      await page.screenshot({ path: path.join(output, name + '.png'), animations: 'disabled' });
      saved.add(name);
      console.log(name);
    }
    async function extraShot(name) {
      assert(!expected.includes(name) && !supplemental.includes(name), 'Unexpected or duplicate supplemental capture: ' + name);
      await page.clock.runFor(350);
      await page.evaluate(async () => {
        await document.fonts.ready;
        if (![...document.fonts].some(f => f.family.includes('Roboto') && f.status === 'loaded'))
          throw Error('Embedded Roboto failed to load');
        if ([...document.images].some(img => !img.complete || !img.naturalWidth))
          throw Error('Incomplete image');
      });
      assert.deepEqual(issues, []);
      await page.screenshot({ path: path.join(output, name + '.png'), animations: 'disabled' });
      supplemental.push(name);
      console.log(name + ' (supplemental)');
    }

    await scenario('capturedHome');
    await page.getByText('PROTECTED WITH RPN', { exact: true }).first().waitFor();
    await shot('home-allowed');
    await tap('Blocked');
    await shot('home-blocked');
    await tap('Pause');
    await button('Resume protection').waitFor();
    await shot('home-paused');
    await tap('Resume protection');
    await scenario('running');
    await tap('STOP');
    await page.getByText('NOT PROTECTED', { exact: true }).first().waitFor();
    await shot('home-stopped');
    await scenario('alternateHome');
    await shot('home-allowed-alt');
    await scenario('capturedHome');
    await tap('Protection modes');
    await shot('home-mode');
    await back();
    await page.getByRole('img', { name: /Activity grid/ }).click({ position: { x: 313, y: 86 } });
    await shot('home-interval');
    await back();
    await tap(/Blocked/);
    await button('Allow (15 min)').waitFor();
    await shot('blocked-apps');
    await tap(/Domains \(/);
    await shot('blocked-domains');
    await back();

    await tap('Configure');
    await shot('configure');
    const sections = {
      Apps: 'apps', Firewall: 'firewall', DNS: 'dns', Proxy: 'proxy',
      'Anti-censorship': 'anti-censorship', Network: 'network', Settings: 'settings', Logs: 'logs-network',
    };
    for (const [label, name] of Object.entries(sections)) {
      await click(label);
      await shot(name);
      if (label === 'Firewall') {
        await click('Universal firewall rules');
        await shot('firewall-universal');
        await back();
      }
      if (label === 'DNS') {
        await click('Rethink DNS');
        await click('Add server');
        await shot('dns-blocklists');
        await back();
        await back();
      }
      await back();
    }
    await tap('Stats');
    await shot('stats');
    const statsScroller = page.locator('main .rethink-scroll:visible').first();
    async function scrollStatsTo(heading) {
      const target = page.getByText(heading, { exact: true }).first();
      await target.waitFor();
      await target.evaluate(el => {
        const scroller = el.closest('.rethink-scroll');
        if (!scroller) throw Error('Missing stats scroller');
        scroller.scrollTop += el.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 8;
      });
    }
    await scrollStatsTo('Most Contacted Countries');
    await extraShot('stats-countries');
    await scrollStatsTo('Most Contacted Domains');
    await extraShot('stats-domains');
    await statsScroller.evaluate(el => { el.scrollTop = el.scrollHeight; });
    await extraShot('stats-bottom');
    const statsDelta = await statsScroller.evaluate(el => {
      el.scrollTop = 0;
      return Math.max(0, el.scrollHeight - el.clientHeight);
    });
    if (statsDelta > 0) {
      try {
        await page.setViewportSize({ width: viewport.width, height: viewport.height + statsDelta });
        await extraShot('stats-full');
      } finally {
        await page.setViewportSize(viewport);
      }
    }
    await tap('About');
    await shot('about');
    // The Android dashboard reference is the full-screen Home card destination.
    await tap('Home');
    await button(/RPN.*ACTIVE.*IDLE/i).tap();
    const nav = page.getByRole('navigation', { name: 'Root navigation' });
    assert.equal(await nav.count(), 0);
    await shot('rpn-dashboard');
    await tap(/Mexico idle/i);
    await shot('rpn-location');
    await back();
    await tap('RPN account');
    await shot('rpn-account');
    await scenario('playAccount');
    await tap('RPN');
    await tap('RPN account');
    await click('Manage Purchase');
    await page.getByText('Manage on Google Play', { exact: true }).first().waitFor();
    await shot('rpn-purchase');

    // A tab visit must retain navigation, including after returning from details.
    const selected = name => nav.locator('[aria-current="page"]').getByText(name, { exact: true }).waitFor();
    await back();
    await back();
    await selected('RPN');
    await nav.getByRole('button', { name: 'Home' }).tap();
    await selected('Home');
    await scenario('expired');
    await button('RPN').tap();
    await selected('RPN');
    await button('RPN account').waitFor();
    await back();
    await selected('Home');

    // Reproduce a v4 session that saved RPN and ensure reload preserves the simulation.
    await scenario('capturedHome');
    await button('RPN').tap();
    await selected('RPN');
    await extraShot('rpn-tab');
    await page.evaluate(() => {
      const key = 'rethink_ui_proto_v1';
      const saved = JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify({ ...saved, rootTab: 'rpn' }));
    });
    await page.reload();
    await selected('Home');
    await page.getByText('PROTECTED WITH RPN', { exact: true }).first().waitFor();

    assert.deepEqual(issues, []);
    assert.deepEqual([...saved].sort(), expected);
    const manifest = {
      sourceCommit: process.env.GITHUB_SHA || git('rev-parse', 'HEAD'),
      standaloneBlob: git('hash-object', html), viewport,
      chromium: browser.version(),
      captures: expected.map(name => name + '.png'),
      supplementalCaptures: supplemental.map(name => name + '.png'),
    };
    fs.writeFileSync(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  } finally {
    await browser.close();
  }
}

capture().catch(error => { console.error(error); process.exitCode = 1; });
