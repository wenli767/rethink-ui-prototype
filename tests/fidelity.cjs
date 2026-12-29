// Run with Playwright installed after npm run build. Exercise only the standalone HTML.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');

// Installed Android preview must retain OS-controlled system bars, not request immersive fullscreen.
const manifest = JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname, '../public/manifest.webmanifest'), 'utf8'));
assert.equal(manifest.display, 'standalone');
assert.ok(!manifest.display_override?.includes('fullscreen'), 'Do not override standalone with fullscreen');

(async () => {
  const origin = pathToFileURL(require('node:path').resolve(process.env.RETHINK_STANDALONE || 'rethink-standalone.html')).href;
  let browser;
  try {
    browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH || undefined });
    const p = await browser.newPage({viewport:{width:390,height:780},hasTouch:true,serviceWorkers:'block'});
    const issues = [];
    p.setDefaultTimeout(3200);
    p.on('pageerror',error=>issues.push(error.message));
    await p.route('**/*', route=>{
      const url = new URL(route.request().url());
      if(url.href===origin) return route.continue();
      issues.push('Unexpected request '+url.origin);
      return route.abort();
    });
    await p.clock.install({time:new Date('2026-01-02T11:55:00Z')});
    await p.goto(origin);
    await p.clock.pauseAt(new Date('2026-01-02T12:00:00Z'));
    const txt = value=>p.getByText(value,{exact:true}).filter({visible:true}).first();
    const btn = name=>p.getByRole('button',{name,exact:true}).first();
    const activeView = ()=>p.locator('main > div:visible').last();
    const back = ()=>p.keyboard.press('Escape');
    const cdp = await p.context().newCDPSession(p);
    const swipeBack = async () => {
      for (const [type,x] of [['touchStart',4],['touchMove',90],['touchEnd',0]]) {
        await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:400}]:[]});
      }
    };
    const demo = ()=>p.keyboard.press('Control+Shift+d');
    const state = ()=>p.evaluate(()=>JSON.parse(localStorage.getItem('rethink_ui_proto_v1')).state);
    const scenario = async name=>{
      await demo();
      await btn(name).click();
      await p.clock.fastForward(3500);
      await p.clock.runFor(300);
    };
    const settle = async name=>{
      await p.evaluate(()=>document.fonts.ready);
      await p.clock.runFor(280);
      console.log(name);
    };
    const expectText = async value=>txt(value).waitFor({state:'visible'});
    const click = async value=>txt(value).click();
    const tap = async value=>btn(value).click();
    await scenario('capturedHome');
    await demo();
    assert.match(await p.getByLabel('Launch diagnostics').innerText(), /Launch: browser.*CSS px.*Text 100%/);
    await back();
    const counts = ()=>p.locator('button:visible').filter({hasText:/ACTIVE.*IDLE.*FAILING.*STOPPED/i}).first().innerText();
    assert.match((await counts()).replace(/\s/g,''), /RPN1ACTIVE1IDLE0FAILING0STOPPED/i);
    const category = name => p.getByRole('group',{name:'Activity category'}).getByRole('button',{name:new RegExp(`^${name}(,|$)`)});
    const rows = activeView().locator('.activity-row:visible');
    const toggle = async name => category(name).click();
    await settle('home-blocked');
    assert.equal(await btn('Blocked').getAttribute('aria-pressed'),'true');
    await tap('Allowed');
    await settle('home-allowed');
    await tap('Blocked');
    await tap('Pause');
    await settle('home-paused');
    const before = (await state()).secondsRemaining;
    await tap('Add 1 minute');
    assert.equal((await state()).secondsRemaining,before+60);
    await tap('Subtract 1 minute');
    assert.equal((await state()).secondsRemaining,before);
    await btn('Add 1 minute').hover();
    await p.mouse.down();
    await p.clock.runFor(1080);
    await p.mouse.up();
    const held = (await state()).secondsRemaining;
    assert.equal(held,before+119);
    await p.clock.runFor(1000);
    assert.equal((await state()).secondsRemaining,held-1);
    await tap('Resume protection');
    await expectText('PROTECTED BY RPN');
    assert.equal((await state()).hasTunnel,true);
    await demo();
    await p.getByLabel('RPN mx').selectOption('failing');
    await back();
    assert.match((await counts()).replace(/\s/g,''), /1ACTIVE0IDLE1FAILING/i);
    await tap('RPN');
    await p.getByRole('button',{name:/Mexico failing/i}).click();
    await expectText('failing');
    await back(); await back();
    await scenario('capturedHome');
    assert.match((await counts()).replace(/\s/g,''), /1ACTIVE1IDLE/i);
    await scenario('paused');
    await p.clock.fastForward(901000);
    await expectText(/^PROTECTED(?: BY .+)?$/);
    await scenario('noTunnel');
    await tap('Pause');
    await expectText('Cannot pause: Rethink not active');
    await scenario('running');
    await expectText('WireGuard');
    await p.locator('.home-apps').click();
    const search=activeView().getByPlaceholder('Search apps by uid, name').filter({visible:true}).first();
    await search.fill('Reader');
    await click('Reader');
    await tap('Back');
    assert.equal(await search.inputValue(),'Reader');
    await search.fill('');
    const list=p.locator('main .rethink-scroll:visible').last();
    const scroll=await list.evaluate(el=>{el.scrollTop=190;return el.scrollTop});
    assert.ok(scroll>0);
    await click('Music');
    await back();
    assert.equal(await list.evaluate(el=>el.scrollTop),scroll);
    await back();
    await tap('Stop');
    await settle('home-stopped');
    await expectText('NOT PROTECTED');
    await p.clock.runFor(400);
    await tap('Start');
    await expectText(/^PROTECTED(?: BY .+)?$/);
    await scenario('lockdown');
    await tap('Stop');
    await tap('Cancel');
    await expectText(/^PROTECTED(?: BY .+)?$/);
    await scenario('vpnConflict');
    await tap('Start');
    await expectText('Disable Always-on VPN');
    await tap('Cancel');
    await scenario('permissionChain');
    await tap('Start');
    await tap('Deny');
    assert.equal((await state()).service,'stopped');
    await p.clock.runFor(400);
    await tap('Start');
    await tap('Grant');
    await tap('Cancel');
    assert.equal((await state()).service,'stopped');
    await p.clock.runFor(400);
    await tap('Start');
    await tap('Allow');
    await expectText(/^PROTECTED(?: BY .+)?$/);
    await tap('Configure');
    await back();
    await expectText(/^PROTECTED(?: BY .+)?$/);
    await back();
    await tap('Reopen Rethink');
    await expectText(/^PROTECTED(?: BY .+)?$/);
    console.log('Home, Pause, navigation, RPN and permission checks passed');
    await scenario('alternateHome');
    await settle('home-allowed-alt');
    await scenario('capturedHome');
    const checkScrim = async theme => {
      const layers = await p.locator('[data-dismiss-layer]:visible').evaluateAll(nodes => nodes.map(el => ({
        color: getComputedStyle(el).backgroundColor,
        covers: el.offsetWidth === innerWidth && el.offsetHeight === innerHeight,
        inactive: !!el.closest('[inert]'),
      })));
      const alpha = {light:0.38, dark:0.62, black:0.72}[theme];
      assert.deepEqual(layers.at(-1),{color:`rgba(0, 0, 0, ${alpha})`,covers:true,inactive:false});
      for (const layer of layers.slice(0,-1)) {
        assert.ok(layer.inactive);
        assert.equal(layer.color,'rgba(0, 0, 0, 0)');
      }
      const panel = p.locator('[data-sheet]:visible [role=dialog]').last();
      assert.ok((await panel.boundingBox()).y >= 47);
      assert.ok(await panel.evaluate(el => el.contains(document.activeElement)));
    };
    await tap('Protection modes'); await settle('home-mode');
    await checkScrim('dark');
    assert.equal(await p.locator('[role=dialog]:visible button:disabled').count(),3); await back();
    await tap('Graph view');
    await activeView().locator('.activity-plot:visible').first().click();
    await tap('All activity · 24h charts');
    await p.getByRole('img',{name:/Activity grid/}).click({position:{x:313,y:86}});
    await settle('home-interval');
    await activeView().locator('button[aria-expanded=false]:visible').first().click();
    await activeView().locator('button[aria-expanded=true]:visible').first().click(); await tap('1 hr'); await tap('24 hr'); await back();
    await back();
    await back();
    await tap('List view');
    await toggle('Apps');
    await tap('Recently Blocked · 15 min');
    await settle('blocked-apps');
    const initial = (await state()).rules;
    const assist = activeView();
    await assist.getByText('Allow (15 min)',{exact:true}).filter({visible:true}).first().click(); await tap('Confirm allow'); await click('Revoke');
    assert.deepEqual((await state()).rules,initial);
    await p.getByRole('button',{name:/Domains \(/}).click(); await settle('blocked-domains');
    await activeView().getByPlaceholder('Filter domains or apps').filter({visible:true}).first().fill('tracker');
    await tap('Trust'); assert.equal((await state()).rules.length,initial.length+1);
    await tap('Undo'); assert.deepEqual((await state()).rules,initial);
    await back();
    await back();
    await tap('Configure');
    await settle('configure');
    for (const [label,image] of Object.entries({Apps:'apps',Firewall:'firewall',DNS:'dns',Proxy:'proxy','Anti-censorship':'anti-censorship',Network:'network',Settings:'settings',Logs:'logs-network'})) {
      await click(label); await settle(image);
      if(label==='Firewall'){ await click('Universal firewall rules'); await settle('firewall-universal'); await back(); }
      if(label==='DNS'){
        await p.getByRole('radio',{name:'Rethink DNS',exact:true}).click();
        await click('Max');
        assert.equal((await state()).preferences.rethinkBackend,'max');
        await click('Sky');
        assert.equal((await state()).preferences.rethinkBackend,'sky');
        await click('Add server');
        await settle('dns-blocklists');
        await back();
        await back();
      }
      if(label==='Anti-censorship'){
        await p.getByRole('radio',{name:'Technique TCP'}).click();
        assert.equal((await state()).preferences.antiCensorshipMode,'tcp');
        await p.getByRole('radio',{name:'Retry Always'}).click();
        assert.equal((await state()).preferences.antiCensorshipRetryStrategy,'afterSplit');
        await p.getByRole('radio',{name:'Technique None'}).click();
        assert.equal((await state()).preferences.antiCensorshipRetryStrategy,'never');
      }
      await back();
    }
    await tap('Stats'); await settle('stats');
    const donut = activeView().locator('.stats-insight-donut:visible').first();
    assert.equal(Math.round(await donut.evaluate(el=>el.getBoundingClientRect().width)),96);
    const statsHeader = activeView().locator('.stats-section-header:visible').first();
    const headerSpacing = await statsHeader.evaluate(el=>({
      top:getComputedStyle(el).paddingTop,
      bottom:getComputedStyle(el).paddingBottom
    }));
    assert.deepEqual(headerSpacing,{top:'20px',bottom:'0px'});
    const statsMap = p.getByRole('img',{name:'Most contacted countries'});
    await statsMap.scrollIntoViewIfNeeded();
    const statsMapBox = await statsMap.boundingBox();
    assert.ok(Math.abs(statsMapBox.height/statsMapBox.width - 790/2000) < 0.01);
    await tap('About'); await settle('about');
    await tap('Home');
    await p.getByRole('button', {name:/RPN.*ACTIVE.*IDLE/i}).click();
    await settle('rpn-dashboard');
    await p.getByRole('button',{name:/Mexico idle/i}).click();
    await settle('rpn-location');
    await btn('Back').waitFor();
    await swipeBack();
    await btn('RPN account').waitFor();
    await swipeBack();
    await expectText('PROTECTED BY RPN');
    await tap('RPN');
    await p.locator('nav [aria-current="page"]').getByText('RPN').waitFor();
    await tap('RPN account');await settle('rpn-account');
    await click('Manage Purchase');
    assert.equal(await txt('Manage on Google Play').count(),0);
    await scenario('playAccount');await tap('RPN');await tap('RPN account');
    await click('Manage Purchase');await settle('rpn-purchase');
    await click('Order History');await expectText('Server Order History');await back();
    await click('Manage on Google Play');await expectText('Simulated Play subscription settings');
    await back();await click('Run test');await expectText('Ping Test');


    await scenario('capturedHome');
    await tap('Configure'); await click('Apps');
    const appsInput = activeView().getByPlaceholder('Search apps by uid, name').filter({visible:true}).first();
    await tap('Filter apps'); await tap('system apps'); await back();
    await expectText('Chat');
    await tap('Filter apps'); await tap('user apps'); await tap('Apply');
    await appsInput.fill('Chat');
    const originalApps = (await state()).apps;
    await tap('Bulk Wi-Fi'); await tap('Cancel');
    assert.deepEqual((await state()).apps,originalApps);
    await tap('Bulk Wi-Fi'); await tap('Apply');
    assert.deepEqual((await state()).apps,originalApps.map(a=>a.name==='Chat'?{...a,wifi:false}:a));
    await tap('Chat Wi-Fi');
    assert.deepEqual((await state()).apps,originalApps);
    await p.keyboard.press('Alt+ArrowLeft');
    await click('Firewall'); await click('Universal firewall rules');
    const title = 'Block any app not in use';
    const ruleSwitch = p.getByRole('switch',{name:title});
    await tap(title); assert.equal(await ruleSwitch.getAttribute('aria-checked'),'false');
    await ruleSwitch.click(); assert.equal((await state()).globalPolicies.blockWhenUnused,true);
    await tap('Logs for '+title);
    assert.equal(await p.locator('input:visible').first().inputValue(),'rule:blockWhenUnused');
    const originalLogs = (await state()).history;
    await tap('Clear logs'); await back();
    assert.deepEqual((await state()).history,originalLogs);
    await tap('Clear logs'); await tap('Delete');
    assert.deepEqual((await state()).history,originalLogs.filter(h=>h.universalRule!=='blockWhenUnused'));
    await back();
    assert.ok(await btn('Logs for '+title).isDisabled());
    await back(); await back(); await click('Network');
    const prefs = (await state()).preferences;
    const stall = p.getByRole('switch').first();
    await stall.click();
    await tap('Restore default network settings'); await tap('Cancel');
    assert.equal((await state()).network.stallWhenOffline,true);
    await tap('Restore default network settings'); await tap('Restore');
    assert.equal((await state()).network.stallWhenOffline,false);
    assert.deepEqual((await state()).preferences,prefs);
    await back(); await tap('Stats');
    const map=p.getByRole('img',{name:'Most contacted countries'});
    await map.scrollIntoViewIfNeeded();
    assert.equal(await map.locator('g').count(),167);
    assert.ok(await map.locator('path[opacity]').count()>0);
    await settle('stats-map');
    await txt('Most Contacted Countries').locator('..').getByText('Show All').click();
    await expectText('Most Contacted Countries');
    await expectText('Period: 1h'); await back();
    await txt('Most Blocked IPs').locator('..').getByText('Show All').click();
    await expectText('Most Blocked IPs'); await back();
    console.log('Filter rollback, scoped changes, log counters, network reset, country map and Show All passed');
    await scenario('capturedHome'); await tap('Configure'); await click('DNS');
    await p.getByRole('radio',{name:'Rethink DNS',exact:true}).click();
    await click('Add server');
    const baseLists = (await state()).blocklists;
    await click('Malware'); await tap('Advanced');
    const firstTag = btn('Toggle ' + baseLists.find(b=>b.source==='remote' && b.group==='malware').name);
    assert.equal(await firstTag.getAttribute('aria-pressed'),'true');
    await firstTag.click();
    await tap('Simple');
    assert.equal(await txt('Malware').locator('xpath=ancestor::button').getAttribute('aria-pressed'),'false');
    await back(); await expectText('Save Changes'); await tap('Continue');
    // Footer Discard on a dirty editor reopens the confirmation; confirm it explicitly.
    await tap('Discard'); await expectText('Save Changes');
    await p.getByRole('dialog').getByRole('button',{name:'Discard',exact:true}).click();
    await expectText('Add server');
    assert.deepEqual((await state()).blocklists,baseLists);
    // Discard returns to Rethink DNS configuration, not the parent DNS mode selector.
    await click('Add server'); await click('Spam'); await tap('Apply (RDNS Plus)');
    assert.deepEqual((await state()).blocklists,baseLists.map(b=>b.source==='remote'&&b.group==='spam'?{...b,enabled:true}:b));
    await click('Add server'); await click('Spam'); await tap('Apply (RDNS Plus)');
    assert.deepEqual((await state()).blocklists,baseLists);
    await back(); await click('On-device blocklists');
    const localBase = (await state()).blocklists;
    await click('Spam'); await tap('Apply (On-device)');
    await expectText('3 enabled');
    assert.deepEqual((await state()).blocklists,localBase.map(b=>b.source==='local'&&b.group==='spam'?{...b,enabled:true}:b));
    await click('On-device blocklists'); await click('Spam'); await tap('Apply (On-device)');
    assert.deepEqual((await state()).blocklists,localBase);
    await back(); await click('Proxy'); await click('Setup WireGuard');
    await tap('Add WireGuard profile'); await tap('Create profile');
    await p.locator('input:visible').first().fill('Test tunnel');
    await tap('Save'); await click('Test tunnel'); await click('Included apps');
    await click('Chat'); await back();
    const wgProfile = (await state()).profiles.find(profile=>profile.name==='Test tunnel');
    assert.deepEqual(wgProfile.assignedApps,[3]);
    assert.equal(wgProfile.enabled,false);
    await click('Delete profile'); await tap('Cancel');
    await click('Delete profile'); await tap('Delete');
    assert.equal((await state()).profiles.some(profile=>profile.name==='Test tunnel'),false);
    console.log('Remote and local blocklist scopes, draft rollback, Apply and WireGuard profile round trip passed');

    await scenario('capturedHome'); await tap('Configure'); await click('Proxy');
    await p.getByRole('button',{name:/Orbot/}).click();
    await expectText('Install Orbot?'); await tap('Dismiss'); await back();

    await scenario('noTunnel'); await tap('Configure'); await click('Proxy');
    await p.getByRole('button',{name:/Orbot/}).click();
    await expectText('Start Rethink to proceed.'); await back();

    await scenario('running'); await tap('Configure'); await click('Proxy');
    await p.getByRole('button',{name:/Orbot/}).click();
    await expectText('One-click Tor-as-a-Proxy (Orbot) setup.');
    await p.getByRole('button',{name:/Add \/ Remove/}).click();
    await expectText('Include applications');
    await back();
    await expectText('One-click Tor-as-a-Proxy (Orbot) setup.');
    await p.getByRole('button',{name:/Add \/ Remove/}).click();
    const initiallyAssigned = (await state()).proxies.find(proxy=>proxy.type==='Orbot').assignedApps ?? [];
    for (const appId of initiallyAssigned) {
      const app = (await state()).apps.find(item=>item.id===appId);
      if (app) await p.getByRole('button',{name:new RegExp(app.name)}).click();
    }
    await tap('Apply');
    await p.getByRole('radio',{name:'Orbot TCP-only Proxy'}).click();
    await expectText('Add at least one app to enable Orbot');
    assert.equal((await state()).proxies.find(proxy=>proxy.type==='Orbot').enabled,false);
    await p.getByRole('button',{name:/Add \/ Remove/}).click();
    await p.getByRole('button',{name:/Chat/}).click();
    await tap('Apply');
    assert.deepEqual((await state()).proxies.find(proxy=>proxy.type==='Orbot').assignedApps,[3]);
    await p.getByRole('radio',{name:'Orbot TCP-only Proxy'}).click();
    assert.equal((await state()).proxies.find(proxy=>proxy.type==='Orbot').orbotProxyType,'SOCKS5');
    await p.getByRole('radio',{name:'Orbot HTTP Proxy'}).click();
    assert.equal((await state()).proxies.find(proxy=>proxy.type==='Orbot').orbotProxyType,'HTTP');
    await p.getByRole('radio',{name:'Orbot TCP + HTTP Proxy'}).click();
    assert.equal((await state()).proxies.find(proxy=>proxy.type==='Orbot').orbotProxyType,'HTTP_SOCKS5');
    await p.getByRole('radio',{name:'Orbot None (default)'}).click();
    assert.equal((await state()).proxies.find(proxy=>proxy.type==='Orbot').enabled,false);
    assert.equal((await state()).orbotRunning,false);
    await expectText('Manual intervention required'); await tap('Dismiss'); await back();

    await scenario('proxyLockdown'); await tap('Configure'); await click('Proxy');
    assert.equal((await state()).network.wgGlobalLockdown,true);
    await p.getByRole('button',{name:/Orbot/}).click();
    await expectText('Proxy Lockdown is enabled. Orbot cannot be changed.');
    await back(); await click('Anti-censorship');
    const modeBeforeLockdown = (await state()).preferences.antiCensorshipMode;
    const tryLockedOption = async name => {
      const option = p.getByRole('radio',{name});
      assert.ok(await option.isDisabled());
      await option.press('Enter');
    };
    await tryLockedOption('Technique Auto');
    assert.equal((await state()).preferences.antiCensorshipMode,modeBeforeLockdown);
    await p.getByRole('radio',{name:'Technique Hybrid'}).click();
    assert.equal((await state()).preferences.antiCensorshipMode,'hybrid');
    await tryLockedOption('Retry Auto');
    assert.equal((await state()).preferences.antiCensorshipRetryStrategy,'never');
    await back(); await click('Proxy');
    await p.getByRole('button',{name:/SOCKS5 Proxy/}).click();
    await expectText('SOCKS5 Proxies');
    const lockedSocks = (await state()).proxies.find(proxy=>proxy.type==='SOCKS5');
    const lockedForwarderBefore = lockedSocks.forwarderAppId ?? null;
    await click(lockedSocks.name);
    await p.getByRole('button',{name:/Forwarder/}).click();
    await expectText('Proxy Lockdown is enabled. This setting cannot be changed.');
    assert.equal((await state()).proxies.find(proxy=>proxy.type==='SOCKS5').forwarderAppId ?? null,lockedForwarderBefore);
    await back(); await back(); await back();

    await scenario('capturedHome'); await tap('RPN');
    await tap('Add location');
    assert.ok(await activeView().getByPlaceholder('Search countries or location...').filter({visible:true}).first().evaluate(el=>el===document.activeElement));
    await click('Relay');
    const relayStatus=(await state()).locationSettings;
    assert.ok(relayStatus.mx.relay && relayStatus.us.relay);
    const mexico = p.getByRole('button',{name:/Mexico idle/i});
    await mexico.click();
    const sw=name=>p.getByRole('switch',{name,exact:true});
    await sw('Relay').click(); await sw('Always-on').click();
    await p.getByRole('button',{name:/All Apps/}).click();
    await click('Chat'); await back();
    assert.equal((await state()).locationSettings.mx.catchAll,false);
    assert.deepEqual((await state()).locationSettings.mx.assignedApps,[3]);
    await p.getByRole('button',{name:/Logs ›/}).click();
    assert.equal(await p.locator('input:visible').first().inputValue(),'rpn:mx');
    await back();
    // SSID editor is available only with Wi-Fi-only automation enabled.
    if (await sw('Wi-Fi only').getAttribute('aria-checked') !== 'true') {
      await sw('Wi-Fi only').click();
      await p.waitForFunction(() => document.querySelector('[aria-label="Wi-Fi only"]')?.getAttribute('aria-checked') === 'true');
    }
    await tap('Edit SSIDs');
    const sheet = () => p.locator('[data-sheet]:visible [role=dialog]').last();
    await tap('Add SSID');
    await sheet().waitFor({ state: 'visible' });
    await back();
    await p.locator('[data-sheet]').waitFor({ state: 'detached' });
    await activeView().getByRole('button', { name: 'Add SSID', exact: true }).waitFor({ state: 'visible' });
    await tap('Add SSID');
    await sheet().getByPlaceholder('Enter Wi-Fi identifier (SSID)').fill('Lab');
    await sheet().getByRole('button', { name: 'Add SSID', exact: true }).click();
    await p.locator('[data-sheet]').waitFor({ state: 'detached' });
    await tap('Cancel');
    await expectText('Unsaved SSID changes');
    await p.getByRole('dialog').getByRole('button',{name:'Discard',exact:true}).click();
    assert.equal((await state()).locationSettings.mx.ssids,undefined);
    await tap('Edit SSIDs');
    await tap('Add SSID');
    await sheet().getByRole('combobox').last().selectOption('partial');
    await sheet().getByPlaceholder('Enter Wi-Fi identifier (SSID)').fill('Lab');
    await sheet().getByRole('button', { name: 'Add SSID', exact: true }).click();
    await p.locator('[data-sheet]').waitFor({ state: 'detached' });
    await tap('Add SSID');
    await sheet().getByPlaceholder('Enter Wi-Fi identifier (SSID)').fill('lab');
    await sheet().getByRole('button', { name: 'Add SSID', exact: true }).click();
    await expectText('SSID already exists in the list');
    await back();
    await p.locator('[data-sheet]').waitFor({ state: 'detached' });
    await tap('Save'); await back(); await mexico.click();
    await expectText('Lab (partial)');
    assert.equal((await state()).locationSettings.us.relay,true);
    assert.equal((await state()).locationSettings.mx.relay,false);
    await tap('Edit SSIDs'); await tap('Delete Lab'); await back();
    await tap('Delete Lab'); await tap('Delete'); await tap('Save');
    assert.deepEqual((await state()).locationSettings.mx.ssids,[]);
    await back();
    await activeView().getByText('Stats',{exact:true}).filter({visible:true}).first().click();
    await expectText('Last 24 hours');
    await tap('View connection logs');
    assert.equal(await p.locator('input:visible').first().inputValue(),'rpn:*');
    await back(); await expectText('View connection logs'); await back();
    console.log('RPN focus, relay, app assignment, SSID drafts and log scopes passed');
    await scenario('capturedHome'); await tap('Configure'); await click('Settings');
    assert.equal(await txt('Preview Flags').count(),0);
    await activeView().getByRole('button', { name: /Language/ }).click(); await p.getByRole('radio',{name:/español/i}).first().click();
    assert.match((await state()).preferences.language,/español/i);
    await click('Automation');
    const packages=activeView().getByLabel('Allowed apps',{exact:true}).filter({visible:true}).first();
    await packages.fill(' org.example.a ,org.example.a, , org.example.b ');
    await packages.press('Enter');
    assert.deepEqual((await state()).preferences.allowedPackages,['org.example.a','org.example.b']);
    await sw('DNS automation').click();
    await click('WireGuard automation');
    await tap('DNS'); await expectText('com.celzero.bravedns.intent.action.DNS_SET');
    await packages.fill('  '); await tap('Save');
    assert.deepEqual((await state()).preferences.allowedPackages,[]);
    await back(); await back(); await click('DNS'); await click('Automation active');
    assert.equal(await sw('DNS automation').getAttribute('aria-checked'),'true');
    assert.equal(await sw('WireGuard automation').getAttribute('aria-checked'),'true');
    await back(); await back(); await click('Settings');
    await click('Backup & Restore'); await click('Restore'); await tap('Restore');
    await expectText('Restore failed'); await tap('Dismiss');
    await click('Backup'); await tap('Cancel');
    assert.equal((await state()).localBackup,undefined);
    await sw('Include network and DNS logs').click(); await click('Backup'); await tap('Backup');
    assert.deepEqual((await state()).localBackup.history,(await state()).history);
    await back(); await sw('Check for app updates').click();
    assert.ok((await state()).preferences.checkUpdates);
    await click('Backup & Restore'); await click('Restore'); await tap('Restore');
    await expectText('PROTECTED BY RPN'); assert.ok(!(await state()).preferences.checkUpdates);
    await scenario('running'); await tap('Stats'); await tap('Close All'); await tap('Cancel');
    await tap('Close All'); await tap('Proceed');
    assert.equal((await state()).history.some(h=>h.active),false);
    await scenario('capturedHome'); await toggle('Apps'); await tap('Recently Blocked · 15 min');
    await assist.getByText('Allow (15 min)',{exact:true}).filter({visible:true}).first().click(); await tap('Confirm allow'); await expectText('Revoke');
    await p.clock.fastForward(901000); await p.clock.runFor(1100);
    assert.equal(await txt('Revoke').count(),0);
    await back(); await back();
    await tap('Configure'); await click('Apps');
    await swipeBack();
    await expectText('Protection & Routing');
    console.log('Locale picker, automation, backup, restore, active stats, expiry and touch Back passed');
    await scenario('running');
    await tap('1w');
    const week = (await state()).history.filter(e => e.minutesAgo >= 0 && e.minutesAgo < 10080 && e.decision === 'blocked');
    for (const [name,key] of [['Apps','app'],['Domain','host']]) {
      if (await category(name).getAttribute('aria-pressed') !== 'true') await toggle(name);
      await toggle(name);
      assert.equal(await rows.count(), new Set(week.map(e => e[key])).size);
      const count = Number((await rows.first().locator('small').first().innerText()).split(' ')[0]);
      await rows.first().locator('.activity-entry').click();
      await expectText('Blocked · ' + count + ' requests');
      const requests = activeView().locator('section[aria-label="blocked"] button');
      assert.equal(await requests.count(), count);
      await requests.first().click();
      await expectText('Decision reason');
      if (name === 'Apps') {
        await expectText('mobile policy');
        await expectText('Maps · mobile · block');
        await tap('Review current settings');
        await expectText('Blocked on mobile data');
        await activeView().getByRole('switch').nth(1).click();
        await expectText('Allowed on mobile data');
        await back();
        await expectText('mobile policy');
        await expectText('The linked setting is no longer available.');
        assert.equal(await btn('Review current settings').count(), 0);
        const after = (await state()).history.find(e => e.id === week[0].id);
        assert.deepEqual(after, week[0]);
      }
      await back(); await back(); await back();
      assert.equal(await btn('1w').getAttribute('aria-pressed'), 'true');
    }
    await tap('Graph view');
    await activeView().locator('.activity-plot:visible').first().click();
    await expectText('Last week');
    await expectText('Blocked · ' + new Set(week.map(e => e.host)).size + ' domains');
    await back();
    await scenario('running');
    for (const mode of ['blocked','allowed']) {
      await tap(mode === 'allowed' ? 'Allowed' : 'Blocked');
      const history = (await state()).history.filter(h => h.minutesAgo < 60 && h.decision === mode);
      for (const [name,total] of Object.entries({
        Apps:new Set(history.map(h=>h.app)).size, Domain:new Set(history.map(h=>h.host)).size,
        Network:history.filter(h=>h.kind==='connection').length, DNS:history.filter(h=>h.kind==='dns').length,
      })) {
        if (await category(name).getAttribute('aria-pressed') !== 'true') await toggle(name);
        assert.equal(await rows.count(),total);
        assert.equal(await category(name).locator('b').innerText(),String(total));
      }
      await toggle('Apps');
      const action = rows.first().locator('.activity-action');
      await action.click();
      await tap('Cancel');
      await action.click();
      await tap(mode === 'blocked' ? 'Confirm allow' : 'Confirm block');
      assert.match(await action.innerText(), /Until \d+:\d+/);
      const timers = mode === 'blocked' ? 'temporaryAllows' : 'temporaryBlocks';
      assert.ok(Object.values((await state())[timers]).some(t=>t>0));
      await action.click();
      assert.ok(Object.values((await state())[timers]).every(t=>!t || t <= 1));
    }
    await tap('Graph view');
    assert.equal(await activeView().locator('.activity-pager').count(), 0);
    assert.equal(await activeView().locator('.activity-totals').count(), 0);
    assert.equal(await activeView().locator('.plot-marker').count(), 0);
    for (const [range, minutes] of [['10m',10],['24h',1440],['1w',10080],['1h',60]]) {
      await tap(range);
      assert.equal(await btn(range).getAttribute('aria-pressed'),'true');
      const history = (await state()).history;
      const totals = ['allowed','blocked'].map(d=>new Set(history.filter(h=>h.decision===d && h.minutesAgo>=0 && h.minutesAgo<minutes).map(h=>h.app)).size);
      const pairTexts = await category('Apps').locator('.activity-cat-pair b').allInnerTexts();
      assert.deepEqual(pairTexts.map(Number), totals);
      const lines = activeView().locator('.activity-graph:visible .plot-area polyline');
      assert.equal(await lines.count(), 2);
      assert.equal(await lines.nth(0).getAttribute('stroke-dasharray'), null);
      assert.ok(await lines.nth(1).getAttribute('stroke-dasharray'));
    }
    for (const width of [320,360,390,430,630,800]) {
      await p.setViewportSize({width,height:780});
      assert.ok(await activeView().locator('.home-body:visible').first().evaluate(el=>el.scrollWidth<=el.clientWidth), `Home overflowed at ${width}px`);
    }
    await p.setViewportSize({width:390,height:780});
    const swipe = async (from, to) => {
      const box=await activeView().locator('.activity-panel:visible').first().boundingBox();
      for (const [type,x] of [['touchStart',from],['touchMove',to],['touchEnd',0]]) {
        await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:box.y+75}]:[]});
      }
    };
    await swipe(90,285);
    await rows.first().waitFor();
    await swipe(285,90);
    await activeView().locator('.activity-plot:visible').first().waitFor();
    assert.equal(await p.getByRole('dialog').count(),0);
    await activeView().locator('.activity-panel:visible').first().press('ArrowLeft');
    assert.equal(await btn('Allowed').getAttribute('aria-pressed'),'true');
    await toggle('DNS');
    await rows.first().locator('.activity-entry').click();
    await btn('Back').waitFor();
    await back();
    await toggle('DNS');
    await btn('Filter logs').waitFor();
    await back();
    assert.equal(await category('DNS').getAttribute('aria-pressed'),'true');
    await scenario('running');
    const reader = rows.filter({hasText:'Reader'}).locator('.activity-action');
    const simulate = async () => {
      await demo();
      await p.getByText('Simulate lookup (Reader → ads.example)',{exact:true}).click();
      await back();
      return (await state()).history[0];
    };
    await reader.click(); await tap('Confirm allow');
    assert.equal((await simulate()).reason,'temporary allow');
    await reader.click();
    await tap('Allowed');
    await reader.click(); await tap('Confirm block');
    assert.equal((await simulate()).reason,'temporary block');
    await p.clock.fastForward(901000);
    assert.notEqual((await simulate()).reason,'temporary block');
    for (const theme of ['light','black','dark']) {
      await demo(); await tap(theme); await back();
      assert.equal(await p.locator('html').getAttribute('data-theme'),theme);
      await tap('Protection modes');
      await p.clock.runFor(250);
      await checkScrim(theme);
      assert.ok(await p.locator('nav').evaluate(el => el.inert));
      assert.equal((await btn('Close').boundingBox()).width,48);
      if (theme === 'light') await tap('Close');
      if (theme === 'black') await p.touchscreen.tap(30,15);
      if (theme === 'dark') {
        const handle = await p.locator('[data-sheet-handle]').boundingBox();
        for (const [type,dy] of [['touchStart',0],['touchMove',40],['touchMove',92],['touchEnd',null]]) {
          await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dy===null?[]:[{x:195,y:handle.y+24+dy}]});
        }
      }
      await p.locator('[data-sheet]').waitFor({state:'detached'});
      assert.ok(await btn('Protection modes').evaluate(el => document.activeElement === el));
      assert.equal(await p.locator('[inert]').count(),0);
      await tap('Graph view');
      const colors = await activeView().evaluate((root)=>['.activity-graph .allowed','.activity-graph .blocked','.activity-categories [aria-pressed=true]'].map(s=>getComputedStyle(root.querySelector(s)).color));
      assert.equal(new Set(colors).size,3);
      await tap('List view');
    }
    await scenario('empty');
    await expectText('No blocked activity in the last hour');
    await scenario('logsOff');
    assert.equal(await rows.count(),0);
    console.log('Home activity filters, timers, graph totals, layout, gestures, details and empty states passed');

    // N-1: Active-tab reset must prompt without mutating stack and reset all the way to root on Discard/Apply.
    // Guarded-parent-with-child preservation is also enforced in selectRootTab (runNext never slices stack).
    await scenario('capturedHome');
    await tap('Configure'); await click('Settings'); await click('Automation');
    const autoPkg = activeView().getByLabel('Allowed apps',{exact:true}).filter({visible:true}).first();
    await autoPkg.fill('org.example.dirty');
    await tap('Configure');
    await expectText('Discard changes?');
    await tap('Keep editing');
    assert.equal(await autoPkg.inputValue(),'org.example.dirty');
    await tap('Configure');
    await expectText('Discard changes?');
    await tap('Discard');
    await expectText('Protection & Routing');

    // Guarded-top Blocklists reset completes via Apply (returns all the way to Configure root)
    await click('DNS'); await p.getByRole('radio',{name:'Rethink DNS',exact:true}).click(); await click('Add server');
    await click('Spam');
    await tap('Configure');
    await expectText('Save Changes');
    await tap('Continue');
    await expectText('Apply (RDNS Plus)');
    await tap('Configure');
    await expectText('Save Changes');
    await tap('Apply');
    await expectText('Protection & Routing');

    // Cross-tab selection must guard an edited child before changing either the
    // selected tab or its route. Cancel leaves the original draft on screen.
    await click('Settings'); await click('Automation');
    const crossTabPackage = activeView().getByLabel('Allowed apps',{exact:true}).filter({visible:true}).first();
    await crossTabPackage.fill('org.example.cross-tab');
    await tap('Stats');
    await expectText('Discard changes?');
    await tap('Keep editing');
    assert.equal(await crossTabPackage.inputValue(), 'org.example.cross-tab');
    assert.equal(await p.getByRole('navigation',{name:'Root navigation'}).getByRole('button',{name:'Configure'}).getAttribute('aria-current'),'page');
    await tap('Stats'); await expectText('Discard changes?'); await tap('Discard');
    assert.equal(await activeView().getByRole('button',{name:'Back',exact:true}).count(),0);
    await tap('Configure');
    await expectText('Protection & Routing');

    // All five destinations must enter their roots from nested pages, including
    // a re-tap of the active tab. No stale child may be resurrected later.
    await scenario('capturedHome');
    const rootOnly = async tab => {
      await tap(tab);
      assert.equal(await p.getByRole('navigation',{name:'Root navigation'}).getByRole('button',{name:tab,exact:true}).getAttribute('aria-current'),'page');
      assert.equal(await activeView().getByRole('button',{name:'Back',exact:true}).count(),0, tab+' must show its root');
    };
    await p.locator('.home-apps').click(); await rootOnly('Stats');
    await txt('Most Contacted Domains').locator('..').getByText('Show All').click(); await rootOnly('RPN');
    await click('United States'); await rootOnly('Configure');
    await click('DNS'); await rootOnly('About');
    await click('Manage RPN'); await rootOnly('Home');
    await p.locator('.home-apps').click(); await rootOnly('Home');
    await tap('Allowed'); await tap('10m'); await toggle('Domain');
    await tap('Configure'); await rootOnly('Home');
    assert.equal(await btn('Allowed').getAttribute('aria-pressed'),'true');
    assert.equal(await btn('10m').getAttribute('aria-pressed'),'true');
    assert.equal(await category('Domain').getAttribute('aria-pressed'),'true');

    // N-2: Preserve selected allowed/blocked decision from graph into interval & scoped networkLogs
    await scenario('capturedHome');
    await p.evaluate(() => {
      const key = 'rethink_ui_proto_v1';
      const data = JSON.parse(localStorage.getItem(key));
      data.state.history.unshift(
        { id:'n2-allowed', minutesAgo:2, app:3, host:'dual.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:120, kind:'connection', resolver:'r1', background:false, ip:'203.0.113.51', upload:60, download:60 },
        { id:'n2-blocked', minutesAgo:3, app:3, host:'dual.example', network:'wifi', decision:'blocked', reason:'domain rule', reasonId:null, bytes:0, kind:'connection', resolver:'r1', background:false, ip:'203.0.113.52', upload:0, download:0 }
      );
      localStorage.setItem(key, JSON.stringify(data));
    });
    await p.reload();
    await tap('Graph view');
    await activeView().locator('.activity-plot:visible').first().click();
    await tap('All activity · 24h charts');
    await tap('Blocked');
    const grid = p.getByRole('img',{name:/Activity grid/});
    const gridBox = await grid.boundingBox();
    assert.ok(gridBox && gridBox.width > 0 && gridBox.height > 0);
    // Compute center of col 23 / row 5 (interval 143 = 0–10 minutes ago) from actual SVG bounds
    const lastCellPos = { x: gridBox.width * (23.5 / 24), y: gridBox.height * (5.5 / 6) };
    await grid.click({ position: lastCellPos });
    await expectText('Activity interval');
    assert.equal(await p.getByRole('group',{name:'Decision filter'}).getByRole('button',{name:/Blocked/i}).getAttribute('aria-pressed'),'true');
    await activeView().locator('button[aria-expanded=false]:visible').filter({hasText:'Chat'}).first().click();
    const dualRow = activeView().locator('button:visible').filter({hasText:'dual.example'}).first();
    await dualRow.waitFor({state:'visible'});
    assert.match(await dualRow.innerText(), /blocked/i);
    await dualRow.click();
    await expectText('dual.example');
    assert.equal(await p.getByRole('button',{name:'Blocked',exact:true}).getAttribute('aria-pressed'),'true');
    await expectText('203.0.113.52');
    assert.equal(await activeView().getByText('203.0.113.51',{exact:true}).filter({visible:true}).count(),0);
    await back();
    await p.getByRole('group',{name:'Decision filter'}).getByRole('button',{name:/Allowed/i}).click();
    await activeView().locator('button[aria-expanded=false]:visible').filter({hasText:'Chat'}).first().click();
    const dualAllowed = activeView().locator('button:visible').filter({hasText:'dual.example'}).first();
    await dualAllowed.waitFor({state:'visible'});
    assert.match(await dualAllowed.innerText(), /allowed/i);
    await dualAllowed.click();
    await expectText('dual.example');
    assert.equal(await p.getByRole('button',{name:'Allowed',exact:true}).getAttribute('aria-pressed'),'true');
    await expectText('203.0.113.51');
    assert.equal(await activeView().getByText('203.0.113.52',{exact:true}).filter({visible:true}).count(),0);
    console.log('N-1 tab reset guards and N-2 interval decision drill-down checks passed');

    // A-1: Zero fallback circle icons + exact arrow path on nested RPN screens
    const assertNoFallbackCircle = async (scope, label) => {
      const count = await scope.locator('svg').evaluateAll(svgs =>
        svgs.filter(svg => {
          const circles = svg.querySelectorAll('circle');
          const paths = svg.querySelectorAll('path');
          if (paths.length > 0 || circles.length !== 1) return false;
          const c = circles[0];
          return c.getAttribute('cx') === '12' && c.getAttribute('cy') === '12' && c.getAttribute('r') === '9';
        }).length
      );
      assert.equal(count, 0, `Fallback circle icon rendered on ${label}`);
    };
    const assertBackArrowPath = async (label) => {
      const backBtn = activeView().getByRole('button', { name: 'Back', exact: true }).first();
      await backBtn.waitFor({ state: 'visible' });
      const d = await backBtn.locator('svg path').first().getAttribute('d');
      assert.equal(d, 'M19,12H5M12,19l-7,-7 7,-7', `Unexpected Back SVG path on ${label}`);
      await assertNoFallbackCircle(activeView(), label);
    };

    // A-2 helper: verify Back stays visible and tappable at top and bottom without scrolling
    const assertBackPinnedAndReturn = async (label, verifyReturn) => {
      const scroller = activeView().locator('.rethink-scroll:visible').first();
      const checkVisibleAndTop = async (phase) => {
        const backBtn = activeView().getByRole('button', { name: 'Back', exact: true }).first();
        const result = await backBtn.evaluate(el => {
          const r = el.getBoundingClientRect();
          const cx = r.x + r.width / 2;
          const cy = r.y + r.height / 2;
          const hit = document.elementFromPoint(cx, cy);
          return {
            top: r.top,
            bottom: r.bottom,
            height: r.height,
            vh: window.innerHeight,
            tappable: !!hit && el.contains(hit),
          };
        });
        assert.ok(result.top >= 0 && result.bottom <= result.vh && result.height >= 40, `Back offscreen (${phase}) on ${label}: ${JSON.stringify(result)}`);
        assert.ok(result.tappable, `Back obscured (${phase}) on ${label}`);
        return backBtn;
      };
      await checkVisibleAndTop('top');
      await scroller.evaluate(el => { el.scrollTop = el.scrollHeight; });
      const bottomBack = await checkVisibleAndTop('bottom');
      await bottomBack.evaluate(el => el.click());
      await verifyReturn();
    };

    await scenario('capturedHome');
    // Check root RPN tab stays arrow-free and has no fallback circles (ic_hop, ic_laptop)
    await tap('RPN');
    assert.equal(await activeView().getByRole('button', { name: 'Back', exact: true }).count(), 0);
    await assertNoFallbackCircle(activeView(), 'RPN root tab');

    await click('United States');
    await tap('Home'); await tap('RPN');
    await btn('RPN account').waitFor();
    assert.equal(await btn('Back').count(), 0, 'Returning to RPN must open its root, not the parked server');
    await click('United States');
    await assertBackArrowPath('Open RPN location after switching tabs');
    await tap('RPN');
    await btn('RPN account').waitFor();
    assert.equal(await btn('Back').count(), 0);

    // Home -> RPN (nested) -> United States details
    await tap('Home');
    await p.getByRole('button', { name: /RPN.*ACTIVE.*IDLE/i }).click();
    await assertBackArrowPath('Home -> RPN');
    await p.getByRole('button', { name: /United States|Mexico/i }).first().click();
    await assertBackArrowPath('RPN -> server detail');
    await assertBackPinnedAndReturn('RPN -> server detail', () => activeView().getByRole('button', { name: 'RPN account', exact: true }).waitFor({ state: 'visible' }));
    await assertBackPinnedAndReturn('Home -> RPN', () => expectText('PROTECTED BY RPN'));

    // Verify the DNS page's own pinned Back before opening its Rethink endpoints child.
    await tap('Configure');
    await click('DNS');
    await assertBackArrowPath('Configure -> DNS');
    await assertBackPinnedAndReturn('Configure -> DNS', () => expectText('Protection & Routing'));

    // Rethink endpoints are a separate child: Back must return to DNS, then Configure.
    await click('DNS');
    await p.getByRole('radio', { name: 'Rethink DNS', exact: true }).click();
    await assertNoFallbackCircle(activeView(), 'Rethink DNS endpoints');
    await back();
    await expectText('Global');
    await back();
    await expectText('Protection & Routing');
    await click('Firewall'); await click('Universal firewall rules');
    await assertNoFallbackCircle(activeView(), 'Universal firewall rules');
    await back(); await back();
    await click('Proxy');
    await p.getByRole('button', { name: /SOCKS5 Proxy/ }).click();
    const anySocks = (await state()).proxies.find(pr => pr.type === 'SOCKS5');
    if (anySocks) {
      await click(anySocks.name);
      await assertNoFallbackCircle(activeView(), 'Proxy Forwarder editor');
      await back();
    }
    await back();
    console.log('A-1 icons and A-2 pinned Back headers passed');

    // A-3: WireGuard Add profile menu dismissed first by Escape, edge swipe, and visible Back
    await click('Setup WireGuard');
    for (const inputName of ['Escape', 'swipeBack', 'BackButton']) {
      await tap('Add WireGuard profile');
      await activeView().getByRole('button', { name: 'Close add profile menu', exact: true }).waitFor({ state: 'visible' });
      assert.equal(await activeView().getByRole('button', { name: 'Add WireGuard profile', exact: true }).getAttribute('aria-expanded'), 'true');
      if (inputName === 'Escape') await back();
      if (inputName === 'swipeBack') await swipeBack();
      if (inputName === 'BackButton') await tap('Back');
      assert.equal(await activeView().getByRole('button', { name: 'Close add profile menu', exact: true }).count(), 0, `${inputName} did not close Add menu`);
      await activeView().getByRole('button', { name: 'Add WireGuard profile', exact: true }).waitFor({ state: 'visible' });
      if (inputName === 'Escape') await back();
      if (inputName === 'swipeBack') await swipeBack();
      if (inputName === 'BackButton') await tap('Back');
      await expectText('SOCKS5 Proxy');
      await click('Setup WireGuard');
    }
    console.log('A-3 WireGuard Add menu double-back dismissal passed');

    // A-5: Keyboard accessibility for WireGuard profile rows, ActivityHeatmap, chart drill-down & TrafficSplineChart tooltip
    await tap('Add WireGuard profile'); await tap('Create profile');
    await p.locator('input:visible').first().fill('KB tunnel');
    await tap('Save');
    const kbProfileRow = activeView().getByRole('button', { name: /KB tunnel/ });
    await kbProfileRow.focus();
    assert.ok(await kbProfileRow.evaluate(el => document.activeElement === el));
    await kbProfileRow.press('Enter');
    await activeView().getByRole('button', { name: 'Edit profile', exact: true }).waitFor({ state: 'visible' });
    await click('Delete profile'); await tap('Delete');
    await back(); await back();

    // ActivityDetails is a true 24h view: exclude the exact 24h boundary and include DNS in chart drill-down.
    const appIds = await p.evaluate(() => {
      const key = 'rethink_ui_proto_v1';
      const data = JSON.parse(localStorage.getItem(key));
      const chat = data.state.apps.find(app => app.name === 'Chat');
      const reader = data.state.apps.find(app => app.name === 'Reader');
      if (!chat || !reader) return null;
      data.state.history.unshift(
        { id:'a8-recent-dns', minutesAgo:10, app:chat.id, host:'a8-recent-dns.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:100, kind:'dns', resolver:'r1', background:false, ip:'198.51.100.90', upload:40, download:60 },
        { id:'a8-boundary-dns', minutesAgo:1440, app:chat.id, host:'a8-boundary-dns.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:999, kind:'dns', resolver:'r1', background:false, ip:'198.51.100.91', upload:500, download:499 },
        { id:'a9-chat', minutesAgo:5, app:chat.id, host:'a9-chat.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:100, kind:'connection', resolver:'r1', background:false, ip:'203.0.113.92', upload:50, download:50 },
        { id:'a9-reader', minutesAgo:5, app:reader.id, host:'a9-reader.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:100, kind:'connection', resolver:'r1', background:false, ip:'203.0.113.93', upload:50, download:50 }
      );
      localStorage.setItem(key, JSON.stringify(data));
      return { chat:chat.id, reader:reader.id };
    });
    assert.ok(appIds && appIds.chat !== appIds.reader);
    await p.reload();
    await tap('Home');
    const activityHistory = (await state()).history.filter(h => h.minutesAgo >= 0 && h.minutesAgo < 1440);
    const expectedAllowed = activityHistory.filter(h => h.decision === 'allowed').length;
    const expectedBlocked = activityHistory.filter(h => h.decision === 'blocked').length;
    await tap('Graph view');
    await activeView().locator('.activity-plot:visible').first().click();
    await tap('All activity · 24h charts');
    const activityCounts = activeView().locator('.leading-none.font-medium.tabular-nums');
    assert.deepEqual((await activityCounts.allInnerTexts()).map(Number), [expectedAllowed, expectedBlocked]);
    const kbGrid = activeView().getByRole('img', { name: /Activity grid/ });
    assert.equal(await kbGrid.getAttribute('tabindex'), '0');
    await kbGrid.focus();
    const oldestAllowed = activityHistory.filter(h => h.minutesAgo >= 1430 && h.minutesAgo < 1440 && h.decision === 'allowed').length;
    await kbGrid.press('Home');
    assert.match(await activeView().getByRole('status').first().innerText(), new RegExp(`24\\.0h to 23\\.8h ago: ${oldestAllowed} allowed`));
    await kbGrid.press('End');
    await kbGrid.press('ArrowLeft');
    await kbGrid.press('Enter');
    await expectText('Activity interval');
    await back();
    const viewLogsBtn = activeView().getByRole('button', { name: /View allowed logs/i });
    await viewLogsBtn.focus();
    await viewLogsBtn.press('Enter');
    assert.equal(await activeView().getByRole('button', { name: 'All', exact: true }).first().getAttribute('aria-pressed'), 'true');
    await expectText('a8-recent-dns.example');
    assert.equal(await activeView().getByText('a8-boundary-dns.example', { exact: true }).filter({ visible: true }).count(), 0);
    await activeView().getByRole('button', { name: 'Filter logs', exact: true }).waitFor({ state: 'visible' });
    // A-6: divider color token resolved
    await tap('Filter logs');
    const divColor = await activeView().locator('span[aria-hidden="true"]').filter({ hasText: '|' }).first().evaluate(el => getComputedStyle(el).color);
    assert.ok(divColor && divColor !== '' && divColor !== 'rgba(0, 0, 0, 0)');
    await back();
    await expectText('Last 24 hours');
    await tap('Top apps');
    await activeView().getByRole('button', { name: 'Chat', exact: true }).click();
    const selectedAppLogs = activeView().getByRole('button', { name: /View allowed logs/i });
    await selectedAppLogs.focus();
    await selectedAppLogs.press('Enter');
    await expectText('Chat ×');
    await expectText('a9-chat.example');
    assert.equal(await activeView().getByText('a9-reader.example', { exact: true }).filter({ visible: true }).count(), 0);
    await back();
    await expectText('Last 24 hours');
    await tap('Traffic');
    const slider = activeView().getByRole('slider', { name: /Device-wide upload and download/i });
    await slider.focus();
    const tooltip = activeView().getByRole('status').first();
    await tooltip.waitFor({ state: 'visible' });
    const firstHour = await tooltip.innerText();
    await slider.press('ArrowLeft');
    const prevHour = await tooltip.innerText();
    assert.notEqual(prevHour, firstHour);
    await slider.press('Escape');
    assert.equal(await activeView().getByRole('status').count(), 0);
    await expectText('Last 24 hours');
    console.log('A-5 keyboard accessibility and A-6 divider token passed');

    // A-4 & A-7: Seed Stats scoped rows (conn-only domain, dns-only IP, mixed domain, opposite decision, 60m/90m out-of-window) + RPN 24h boundary
    await scenario('capturedHome');
    await p.evaluate(() => {
      const key = 'rethink_ui_proto_v1';
      const data = JSON.parse(localStorage.getItem(key));
      data.state.history = [
        { id:'a4-conn-only', minutesAgo:10, app:3, host:'conn-only.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:200, kind:'connection', resolver:'r1', background:false, ip:'198.51.100.11', upload:100, download:100 },
        { id:'a4-conn-opp', minutesAgo:11, app:3, host:'conn-only.example', network:'wifi', decision:'blocked', reason:'rule', reasonId:null, bytes:0, kind:'connection', resolver:'r1', background:false, ip:'198.51.100.19', upload:0, download:0 },
        { id:'a4-conn-60', minutesAgo:60, app:3, host:'conn-only.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:100, kind:'connection', resolver:'r1', background:false, ip:'198.51.100.60', upload:50, download:50 },
        { id:'a4-conn-90', minutesAgo:90, app:3, host:'conn-only.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:100, kind:'connection', resolver:'r1', background:false, ip:'198.51.100.99', upload:50, download:50 },
        { id:'a4-dns-only', minutesAgo:15, app:3, host:'dns-only.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:40, kind:'dns', resolver:'r1', background:false, ip:'198.51.100.22', upload:20, download:20 },
        { id:'a4-dns-old', minutesAgo:60, app:3, host:'old-dns.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:40, kind:'dns', resolver:'r1', background:false, ip:'198.51.100.22', upload:20, download:20 },
        { id:'a4-mixed-conn', minutesAgo:12, app:3, host:'mixed.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:160, kind:'connection', resolver:'r1', background:false, ip:'198.51.100.31', upload:80, download:80 },
        { id:'a4-mixed-dns', minutesAgo:14, app:3, host:'mixed.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:30, kind:'dns', resolver:'r1', background:false, ip:'198.51.100.32', upload:15, download:15 },
        // A-7: RPN boundary test (1, 123, 1439 in window; 1440 excluded; unrelated non-RPN excluded)
        { id:'a7-rpn-1', minutesAgo:1, rpnServer:'mx', app:3, host:'rpn-1.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:300, kind:'connection', resolver:'r1', background:false, ip:'203.0.113.101', upload:150, download:150 },
        { id:'a7-rpn-123', minutesAgo:123, rpnServer:'mx', app:3, host:'rpn-123.example', network:'wifi', decision:'blocked', reason:'rule', reasonId:null, bytes:0, kind:'connection', resolver:'r1', background:false, ip:'203.0.113.102', upload:0, download:0 },
        { id:'a7-rpn-1439', minutesAgo:1439, rpnServer:'mx', app:3, host:'rpn-1439.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:200, kind:'connection', resolver:'r1', background:false, ip:'203.0.113.103', upload:100, download:100 },
        { id:'a7-rpn-1440', minutesAgo:1440, rpnServer:'mx', app:3, host:'rpn-1440.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:500, kind:'connection', resolver:'r1', background:false, ip:'203.0.113.104', upload:250, download:250 },
        { id:'a7-non-rpn', minutesAgo:10, app:3, host:'non-rpn.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:100, kind:'connection', resolver:'r1', background:false, ip:'203.0.113.250', upload:50, download:50 },
        { id:'a4-week-in', minutesAgo:10079, app:3, host:'week-in.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:40, kind:'dns', resolver:'r1', background:false, ip:'198.51.100.80', upload:20, download:20 },
        { id:'a4-week-out', minutesAgo:10080, app:3, host:'week-out.example', network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:40, kind:'dns', resolver:'r1', background:false, ip:'198.51.100.81', upload:20, download:20 },
        ...Array.from({ length: 16 }, (_, i) => ({ id:`a4-pad-${i}`, minutesAgo:20, app:3, host:`pad-${i}.example`, network:'wifi', decision:'allowed', reason:'allowed', reasonId:null, bytes:10, kind:'connection', resolver:'r1', background:false, ip:`192.0.2.${i + 10}`, upload:5, download:5 })),
      ];
      localStorage.setItem(key, JSON.stringify(data));
    });
    await p.reload();
    await tap('Stats');
    await tap('1 hr');
    await txt('Most Contacted Domains').locator('..').getByText('Show All').click();
    await expectText('Most Contacted Domains');
    await expectText('Period: 1h');
    const detailScroller = activeView().locator('.rethink-scroll:visible').first();
    const detailScroll = await detailScroller.evaluate(el => { el.scrollTop = 120; return el.scrollTop; });
    assert.ok(detailScroll > 0, 'DetailedStatsScreen should be scrollable for scroll-restoration check');
    await activeView().getByRole('button', { name: /conn-only\.example/ }).click();
    assert.equal(await activeView().getByRole('button', { name: 'All', exact: true }).first().getAttribute('aria-pressed'), 'true');
    await expectText('198.51.100.11');
    assert.equal(await activeView().getByText('198.51.100.19', { exact: true }).filter({ visible: true }).count(), 0);
    assert.equal(await activeView().getByText('198.51.100.60', { exact: true }).filter({ visible: true }).count(), 0);
    assert.equal(await activeView().getByText('198.51.100.99', { exact: true }).filter({ visible: true }).count(), 0);
    await back();
    await expectText('Most Contacted Domains');
    await expectText('Period: 1h');
    assert.equal(await activeView().locator('.rethink-scroll:visible').first().evaluate(el => el.scrollTop), detailScroll);
    await activeView().getByRole('button', { name: /mixed\.example/ }).click();
    await expectText('198.51.100.31');
    await expectText('198.51.100.32');
    await back();
    await back();
    await txt('Most Contacted IPs').locator('..').getByText('Show All').click();
    await expectText('Most Contacted IPs');
    await activeView().getByRole('button', { name: /198\.51\.100\.22/ }).click();
    assert.equal(await activeView().getByRole('button', { name: 'All', exact: true }).first().getAttribute('aria-pressed'), 'true');
    await expectText('dns-only.example');
    assert.equal(await activeView().getByText('old-dns.example', { exact: true }).filter({ visible: true }).count(), 0);
    await back();
    await expectText('Most Contacted IPs');
    await back();
    // Countries section offers no unscoped drill-down buttons
    await txt('Most Contacted Countries').locator('..').getByText('Show All').click();
    await expectText('Most Contacted Countries');
    assert.equal(await activeView().locator('.rethink-scroll button:visible').count(), 0);
    await back();

    // A-4/A-7: the 24h and 7d summary/detail windows use the same exclusive upper bound.
    await tap('24 hr');
    await txt('Most Contacted Domains').locator('..').getByText('Show All').click();
    await expectText('Period: 24h');
    await expectText('rpn-1439.example');
    assert.equal(await activeView().getByText('rpn-1440.example', { exact: true }).filter({ visible: true }).count(), 0);
    await back();
    await tap('7 day');
    await txt('Most Contacted Domains').locator('..').getByText('Show All').click();
    await expectText('Period: 7d');
    await expectText('week-in.example');
    assert.equal(await activeView().getByText('week-out.example', { exact: true }).filter({ visible: true }).count(), 0);
    await back();

    // A-7: RPN Stats and View connection logs agree at 24h boundary (< 1440)
    await tap('RPN');
    await activeView().getByText('Stats', { exact: true }).filter({ visible: true }).first().click();
    await expectText('3 Connections');
    await expectText('1 Blocked');
    await expectText('1 Apps');
    await tap('View connection logs');
    assert.equal(await activeView().locator('input:visible').first().inputValue(), 'rpn:*');
    await expectText('203.0.113.101');
    await expectText('203.0.113.102');
    await expectText('203.0.113.103');
    assert.equal(await activeView().getByText('203.0.113.104', { exact: true }).filter({ visible: true }).count(), 0);
    assert.equal(await activeView().getByText('203.0.113.250', { exact: true }).filter({ visible: true }).count(), 0);
    console.log('A-4 Stats scoped drill-down and A-7 RPN 24h cutoff alignment passed');

    // H-1..H-7: Home compact dashboard and owner-approved 390x780 balance checks
    await scenario('capturedHome');
    await tap('Home');
    // H-1: Primary-text status + single-line title/status layout + >=48x48 non-overlapping header targets
    const rpnHeaderSpan = activeView().locator('.home-status-text');
    const rpnStyle = await rpnHeaderSpan.evaluate(el => ({ color: getComputedStyle(el).color, weight: Number(getComputedStyle(el).fontWeight) }));
    const tokens = await p.evaluate(() => {
      const read = (prop, cssVar) => {
        const s = document.createElement('span');
        s.style[prop] = `var(${cssVar})`;
        document.body.appendChild(s);
        const v = getComputedStyle(s)[prop];
        s.remove();
        return v;
      };
      return {
        primary: read('color', '--text-primary'),
        secondary: read('color', '--text-secondary'),
        accent: read('color', '--accent'),
        bad: read('color', '--accent-bad'),
        good: read('color', '--accent-good'),
        warn: read('color', '--accent-warning'),
        surface: read('backgroundColor', '--surface-container'),
        neutralSelection: read('backgroundColor', '--surface-variant'),
        blueFill: read('backgroundColor', '--chip-bg-highlight'),
        pinkFill: read('backgroundColor', '--chip-negative-bg'),
        amberFill: read('backgroundColor', '--chip-neutral-bg'),
      };
    });
    assert.equal(rpnStyle.color, tokens.primary, 'Protection header uses theme primary text only');
    assert.equal(await rpnHeaderSpan.innerText(), 'PROTECTED BY RPN');
    const typography = await activeView().evaluate(root => {
      const read = selector => {
        const s = getComputedStyle(root.querySelector(selector));
        return { size:s.fontSize, weight:s.fontWeight, family:s.fontFamily, spacing:s.letterSpacing,
          transform:s.textTransform, opacity:s.opacity };
      };
      return {
        baseFamily:getComputedStyle(root).fontFamily,
        status:read('.home-status-text'), uptime:read('.home-uptime'),
        dnsName:read('.home-dns-name'), dnsStatus:read('.home-dns-status'),
        appsFraction:read('.home-apps-fraction'), appsTotal:read('.home-apps-total'),
        appsLabel:read('.home-apps-label'), appsStat:read('.home-apps-stat b'),
        appsStatGroup:read('.home-apps-stat'), appsStatLabel:read('.home-apps-stat span'),
        ruleCount:read('.home-rule-count'), ruleLabel:read('.home-rule-label'),
        proxyCount:read('.home-proxy-count'), proxyLabel:read('.home-proxy-label'),
        stop:read('.home-action-primary-face'),
        activityTitle:read('.activity-entry strong'), activityMeta:read('.activity-entry small'),
        activityAction:read('.activity-action-pill'),
      };
    });
    assert.ok(typography.baseFamily.includes('Roboto Variable'), 'Home uses the bundled Roboto family');
    assert.equal(await p.evaluate(() => document.fonts.check('12px "Roboto Variable"')), true, 'Bundled Roboto font must be loaded');
    assert.deepEqual([typography.status.size,typography.status.weight,typography.status.spacing],['14px','500','0.35px']);
    assert.deepEqual([typography.uptime.size,typography.uptime.weight,typography.uptime.family,typography.uptime.opacity],['12px','400','monospace','0.7']);
    assert.deepEqual([typography.dnsName.size,typography.dnsName.weight],['14px','500']);
    assert.deepEqual([typography.dnsStatus.size,typography.dnsStatus.weight],['12px','400']);
    assert.deepEqual([typography.appsFraction.size,typography.appsFraction.family,typography.appsFraction.weight],['14px','monospace','500']);
    assert.deepEqual([typography.appsTotal.size,typography.appsTotal.family,typography.appsTotal.weight],['14px','monospace','500']);
    assert.deepEqual([typography.appsLabel.size,typography.appsLabel.weight,typography.appsLabel.transform,typography.appsLabel.opacity],['11px','400','none','0.8']);
    assert.deepEqual([typography.appsStat.size,typography.appsStat.weight,typography.appsStat.transform],['11px','400','none']);
    assert.equal(typography.appsStatGroup.opacity,'0.8');
    assert.deepEqual([typography.appsStatLabel.size,typography.appsStatLabel.weight],['11px','400']);
    assert.deepEqual([typography.ruleCount.size,typography.ruleCount.family,typography.ruleCount.weight],['14px','monospace','700']);
    assert.deepEqual([typography.ruleLabel.size,typography.ruleLabel.spacing],['12px','-0.144px']);
    assert.deepEqual([typography.proxyCount.size,typography.proxyCount.family,typography.proxyCount.weight],['12px','monospace','400']);
    assert.deepEqual([typography.proxyLabel.size,typography.proxyLabel.transform,typography.proxyLabel.spacing,typography.proxyLabel.opacity],['12px','none','-0.144px','0.85']);
    assert.deepEqual([typography.stop.size,typography.stop.weight,typography.stop.spacing],['16px','500','0.1px']);
    assert.deepEqual([typography.activityTitle.size,typography.activityTitle.weight],['13px','400']);
    assert.deepEqual([typography.activityMeta.size,typography.activityMeta.weight],['11px','400']);
    assert.deepEqual([typography.activityAction.size,typography.activityAction.weight],['12px','500']);
    assert.equal(await activeView().locator('.home-wordmark').evaluate(el => getComputedStyle(el).color), tokens.secondary, 'Home wordmark uses darker muted gray');
    assert.equal(await activeView().locator('.home-dns-status').evaluate(el => getComputedStyle(el).color), tokens.secondary, 'DNS second line uses muted gray');
    const headerLine = await activeView().evaluate(root => {
      const textRect = el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const r = range.getBoundingClientRect();
        return { centerX:r.left+r.width/2, centerY:r.top+r.height/2, left:r.left, right:r.right };
      };
      const title = textRect(root.querySelector('.home-wordmark'));
      const status = textRect(root.querySelector('.home-status-text'));
      const uptime = textRect(root.querySelector('.home-uptime'));
      const titleBox = root.querySelector('.home-wordmark').getBoundingClientRect();
      const uptimeBox = root.querySelector('.home-uptime').getBoundingClientRect();
      return { title, status, uptime, titleBoxRight:titleBox.right, uptimeBoxLeft:uptimeBox.left,
        headerHeight:root.querySelector('.home-header').getBoundingClientRect().height,
        summaryTop:root.querySelector('.home-row-summary').getBoundingClientRect().top };
    });
    assert.ok(Math.abs(headerLine.title.centerY-headerLine.status.centerY)<1, 'Title and status must share one line');
    assert.ok(Math.abs(headerLine.status.centerY-headerLine.uptime.centerY)<1, 'Status and uptime must share one line');
    assert.ok(Math.abs(headerLine.status.centerX-(headerLine.titleBoxRight+headerLine.uptimeBoxLeft)/2)<1,
      'Protection status must be centered between the title and uptime');
    assert.equal(headerLine.headerHeight,54);
    assert.equal(headerLine.summaryTop,54, 'Header uses the approved 54px band without a second title row');
    const headerBoxes = await activeView().locator('.home-status-btn, .home-uptime').evaluateAll(nodes =>
      nodes.map(n => { const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; })
    );
    assert.ok(headerBoxes.every(b => b.w >= 48 && b.h >= 48), `Header targets must be >=48x48: ${JSON.stringify(headerBoxes)}`);
    assert.ok(headerBoxes[0].right <= headerBoxes[1].x + 0.5, `Header targets overlap: ${JSON.stringify(headerBoxes)}`);


    // H-7: Compact 390x780 Home: 60/82px minimum card rows, flexible
    // activity space, 70px actions, and independent list scroll.
    const homeBalance = await activeView().evaluate(root => {
      const rect = sel => root.querySelector(sel).getBoundingClientRect();
      const summary = rect('.home-row-summary'), protection = rect('.home-row-protection');
      const activity = rect('.home-activity');
      const actions = rect('.home-actions'), actionCircle = root.querySelector('.home-action-icon');
      const ruleHeading = rect('.home-rules .home-card-heading');
      const proxyHeading = rect('.home-proxy .home-card-heading');
      const ruleGrid = rect('.home-rules-grid');
      const list = root.querySelector('.activity-list');
      const row = rect('.activity-row');
      const before = getComputedStyle(actionCircle, '::before');
      const divider = getComputedStyle(root.querySelector('.home-rule-link:nth-child(2)'), '::before');
      const headerText = getComputedStyle(root.querySelector('.home-wordmark'));
      const blank = (card, content) => {
        const outer = rect(card), inner = rect(content);
        return { top: inner.top-outer.top, bottom: outer.bottom-inner.bottom };
      };
      return {
        dnsBlank:blank('.home-dns','.home-dns-content'),
        appsBlank:blank('.home-apps','.home-apps-col'),
        rulesBottom:rect('.home-rules').bottom-rect('.home-rules-grid').bottom,
        proxyBottom:rect('.home-proxy').bottom-rect('.home-proxy-inner').bottom,
        header:rect('.home-header').height, wordmark:parseFloat(headerText.fontSize),
        summary:summary.height, protection:protection.height,
        firstGap:protection.top-summary.bottom, secondGap:activity.top-protection.bottom,
        activity:activity.height, row:row.height, actions:actions.height,
        circleWidth:parseFloat(before.width), circleHeight:parseFloat(before.height),
        stopHeight:rect('.home-action-primary-face').height,
        headingDelta:ruleHeading.top-proxyHeading.top,
        ruleGap:ruleGrid.top-ruleHeading.bottom,
        dividerWidth:divider.borderLeftWidth,
        listClient:list.clientHeight, listScroll:list.scrollHeight,
        filteredTop:rect('.activity-row-top').top,
        categoriesTop:rect('.activity-row-bottom').top,
      };
    });
    const near = (value, target) => Math.abs(value-target)<=1;
    assert.ok(near(homeBalance.wordmark,24), 'Wordmark 24px: '+JSON.stringify(homeBalance));
    assert.ok(near(homeBalance.header,54) && near(homeBalance.summary,60) &&
      near(homeBalance.protection,82), 'Header/cards: '+JSON.stringify(homeBalance));
    assert.ok([homeBalance.dnsBlank.top,homeBalance.dnsBlank.bottom,
      homeBalance.appsBlank.top,homeBalance.appsBlank.bottom,
      homeBalance.rulesBottom,homeBalance.proxyBottom].every(v=>v>=-1 && v<=15),
      'Summary card blank space must stay compact: '+JSON.stringify(homeBalance));
    assert.ok(near(homeBalance.firstGap,9) && near(homeBalance.secondGap,9),
      'Compact Home gaps: '+JSON.stringify(homeBalance));
    assert.ok(homeBalance.activity >= 300 && near(homeBalance.actions,70) &&
      near(homeBalance.stopHeight,45) && near(homeBalance.circleWidth,46) &&
      near(homeBalance.circleHeight,46), 'Responsive activity/actions: '+JSON.stringify(homeBalance));
    assert.ok(near(homeBalance.row,50) && homeBalance.listClient>=220 &&
      homeBalance.listClient<homeBalance.activity,
      'Activity list must occupy the remaining space: '+JSON.stringify(homeBalance));
    assert.ok(Math.abs(homeBalance.headingDelta)<.5 && near(homeBalance.ruleGap,2) &&
      homeBalance.dividerWidth==='1px', 'Rule alignment and dividers: '+JSON.stringify(homeBalance));
    // The capturedHome fixture has only four rows. Temporarily duplicate visible
    // entries to verify scroll containment without changing application data.
    const activityScroll = await activeView().locator('.activity-list').evaluate(el => {
      const source = el.querySelector('.activity-row');
      const clones = Array.from({length:5},()=>source.cloneNode(true));
      for(const clone of clones) el.appendChild(clone);
      const available = el.scrollHeight-el.clientHeight;
      el.scrollTop=150;
      const reached=el.scrollTop;
      for(const clone of clones) clone.remove();
      el.scrollTop=0;
      return {available,reached};
    });
    assert.ok(activityScroll.available>80 && activityScroll.reached>50, 'Activity list must scroll independently, reached='+JSON.stringify(activityScroll));
    const controlsAfterScroll = await activeView().evaluate(root => ({
      filter:root.querySelector('.activity-row-top').getBoundingClientRect().top,
      categories:root.querySelector('.activity-row-bottom').getBoundingClientRect().top,
    }));
    assert.ok(near(controlsAfterScroll.filter,homeBalance.filteredTop) &&
      near(controlsAfterScroll.categories,homeBalance.categoriesTop),
      'Scrolling Activity items must not move its decision, time or category controls');

    // Dynamic viewport acceptance: 390 and 320 CSS px, both decisions and
    // themes. Graph labels must fit without Home scrolling; only list rows move.
    for (const width of [390,320]) {
      await p.setViewportSize({width,height:780});
      for (const theme of ['dark','light']) {
        await p.evaluate(theme => {
          const key='rethink_ui_proto_v1';
          const saved=JSON.parse(localStorage.getItem(key));
          saved.state.theme=theme;
          localStorage.setItem(key,JSON.stringify(saved));
        },theme);
        await p.reload();
        for (const decision of ['Blocked','Allowed']) {
          await tap(decision);
          await tap('Graph view');
          const fit = await activeView().evaluate(root => {
            const body=root.querySelector('.home-body');
            const panel=root.querySelector('.activity-panel');
            const graph=root.querySelector('.activity-graph:not([hidden])');
            const plot=root.querySelector('.activity-plot');
            const actions=root.querySelector('.home-actions');
            const timeLabels=Array.from(root.querySelectorAll('.plot-time'));
            const bounds=el=>el.getBoundingClientRect();
            return {
              bodyOverflow:getComputedStyle(body).overflowY,
              bodyClient:body.clientHeight, bodyScroll:body.scrollHeight,
              graphTop:bounds(graph).top, graphBottom:bounds(graph).bottom,
              panelTop:bounds(panel).top, panelBottom:bounds(panel).bottom,
              actionsTop:bounds(actions).top,
              plotHeight:bounds(plot).height,
              labelBottom:Math.max(...timeLabels.map(el=>bounds(el).bottom)),
            };
          });
          assert.equal(fit.bodyOverflow,'hidden',width+'/'+theme+'/'+decision+' Home should not scroll');
          assert.ok(fit.bodyScroll<=fit.bodyClient+2 &&
            fit.graphTop>=fit.panelTop-1 && fit.graphBottom<=fit.panelBottom+1 &&
            fit.graphBottom<=fit.actionsTop+1 && fit.plotHeight>=140 &&
            fit.labelBottom<=fit.panelBottom+1,
            'Graph and axis labels must fit: '+JSON.stringify({width,theme,decision,...fit}));

          await tap('List view');
          const scrollFit = await activeView().evaluate(root=>{
            const list=root.querySelector('.activity-list');
            const body=root.querySelector('.home-body');
            const actions=root.querySelector('.home-actions');
            const top=root.querySelector('.activity-row-top');
            const bottom=root.querySelector('.activity-row-bottom');
            const item=list.querySelector('.activity-row');
            const before=[top,bottom,actions].map(el=>el.getBoundingClientRect().top);
            const copies=Array.from({length:12},()=>item.cloneNode(true));
            copies.forEach(copy=>list.appendChild(copy));
            list.scrollTop=150;
            const moved=list.scrollTop;
            const after=[top,bottom,actions].map(el=>el.getBoundingClientRect().top);
            copies.forEach(copy=>copy.remove());
            list.scrollTop=0;
            return {moved,before,after,bodyOverflow:getComputedStyle(body).overflowY,
              listOverflow:getComputedStyle(list).overflowY,bodyScroll:body.scrollHeight,bodyClient:body.clientHeight};
          });
          assert.ok(scrollFit.moved>=100 && scrollFit.bodyOverflow==='hidden' &&
            scrollFit.listOverflow==='auto' && scrollFit.bodyScroll<=scrollFit.bodyClient+2 &&
            scrollFit.before.every((y,i)=>Math.abs(y-scrollFit.after[i])<=1),
            'Only activity results should scroll: '+JSON.stringify({width,theme,decision,...scrollFit}));
        }
      }
    }
    await p.setViewportSize({width:390,height:780});
    await scenario('capturedHome');

    // H-2: Icon-free DNS card, 14dp radii, accent numerator / muted denominator, primary 'Apps allowed', pink Blocked count
    assert.equal(await activeView().locator('.home-dns svg').count(), 0, 'Compact DNS card must not include extra icon');
    assert.equal(await activeView().locator('.home-apps-allowed').evaluate(el => getComputedStyle(el).color), tokens.primary);
    assert.equal(await activeView().locator('.home-apps-total').first().evaluate(el => getComputedStyle(el).color), tokens.secondary);
    assert.equal(await activeView().locator('.home-apps-label').evaluate(el => getComputedStyle(el).color), tokens.secondary);
    assert.equal(await activeView().locator('.home-apps-blocked').evaluate(el => getComputedStyle(el).color), tokens.secondary);

    // Check the measured geometry of the actual approved 390dp render, not just CSS declarations.
    const geometry = async selectors => activeView().evaluate((root, sels) => sels.map(sel => {
      const r = root.querySelector(sel).getBoundingClientRect();
      return [r.x, r.y, r.width, r.height].map(Math.round);
    }), selectors);
    const compactSelectors = ['.home-dns', '.home-apps', '.home-rules', '.home-proxy', '.activity-modes', '.activity-range', '.activity-categories', '.activity-view-toggle'];
    const homeGroupGeometry = await geometry(compactSelectors);
    const headingStyle = await activeView().locator('.home-rules .home-card-heading, .home-proxy .home-card-heading').evaluateAll(nodes => nodes.map(el => {
      const css = getComputedStyle(el);
      return [el.getBoundingClientRect().top, css.fontSize, css.fontWeight, css.lineHeight];
    }));
    assert.equal(headingStyle.length, 2);
    assert.deepEqual(headingStyle[0], headingStyle[1], 'The protection headings share one baseline and style');
    assert.deepEqual(headingStyle[0].slice(1), ['14px','500','20px']);
    const navIcons = await p.getByRole('navigation', { name:'Root navigation' }).locator('svg').evaluateAll(nodes => nodes.map(el=>el.getAttribute('viewBox')));
    assert.deepEqual(navIcons, ['0 0 24 24','0 0 512 512','0 0 32 32','0 0 512 512','0 0 512 512']);
    assert.ok(headerBoxes.every(b => b.bottom <= 54.5), 'Header hit targets must not overlap the first card');
    assert.equal(await activeView().locator('.home-apps-label').evaluate(el => Math.round(el.getBoundingClientRect().height)), 16, 'Apps allowed must stay on one line');
    assert.equal(await activeView().locator('.home-dns-status').evaluate(el => Math.round(el.getBoundingClientRect().height)), 16, 'DNS status must stay on one line');
    assert.equal(await activeView().locator('.home-outline-badge').first().evaluate(el => getComputedStyle(el).backgroundColor), await p.evaluate(() => { const el=document.createElement('span'); el.style.backgroundColor='var(--surface-variant)'; document.body.append(el); const c=getComputedStyle(el).backgroundColor; el.remove(); return c; }));
    assert.ok(await ruleTouchTargets(), 'All three rule links must have at least 48dp-wide and -high hit targets');
    async function ruleTouchTargets() {
      return activeView().locator('.home-rule-link').evaluateAll(nodes => nodes.length === 3 && nodes.every(el => {const r=el.getBoundingClientRect(); return r.width >= 48 && r.height >= 48;}));
    }

    // H-3: Active proxy types only, dot-free proxy slots, all 3 simultaneous rule links
    await expectText('Universal rules');
    await expectText('RPN');
    assert.equal(await activeView().locator('.home-proxy .home-card-heading').innerText(), 'RPN');
    assert.doesNotMatch(await activeView().locator('.home-proxy .home-card-heading').innerText(), /Proxies|WireGuard profile/i);
    assert.equal(await activeView().locator('.home-proxy-dot').count(), 0, 'Proxy slots must not render extra dots');
    const ruleBtns = activeView().locator('.home-rule-link:visible');
    assert.equal(await ruleBtns.count(), 3);
    const proxyBarColors = await activeView().locator('.home-proxy-bar').evaluateAll(els => els.map(el => getComputedStyle(el).backgroundColor));
    assert.ok(new Set(proxyBarColors).size >= 3, `Proxy bars should be colored when RPN is active: ${proxyBarColors}`);
    const proxyCountColors = await activeView().locator('.home-proxy-slot').evaluateAll(slots => slots.map(slot => ({
      bar:getComputedStyle(slot.querySelector('.home-proxy-bar')).backgroundColor,
      count:getComputedStyle(slot.querySelector('.home-proxy-count')).color,
    })));
    assert.ok(proxyCountColors.every(slot => slot.bar === slot.count),
      `Each RPN count must match its status bar: ${JSON.stringify(proxyCountColors)}`);
    await ruleBtns.nth(0).click();
    await expectText('Universal firewall');
    await back();
    await ruleBtns.nth(1).click();
    await expectText('Universal IP & Domain rules');
    assert.equal(await activeView().getByRole('button', { name: 'IP & Port Rules', exact: true }).locator('span').count(), 1);
    await back();
    await ruleBtns.nth(2).click();
    await expectText('Universal IP & Domain rules');
    assert.equal(await activeView().getByRole('button', { name: 'Domain Rules', exact: true }).locator('span').count(), 1);
    await back();

    // H-4: Label-above-count ordering, exact blocked/allowed/graph tinting, identical panel bounds, shared range & decision retention, partial history note
    await assertNoFallbackCircle(activeView(), 'Home compact dashboard');
    assert.equal(await activeView().locator('.activity-line-swatch').count(), 0, 'Decision buttons must not render extra line swatches');
    const firstCatOrder = await category('Apps').evaluate(el => Array.from(el.children).map(c => c.className));
    assert.deepEqual(firstCatOrder, ['activity-cat-label', 'activity-cat-count'], 'Category label must sit above count line');
    // Owner handset refinements: active decision stays accented; inactive decision uses muted text.
    assert.equal(await activeView().locator('.activity-modes .allowed').evaluate(el => getComputedStyle(el).color), tokens.secondary);
    assert.equal(await activeView().locator('.activity-view-toggle').evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
    assert.equal(await activeView().locator('.activity-view-toggle button').count(), 1);
    assert.equal(await btn('Graph view').locator('svg').count(), 2);
    assert.equal(await btn('Graph view').locator('svg').first().evaluate(el => el.getBoundingClientRect().width), 22);
    assert.equal(await activeView().locator('.activity-view-icon[data-current=true]').count(), 1);
    assert.equal(await activeView().locator('.activity-view-icon[data-current=true]').evaluate(el => getComputedStyle(el).color), tokens.warn);
    const timeSpacing = await activeView().locator('.activity-range button span').evaluateAll(nodes => nodes.slice(1).map((el,i) => {
      const a=el.getBoundingClientRect(), b=nodes[i].getBoundingClientRect();
      return (a.left+a.width/2)-(b.left+b.width/2);
    }));
    assert.ok(timeSpacing.every(d=>Math.abs(d-timeSpacing[0])<1), 'Time labels should be evenly spaced');
    assert.equal(await category('Apps').locator('.activity-category-chevron').count(), 1, 'Selected category alone shows a chevron');
    assert.equal(await category('Network').locator('.activity-category-chevron').count(), 0, 'Unselected categories do not show chevrons');
    const categoryVisual = await category('Apps').evaluate(el => ({
      target:el.getBoundingClientRect().height,
      face:parseFloat(getComputedStyle(el,'::before').height)
    }));
    const decisionFaceHeight = await activeView().locator('.activity-mode-face').first().evaluate(el => el.getBoundingClientRect().height);
    assert.equal(categoryVisual.target,48, 'Category retains a 48dp touch target');
    assert.equal(categoryVisual.face,42, 'The chip fits both the label and count');
    assert.equal(decisionFaceHeight,32);
    const categoryWidths = await activeView().locator('.activity-categories button').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().width));
    assert.ok(categoryWidths.every(w=>Math.abs(w-categoryWidths[0])<1), 'Category tracks should be equally spaced');
    assert.notEqual(await activeView().locator('.activity-action-pill').first().evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
    assert.equal(await activeView().locator('.activity-action-pill').first().evaluate(el => getComputedStyle(el).borderTopWidth), '1px');
    const rowVisual = await activeView().locator('.activity-row').first().evaluate(el => {
      const icon=el.querySelector('.home-outline-badge').getBoundingClientRect();
      const title=el.querySelector('.activity-entry strong').getBoundingClientRect();
      const meta=el.querySelector('.activity-entry small').getBoundingClientRect();
      return { rowHeight:el.getBoundingClientRect().height, iconWidth:icon.width, iconHeight:icon.height,
        iconTop:icon.top, iconBottom:icon.bottom, titleTop:title.top, metaBottom:meta.bottom,
        titleBottom:title.bottom, metaTop:meta.top };
    });
    assert.equal(Math.round(rowVisual.rowHeight),50, 'Activity rows remain compact');
    assert.equal(rowVisual.iconWidth,28);
    assert.equal(rowVisual.iconHeight,28);
    assert.ok(rowVisual.titleTop >= rowVisual.iconTop - .5 && rowVisual.metaBottom <= rowVisual.iconBottom + .5, 'The two-line app text block fits within its icon');
    assert.ok(rowVisual.metaTop>=rowVisual.titleBottom, 'Activity metadata stays below the app title');
    const actionShape = await activeView().locator('.activity-action').first().evaluate(el => {
      const outer=el.getBoundingClientRect(), pill=el.querySelector('.activity-action-pill'), inner=pill.getBoundingClientRect();
      return { outerHeight:outer.height, outerWidth:outer.width, pillHeight:inner.height, pillWidth:inner.width,
        fontWeight:getComputedStyle(pill).fontWeight, borderRadius:getComputedStyle(pill).borderRadius };
    });
    assert.ok(actionShape.outerHeight>=48 && actionShape.pillHeight===26, 'A compact action face retains a 48dp target');
    assert.ok(Math.abs(actionShape.outerWidth-actionShape.pillWidth)<1, 'Action outline should fit its text with proportional padding');
    assert.equal(actionShape.fontWeight,'500');
    assert.equal(actionShape.borderRadius,'8px');
    assert.equal(await activeView().locator('.activity-action-pill').first().evaluate(el => getComputedStyle(el).color), tokens.secondary);
    assert.equal(await activeView().locator('.activity-entry strong').first().evaluate(el => getComputedStyle(el).fontWeight), '400');
    assert.equal(await activeView().locator('.activity-entry small').first().evaluate(el => getComputedStyle(el).color), tokens.secondary);
    // Blocked list: only Blocked tinted, selected Apps pink tint, all 4 counts pink
    assert.equal(await activeView().locator('.activity-modes .blocked .activity-mode-face').evaluate(el => getComputedStyle(el).backgroundColor), tokens.neutralSelection);
    assert.equal(await activeView().locator('.activity-modes .blocked .activity-mode-face').evaluate(el => getComputedStyle(el).color), tokens.bad);
    assert.equal(await activeView().locator('.activity-modes .allowed').evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
    assert.equal(await category('Apps').evaluate(el => getComputedStyle(el, '::before').backgroundColor), tokens.neutralSelection);
    const blockedCountColors = await activeView().locator('.activity-cat-count b').evaluateAll(els => els.map(el => getComputedStyle(el).color));
    assert.ok(blockedCountColors.every(c => c === tokens.bad), `All blocked list counts must be pink: ${blockedCountColors}`);
    const listPanelRect = await activeView().locator('.activity-panel').evaluate(el => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; });
    const categoryAnchors = () => activeView().locator('.activity-cat-label, .activity-cat-count').evaluateAll(nodes => nodes.map(el => {const r=el.getBoundingClientRect(); return [Math.round(r.x+r.width/2),Math.round(r.y),Math.round(r.height)];}));
    const listAnchors = await categoryAnchors();
    const row4H = await activeView().locator('.activity-row-top').evaluate(el => Math.round(el.getBoundingClientRect().height));
    const row5H = await activeView().locator('.activity-row-bottom').evaluate(el => Math.round(el.getBoundingClientRect().height));
    assert.equal(row4H, 48, `Row 4 should be 48px high at 390dp, got ${row4H}`);
    assert.equal(row5H, 48, `Row 5 should be 48px high at 390dp, got ${row5H}`);
    // Allowed list: only Allowed tinted, selected category blue tint, all 4 counts blue
    await tap('24h');
    assert.equal(await btn('24h').getAttribute('aria-pressed'), 'true');
    assert.equal(await btn('24h').evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
    assert.equal(await btn('24h').evaluate(el => getComputedStyle(el).color), tokens.warn);
    assert.match(await btn('24h').evaluate(el => getComputedStyle(el).textDecorationLine), /underline/);
    await tap('Allowed');
    assert.equal(await activeView().locator('.activity-modes .allowed .activity-mode-face').evaluate(el => getComputedStyle(el).backgroundColor), tokens.neutralSelection);
    assert.equal(await activeView().locator('.activity-modes .allowed .activity-mode-face').evaluate(el => getComputedStyle(el).color), tokens.accent);
    assert.equal(await activeView().locator('.activity-modes .blocked').evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
    assert.equal(await category('Apps').evaluate(el => getComputedStyle(el, '::before').backgroundColor), tokens.neutralSelection);
    const allowedCountColors = await activeView().locator('.activity-cat-count b').evaluateAll(els => els.map(el => getComputedStyle(el).color));
    assert.ok(allowedCountColors.every(c => c === tokens.accent), `All allowed list counts must be blue: ${allowedCountColors}`);
    // Graph mode: both decision segments tinted & disabled, amber category fill, identical panel bounds, inline 'allowed / blocked'
    await tap('Graph view');
    assert.equal(await btn('24h').getAttribute('aria-pressed'), 'true');
    assert.equal(await activeView().locator('.activity-modes .allowed .activity-mode-face').evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
    assert.equal(await activeView().locator('.activity-modes .blocked .activity-mode-face').evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
    assert.equal(await activeView().locator('.activity-modes .allowed .activity-mode-face').evaluate(el => getComputedStyle(el).borderTopWidth), '0px');
    assert.equal(await activeView().locator('.activity-modes .blocked .activity-mode-face').evaluate(el => getComputedStyle(el).borderTopWidth), '0px');
    assert.equal(await activeView().locator('.activity-modes button:disabled').count(), 2);
    assert.equal(await activeView().locator('.activity-modes .allowed').evaluate(el => getComputedStyle(el).color), tokens.accent);
    assert.equal(await activeView().locator('.activity-modes .blocked').evaluate(el => getComputedStyle(el).color), tokens.bad);
    assert.ok((await activeView().locator('.activity-cat-count b.allowed').evaluateAll(els=>els.map(el=>getComputedStyle(el).color))).every(c=>c===tokens.accent));
    assert.ok((await activeView().locator('.activity-cat-count b.blocked').evaluateAll(els=>els.map(el=>getComputedStyle(el).color))).every(c=>c===tokens.bad));
    assert.equal(await activeView().locator('.activity-view-icon[data-current=true]').evaluate(el => getComputedStyle(el).color), tokens.warn);
    assert.equal(await activeView().locator('.activity-view-toggle').evaluate(el => Math.round(el.getBoundingClientRect().width)), 76);
    assert.equal(await category('Apps').evaluate(el => getComputedStyle(el, '::before').backgroundColor), tokens.neutralSelection);
    const graphPanelRect = await activeView().locator('.activity-panel').evaluate(el => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; });
    assert.deepEqual(graphPanelRect, listPanelRect, 'List and Graph must share identical activity panel bounds');
    assert.deepEqual(await categoryAnchors(), listAnchors, 'Category labels and count baselines must remain stable when switching views');
    assert.deepEqual(await geometry(compactSelectors), homeGroupGeometry, 'All groups must stay in place in graph view');
    assert.equal(await activeView().locator('.activity-cat-sep').first().textContent(), ' / ');
    await tap('1w');
    await activeView().getByText(/Partial history/i).filter({ visible: true }).first().waitFor({ state: 'visible' });
    await tap('List view');
    assert.equal(await btn('1w').getAttribute('aria-pressed'), 'true');
    assert.equal(await btn('Allowed').getAttribute('aria-pressed'), 'true');
    const prevCategoryLayout = await geometry(['.activity-categories button:nth-child(1)','.activity-categories button:nth-child(2)','.activity-categories button:nth-child(3)','.activity-categories button:nth-child(4)']);
    await toggle('DNS');
    assert.equal(await category('DNS').locator('.activity-category-chevron').count(), 1);
    assert.equal(await category('Apps').locator('.activity-category-chevron').count(), 0);
    assert.deepEqual(await geometry(['.activity-categories button:nth-child(1)','.activity-categories button:nth-child(2)','.activity-categories button:nth-child(3)','.activity-categories button:nth-child(4)']), prevCategoryLayout);
    await toggle('DNS');
    await expectText('1w ×');
    await back();

    // H-5: Dark #17181b surface consistency, 56/246/56 bottom actions (48dp high), upward mode chevron
    const cardBgs = await activeView().locator('.home-dns, .home-apps, .home-rules, .home-proxy, .home-activity').evaluateAll(els =>
      els.map(el => getComputedStyle(el).backgroundColor)
    );
    assert.ok(cardBgs.every(bg => bg === tokens.surface), `Expected dark #17181b surface-container on Home cards: ${cardBgs}`);
    const actionBoxes = await activeView().locator('.home-actions button').evaluateAll(els => els.map(el => ({ w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) })));
    assert.ok(actionBoxes.every(b => b.h >= 48), `Bottom actions must be >=48dp high: ${JSON.stringify(actionBoxes)}`);
    assert.equal(actionBoxes[0].w, 56);
    assert.equal(actionBoxes[2].w, 56);
    const sideActionVisuals = await activeView().locator('.home-action-icon').evaluateAll(els => els.map(el => {
      const box=el.getBoundingClientRect(), face=getComputedStyle(el,'::before'), icon=el.querySelector('svg').getBoundingClientRect();
      return { targetWidth:box.width, targetHeight:box.height, faceWidth:parseFloat(face.width), faceHeight:parseFloat(face.height), iconWidth:icon.width, iconHeight:icon.height };
    }));
    assert.ok(sideActionVisuals.every(x => x.targetWidth===56 && x.targetHeight===48 && x.faceWidth===46 && x.faceHeight===46 && x.iconWidth===20 && x.iconHeight===20),
      `Pause and mode controls use approved 46px circular faces inside retained hit targets: ${JSON.stringify(sideActionVisuals)}`);
    const stopVisual = await btn('Stop').evaluate(el => {
      const box=el.getBoundingClientRect(), face=el.querySelector('.home-action-primary-face'), r=face.getBoundingClientRect();
      const style=getComputedStyle(face);
      return { targetHeight:box.height, faceHeight:r.height, fontSize:style.fontSize, fontWeight:style.fontWeight,
        fontFamily:style.fontFamily, letterSpacing:style.letterSpacing };
    });
    assert.equal(stopVisual.targetHeight,48);
    assert.equal(stopVisual.faceHeight,45);
    assert.deepEqual([stopVisual.fontSize,stopVisual.fontWeight,stopVisual.letterSpacing],
      ['16px','500','0.1px']);
    assert.ok(await btn('Protection modes').locator('svg').evaluate(el => el.classList.contains('rotate-180')), 'Mode chevron should point up');

    // H-6: Selection weight cue (no unrequested borders), monochrome proxy when RPN inactive, font scaling & 3-digit/long DNS stress test
    const activeWeight = await btn('Allowed').evaluate(el => Number(getComputedStyle(el).fontWeight));
    const inactiveWeight = await btn('Blocked').evaluate(el => Number(getComputedStyle(el).fontWeight));
    assert.ok(activeWeight > inactiveWeight, 'Selected decision should be heavier than unselected decision');

    await scenario('running');
    await tap('Home');
    assert.equal(await activeView().locator('.home-status-text').innerText(), 'PROTECTED BY WIREGUARD');
    const monoProxyBars = await activeView().locator('.home-proxy-bar').evaluateAll(els => els.map(el => getComputedStyle(el).backgroundColor));
    assert.equal(new Set(monoProxyBars).size, 1, 'Proxy bars should be monochrome when RPN is inactive');
    // Reproduce the actual handset's resolver, rather than only the default fixture.
    await p.evaluate(() => {
      const key = 'rethink_ui_proto_v1', data = JSON.parse(localStorage.getItem(key));
      data.state.resolver = 'dns4';
      localStorage.setItem(key, JSON.stringify(data));
    });
    await p.reload();
    await tap('Home');
    await expectText('Sky (Rethink)');
    for (const w of [390, 360, 345, 340, 336, 320]) {
      await p.setViewportSize({ width: w, height: 740 });
      const rowCheck = await activeView().evaluate((root) => {
        const ySet = (sel) => new Set(Array.from(root.querySelectorAll(sel)).map(el => Math.round(el.getBoundingClientRect().top)));
        return {
          proxyBars: ySet('.home-proxy-bar').size,
          row2: ySet('.home-row-summary > *').size,
          row3: ySet('.home-row-protection > *').size,
          row4: ySet('.activity-row-top > *').size,
          row5: ySet('.activity-row-bottom > *').size,
          cats: ySet('.activity-categories button').size,
        };
      });
      assert.deepEqual(rowCheck, { proxyBars: 1, row2: 1, row3: 1, row4: 1, row5: 1, cats: 1 }, `Expected single-row Home alignment at ${w}px: ${JSON.stringify(rowCheck)}`);
      const navOverflow = await p.locator('nav button', { hasText: 'Configure' }).locator('span').evaluate(el => el.scrollWidth > el.clientWidth + 1);
      assert.equal(navOverflow, false, `Configure bottom nav label truncated at ${w}px`);
      const dnsStatus = await activeView().locator('.home-dns-status').evaluate(el => {
        const latency=el.querySelector('.home-dns-latency');
        const range=document.createRange(); range.selectNodeContents(latency);
        const lineHeight=parseFloat(getComputedStyle(el).lineHeight);
        return { lines:new Set(Array.from(range.getClientRects(),r=>Math.round(r.top))).size, text:latency.textContent, height:el.getBoundingClientRect().height, lineHeight };
      });
      assert.equal(dnsStatus.text, '31 ms');
      assert.equal(dnsStatus.lines, 1, 'Latency number and unit must never split');
      if (w>=336) assert.ok(dnsStatus.height<=dnsStatus.lineHeight+1, `DNS status should fit on one line at ${w}px: ${JSON.stringify(dnsStatus)}`);
      const normalPanel = await geometry(['.activity-row-top','.activity-row-bottom','.activity-panel']);
      const aligned = await activeView().locator('.activity-categories button').evaluateAll(nodes => nodes.every(el => {
        const lab=el.querySelector('.activity-cat-label').getBoundingClientRect(), count=el.querySelector('.activity-cat-count').getBoundingClientRect(), box=el.getBoundingClientRect();
        const style=getComputedStyle(el.querySelector('.activity-cat-label'));
        return Math.abs((lab.left+lab.width/2)-(box.left+box.width/2))<=.5 &&
          Math.abs((count.left+count.width/2)-(box.left+box.width/2))<=.5 &&
          style.paddingLeft===style.paddingRight;
      }));
      assert.ok(aligned, `Category labels and counts must be centered with room for their chevrons at ${w}px`);
      const dimensions = await activeView().evaluate(root => {
        const fits = el => {
          const r=el.getBoundingClientRect(), par=el.parentElement.getBoundingClientRect();
          return r.left >= par.left-1 && r.right <= par.right+1 && el.scrollWidth <= el.clientWidth+1;
        };
        const labelNodes = Array.from(root.querySelectorAll('.home-apps-label,.home-proxy-label,.home-dns-status,.home-status-text,.activity-cat-label'));
        const labelResults = labelNodes.map(el => {
          const style=getComputedStyle(el), r=el.getBoundingClientRect(), par=el.parentElement.getBoundingClientRect();
          const inBounds=r.left>=par.left-1 && r.right<=par.right+1;
          const textFits=el.scrollWidth<=el.clientWidth+1 ||
            (style.textOverflow==='ellipsis' && style.overflowX==='hidden');
          return { label:el.className, text:el.textContent, inBounds, textFits, width:el.clientWidth, scrollWidth:el.scrollWidth };
        });
        return {
          labelsFit: labelResults.every(x=>x.inBounds && x.textFits),
          labelOverflow: labelResults.filter(x=>!x.inBounds || !x.textFits),
          touchTargets: Array.from(root.querySelectorAll('.activity-segments button,.home-rule-link')).every(el => {
            const r=el.getBoundingClientRect(); return r.width >= (el.closest('.activity-range') ? 34 : 47.5) && r.height >= 48;
          }),
          summaryHeight: root.querySelector('.home-row-summary').getBoundingClientRect().height,
          categoryWidths: Array.from(root.querySelectorAll('.activity-categories button')).map(el=>el.getBoundingClientRect().width),
          proxyHeight: root.querySelector('.home-row-protection').getBoundingClientRect().height
        };
      });
      assert.ok(dimensions.labelsFit && dimensions.touchTargets, `Handset labels/touch targets fail at ${w}: ${JSON.stringify(dimensions)}`);
      assert.ok(dimensions.summaryHeight <= 87 && dimensions.proxyHeight <= 103, `Unexpected summary height at ${w}: ${JSON.stringify(dimensions)}`);
      assert.ok(dimensions.categoryWidths.every(width => Math.abs(width-dimensions.categoryWidths[0])<1), `Category tracks must be equal at ${w}`);
      assert.equal(await p.locator('nav').evaluate(el => Math.round(el.getBoundingClientRect().height)), 64);
      await tap('Graph view');
      assert.deepEqual(await geometry(['.activity-row-top','.activity-row-bottom','.activity-panel']), normalPanel, `List and graph change geometry at ${w}`);
      assert.ok(await activeView().locator('.activity-cat-pair').evaluateAll(nodes => nodes.every(el => {
        const r=el.getBoundingClientRect(), par=el.closest('button').getBoundingClientRect();
        return r.left >= par.left-1 && r.right <= par.right+1;
      })), `Graph counts overflow at ${w}`);
      await tap('List view');
    }

    // Header reflects actual enabled proxy types (not merely a paid subscription).
    for (const spec of ['WIREGUARD','SOCKS5','HTTP','ORBOT','RPN','MIXED']) {
      await p.evaluate(type => {
        const key='rethink_ui_proto_v1', data=JSON.parse(localStorage.getItem(key));
        data.state.rpnActive = type === 'RPN' || type === 'MIXED';
        data.state.mode='combined';
        data.state.service='running';
        data.state.profiles = [{id:'testwg',name:'Arbitrarily long profile name',enabled:type==='WIREGUARD'||type==='MIXED',assignedApps:[],peer:'example.invalid',lockdown:false}];
        data.state.proxies=['SOCKS5','HTTP','Orbot'].map(t=>({id:t,type:t,enabled:t.toUpperCase()===type,assignedApps:[]}));
        localStorage.setItem(key,JSON.stringify(data));
      },spec);
      await p.reload();
      await tap('Home');
      const expected=spec==='MIXED'?'PROTECTED BY RPN + WG':'PROTECTED BY '+spec;
      assert.equal(await activeView().locator('.home-status-text').innerText(),expected);
      const expectedCardHeading = {WIREGUARD:'WireGuard',SOCKS5:'SOCKS5',HTTP:'HTTP',ORBOT:'Orbot',RPN:'RPN',MIXED:'RPN + WireGuard'}[spec];
      assert.equal(await activeView().locator('.home-proxy .home-card-heading').innerText(),expectedCardHeading,
        'Proxy card should list only active proxy types for '+spec);
      assert.doesNotMatch(await activeView().locator('.home-proxy .home-card-heading').innerText(), /Arbitrarily long profile name|Proxies/);
      for (const width of [320,340,390]) {
        await p.setViewportSize({width,height:680});
        assert.ok(await activeView().locator('.home-status-text').evaluate(el=>{
          const r=el.getBoundingClientRect(), p=el.parentElement.getBoundingClientRect();
          const h=parseFloat(getComputedStyle(el).lineHeight);
          return r.width<=p.width+1 && r.height<=h+1 && el.scrollWidth<=el.clientWidth+1;
        }), `Status must fit one line for ${spec} at ${width}px`);
      }
    }
    await scenario('running');
    await tap('Home');

    // Stress-test long DNS name, synthetic 3-digit app counts, and 130% font scale
    await p.evaluate(() => {
      const key = 'rethink_ui_proto_v1';
      const data = JSON.parse(localStorage.getItem(key));
      data.state.fontScale = 1.3;
      const resolver = data.state.resolvers.find(r => r.id === data.state.resolver) || data.state.resolvers[0];
      if (resolver) resolver.name = 'Extended Private DoH Resolver';
      data.state.apps = Array.from({ length: 140 }, (_, i) => ({
        id: i + 1,
        name: `App ${i + 1}`,
        packageName: `org.example.stress${i + 1}`,
        wifi: true,
        mobile: true,
        background: true,
        policy: i < 10 ? 'blocked' : i < 20 ? 'isolated' : i < 30 ? 'bypass' : i < 40 ? 'excluded' : 'normal',
        isSystem: false,
      }));
      const sample = data.state.history[0];
      data.state.history = ['allowed','blocked'].flatMap(decision =>
        ['connection','dns'].flatMap(kind => Array.from({length:130},(_,i)=>({
          ...sample,id:`home-stress-${decision}-${kind}-${i}`, app:i+1, host:`stress-${i}.example`, kind, decision, minutesAgo:1,
        }))));
      localStorage.setItem(key, JSON.stringify(data));
    });
    await p.reload();
    await tap('Home');
    for (const width of [320, 360, 390]) {
      await p.setViewportSize({ width, height: 780 });
      assert.ok(await activeView().locator('.home-body:visible').first().evaluate(el => el.scrollWidth <= el.clientWidth), `Home overflowed under fontScale=1.3/stress at ${width}px`);
      const listGeometry = await geometry(['.activity-row-top','.activity-row-bottom','.activity-panel']);
      await tap('Graph view');
      assert.deepEqual(await geometry(['.activity-row-top','.activity-row-bottom','.activity-panel']), listGeometry, 'Wide count layout must be reserved in both views');
      assert.ok(await activeView().locator('.activity-categories button').evaluateAll(nodes => nodes.every(el => {
        const r=el.getBoundingClientRect(), c=el.querySelector('.activity-cat-pair').getBoundingClientRect();
        return c.left >= r.left-0.5 && c.right <= r.right+0.5;
      })), `Paired 3-digit counts must fit inside their category at ${width}px`);
      await tap('List view');
    }
    await p.setViewportSize({ width: 390, height: 780 });
    console.log('H-1..H-7 Home balance, scroll, typography and dashboard regression checks passed');

    assert.deepEqual(issues,[]);
  } finally {
    await browser?.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});

