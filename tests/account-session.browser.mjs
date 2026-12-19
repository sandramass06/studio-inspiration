import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const {chromium} = createRequire(import.meta.url)('playwright');

const origin = process.env.STUDIO_TEST_ORIGIN ?? 'http://127.0.0.1:4173';
assert.equal(new URL(origin).hostname, '127.0.0.1');
const sessionKey = 'studio-inspiration-isolated-session-v1';
const email = 'studio@example.invalid';
const account = {id: 'account-a', email, email_confirmed_at: '2026-12-01'};
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {});
try {
 for (const canRefresh of [true, false]) {
  const page = await browser.newPage();
  page.setDefaultTimeout(7000);
  let expired = false;
  const calls = [];
  await page.route('**/*', async route => {
   const request = route.request();
   const url = new URL(request.url());
   if (url.origin === origin) return route.continue();
   if (url.origin !== 'https://nnyxfabephnwuybadlwo.supabase.co') return route.abort();

   const {pathname, search} = url;
   const token = request.headers().authorization;
   let status = 200;
   let json = account;
   if (request.method() === 'OPTIONS') {
    status = 204;
   } else {
    calls.push({pathname, token});
    switch (pathname) {
     case '/auth/v1/otp':
      assert.equal(url.searchParams.get('redirect_to'), origin + '/?auth_return=1');
      assert.deepEqual(request.postDataJSON(), {email, create_user: true});
      json = {};
      break;
     case '/auth/v1/user':
      status = expired && token === 'Bearer initial' ? 401 : 200;
      break;
     case '/auth/v1/token':
      assert.equal(search, '?grant_type=refresh_token');
      assert.deepEqual(request.postDataJSON(), {refresh_token: 'initial-refresh'});
      status = canRefresh ? 200 : 400;
      json = canRefresh ? {access_token: 'fresh', refresh_token: 'fresh-refresh'} : {};
      break;
     case '/auth/v1/logout':
      assert.equal(search, '?scope=local');
      status = token === 'Bearer fresh' ? 204 : 401;
      break;
     case '/functions/v1/studio-quota-analysis': {
      const data = request.postDataJSON();
      json = {premium: true};
      if (data.action === 'status') {
       assert.deepEqual(data, {action: 'status'});
       break;
      }
      assert.deepEqual(Object.keys(data).sort(), ['action', 'h', 'requestId', 'rotationTenues', 'universe']);
      assert.equal(data.action, 'analyze');
      assert.match(data.h, /^#[0-9a-f]{6}$/i);
      assert.equal(data.universe, 'mode');
      json.result = {palettes: ['A', 'B', 'C'].map(label => [label, [data.h, '#27598d', '#913e5c', '#d0bdad']])};
      break;
     }
     default:
      return route.abort();
    }
   }
   return route.fulfill({
    status,
    ...(status === 204 ? {} : {json}),
    headers: {
     'access-control-allow-origin': origin,
     'access-control-allow-headers': 'apikey,authorization,content-type',
     'access-control-allow-methods': 'GET,POST,OPTIONS',
    },
   });
  });

  await page.goto(origin);
  await page.locator('#account-email').fill(email);
  await page.locator('#account-form button').click();
  await page.locator('#account-message').filter({hasText: 'Consulte ta boîte'}).waitFor();
  await page.goto(origin + '/?auth_return=1#access_token=initial&refresh_token=initial-refresh');
  await page.locator('#account-message').filter({hasText: 'Accès complet retrouvé'}).waitFor();
  assert.equal(page.url(), origin + '/#compte');
  assert.ok(await page.locator('#inspirations-open').isHidden());

  await page.locator('#photo').setInputFiles(fileURLToPath(new URL('../studio-bague.webp', import.meta.url)));
  await page.locator('#harmonies .harmony').nth(2).waitFor();
  assert.equal(await page.locator('#harmonies .harmony').count(), 3);
  assert.match(await page.locator('#preview').getAttribute('src'), /^blob:/);

  expired = true;
  await page.locator('#account-logout').click();
  await page.locator('#account-logout').waitFor({state: 'hidden'});
  assert.equal(await page.evaluate(key => localStorage.getItem(key), sessionKey), null);
  assert.equal(await page.locator('#photo').inputValue(), '');
  assert.equal(await page.locator('#preview').getAttribute('src'), null);
  assert.equal(await page.locator('#harmonies .harmony').count(), 0);
  assert.ok(calls.some(({pathname}) => pathname === '/auth/v1/token'));
  assert.deepEqual(calls.filter(({pathname}) => pathname === '/auth/v1/logout'), canRefresh
   ? [{pathname: '/auth/v1/logout', token: 'Bearer fresh'}] : []);
  assert.ok(!calls.some(({pathname}) => /studio_inspirations|\/checkout/.test(pathname)));
  console.log(canRefresh ? 'Session renouvelée et révoquée' : 'Session déjà révoquée et effacée');
  await page.close();
 }
} finally {
 await browser.close();
}
