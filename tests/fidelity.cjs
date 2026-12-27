// Run with Playwright installed after npm run build. Exercise only the standalone HTML.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');

(async () => {
  const origin = pathToFileURL(require('node:path').resolve('rethink-standalone.html')).href;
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
    const counts = ()=>p.locator('button:visible').filter({hasText:/ACTIVE.*IDLE.*FAILING.*STOPPED/i}).first().innerText();
    assert.match((await counts()).replace(/\s/g,''), /RPN1ACTIVE1IDLE0FAILING0STOPPED/);
    const category = name => p.getByRole('group',{name:'Activity category'}).getByRole('button',{name,exact:true});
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
    await expectText('PROTECTED WITH RPN');
    assert.equal((await state()).hasTunnel,true);
    await demo();
    await p.getByLabel('RPN mx').selectOption('failing');
    await back();
    assert.match((await counts()).replace(/\s/g,''), /1ACTIVE0IDLE1FAILING/);
    await click('RPN');
    await p.getByRole('button',{name:/Mexico failing/i}).click();
    await expectText('failing');
    await back(); await back();
    await scenario('capturedHome');
    assert.match((await counts()).replace(/\s/g,''), /1ACTIVE1IDLE/);
    await scenario('paused');
    await p.clock.fastForward(901000);
    await expectText('PROTECTED');
    await scenario('noTunnel');
    await tap('Pause');
    await expectText('Cannot pause: Rethink not active');
    await scenario('running');
    await expectText('Travel');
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
    await tap('STOP');
    await settle('home-stopped');
    await expectText('NOT PROTECTED');
    await p.clock.runFor(400);
    await tap('START');
    await expectText('PROTECTED');
    await scenario('lockdown');
    await tap('STOP');
    await tap('Cancel');
    await expectText('PROTECTED');
    await scenario('vpnConflict');
    await tap('START');
    await expectText('Disable Always-on VPN');
    await tap('Cancel');
    await scenario('permissionChain');
    await tap('START');
    await tap('Deny');
    assert.equal((await state()).service,'stopped');
    await p.clock.runFor(400);
    await tap('START');
    await tap('Grant');
    await tap('Cancel');
    assert.equal((await state()).service,'stopped');
    await p.clock.runFor(400);
    await tap('START');
    await tap('Allow');
    await expectText('PROTECTED');
    await tap('Configure');
    await back();
    await expectText('PROTECTED');
    await back();
    await tap('Reopen Rethink');
    await expectText('PROTECTED');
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
    await p.getByRole('img',{name:/Activity grid/}).click({position:{x:313,y:86}});
    await settle('home-interval');
    await activeView().locator('button[aria-expanded=false]:visible').first().click();
    await activeView().locator('button[aria-expanded=true]:visible').first().click(); await tap('1 hr'); await tap('24 hr'); await back();
    await back();
    await tap('List view');
    await toggle('Apps');
    await settle('blocked-apps');
    const initial = (await state()).rules;
    const assist = activeView();
    await assist.getByText('Allow (15 min)',{exact:true}).filter({visible:true}).first().click(); await tap('Revoke');
    assert.deepEqual((await state()).rules,initial);
    await p.getByRole('button',{name:/Domains \(/}).click(); await settle('blocked-domains');
    await activeView().getByPlaceholder('Filter domains or apps').filter({visible:true}).first().fill('tracker');
    await tap('Trust'); assert.equal((await state()).rules.length,initial.length+1);
    await tap('Undo'); assert.deepEqual((await state()).rules,initial);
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
    await expectText('PROTECTED WITH RPN');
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
    const v3Dom = await p.evaluate(() => {
      const radio = Array.from(document.querySelectorAll('main [role="radio"]')).find(x => x.textContent.trim() === 'Rethink DNS');
      const chain = [];
      for (let n = radio; n && chain.length < 9; n = n.parentElement) {
        const s = getComputedStyle(n), r = n.getBoundingClientRect();
        chain.push({ tag:n.tagName, className:typeof n.className==='string'?n.className.slice(0,75):'',
          inert:n.inert, ariaHidden:n.getAttribute('aria-hidden'), display:s.display,
          visibility:s.visibility, pointerEvents:s.pointerEvents, rect:{x:r.x,y:r.y,w:r.width,h:r.height} });
      }
      return { chain, inertNodes:Array.from(document.querySelectorAll('[inert]')).map(n=>n.tagName+'.'+String(n.className).slice(0,50)),
        ariaHidden:Array.from(document.querySelectorAll('[aria-hidden="true"]')).map(n=>n.tagName+'.'+String(n.className).slice(0,50)).slice(0,12) };
    });
    console.log('V3_DOM', JSON.stringify(v3Dom), 'cssCount', await activeView().locator('[role="radio"]').filter({hasText:'Rethink DNS'}).count(), 'roleCount', await p.getByRole('radio',{name:'Rethink DNS',exact:true}).count());
    await p.getByRole('radio',{name:'Rethink DNS',exact:true}).click(); await click('Add server');
    const baseLists = (await state()).blocklists;
    await click('Malware'); await tap('Advanced');
    const firstTag = btn('Toggle ' + baseLists.find(b=>b.source==='remote' && b.group==='malware').name);
    assert.equal(await firstTag.getAttribute('aria-pressed'),'true');
    await firstTag.click();
    await tap('Simple');
    assert.equal(await txt('Malware').locator('xpath=ancestor::button').getAttribute('aria-pressed'),'false');
    await back(); await expectText('Save Changes'); await tap('Continue');
    await tap('Discard');
    assert.deepEqual((await state()).blocklists,baseLists);
    await p.getByRole('radio',{name:'Rethink DNS',exact:true}).click(); await click('Add server'); await click('Spam'); await tap('Apply (RDNS Plus)');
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
    await tap('Edit SSIDs');
    const ssid = activeView().getByPlaceholder('Enter Wi-Fi identifier (SSID)').filter({visible:true}).first();
    await ssid.fill('Lab'); await tap('Add SSID'); await tap('Cancel');
    assert.equal((await state()).locationSettings.mx.ssids,undefined);
    await tap('Edit SSIDs');
    await p.getByRole('combobox').last().selectOption('partial');
    await ssid.fill('Lab'); await tap('Add SSID'); await ssid.fill('lab'); await tap('Add SSID');
    await expectText('SSID already exists in the list');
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
    await click('Language'); await p.getByRole('radio',{name:/español/i}).first().click();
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
    await expectText('PROTECTED WITH RPN'); assert.ok(!(await state()).preferences.checkUpdates);
    await scenario('running'); await tap('Stats'); await tap('Close All'); await tap('Cancel');
    await tap('Close All'); await tap('Proceed');
    assert.equal((await state()).history.some(h=>h.active),false);
    await scenario('capturedHome'); await toggle('Apps');
    await assist.getByText('Allow (15 min)',{exact:true}).filter({visible:true}).first().click(); await expectText('Revoke');
    await p.clock.fastForward(901000); await p.clock.runFor(1100);
    assert.equal(await txt('Revoke').count(),0);
    await back();
    await tap('Configure'); await click('Apps');
    await swipeBack();
    await expectText('Protection & Routing');
    console.log('Locale picker, automation, backup, restore, active stats, expiry and touch Back passed');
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
      const timers = mode === 'blocked' ? 'temporaryAllows' : 'temporaryBlocks';
      assert.ok(Object.values((await state())[timers]).some(t=>t>0));
      await action.click();
      assert.ok(Object.values((await state())[timers]).every(t=>!t || t <= 1));
    }
    await tap('Graph view');
    assert.equal(await activeView().locator('.activity-categories b:visible').count(),0);
    for (const [range, minutes] of [['10m',10],['24h',1440],['1w',10080],['1h',60]]) {
      await tap(range);
      assert.equal(await btn(range).getAttribute('aria-pressed'),'true');
      const history = (await state()).history;
      const totals = ['allowed','blocked'].map(d=>new Set(history.filter(h=>h.decision===d && h.minutesAgo<minutes).map(h=>h.app)).size);
      assert.deepEqual((await activeView().locator('.activity-totals strong:visible').allInnerTexts()).map(Number),totals);
      assert.equal(await activeView().locator('.plot-area polyline:visible').count(),2);
    }
    for (const width of [320,360,390,430,630,800]) {
      await p.setViewportSize({width,height:780});
      const centers = await activeView().locator('.activity-modes button:visible, .activity-totals strong:visible').evaluateAll(nodes=>
        nodes.map(node=>{const r=node.getBoundingClientRect();return r.x+r.width/2}));
      assert.deepEqual(centers.slice(0,2),centers.slice(2));
      assert.ok(await activeView().locator('.home-body:visible').first().evaluate(el=>el.scrollWidth===el.clientWidth));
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
    await reader.click();
    assert.equal((await simulate()).reason,'temporary allow');
    await reader.click();
    await tap('Allowed');
    await reader.click();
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

    assert.deepEqual(issues,[]);
  } finally {
    await browser?.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});

