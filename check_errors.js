const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const errors = [];

  // 탭 1: 방장
  const ctx1 = await browser.newContext();
  const page1 = await ctx1.newPage();
  page1.on('console', msg => {
    if (msg.type() === 'error') errors.push(`[TAB1] ${msg.text()}`);
  });
  page1.on('pageerror', err => errors.push(`[TAB1 pageerror] ${err.message}`));

  // 탭 2: 입장자
  const ctx2 = await browser.newContext();
  const page2 = await ctx2.newPage();
  page2.on('console', msg => {
    if (msg.type() === 'error') errors.push(`[TAB2] ${msg.text()}`);
  });
  page2.on('pageerror', err => errors.push(`[TAB2 pageerror] ${err.message}`));

  await page1.goto('http://localhost:57214');
  await page2.goto('http://localhost:57214');
  await page1.waitForLoadState('networkidle');
  await page2.waitForLoadState('networkidle');

  // 초기 로드 에러
  await page1.waitForTimeout(2000);

  console.log('=== 초기 로드 에러 ===');
  if (errors.length === 0) console.log('없음');
  errors.forEach(e => console.log(e));
  errors.length = 0;

  // PvP 버튼 클릭 → 방 만들기
  await page1.click('button[onclick="showPvpLobby()"]');
  await page1.waitForTimeout(500);
  await page1.click('button[onclick="pvpCreate()"]');
  await page1.waitForTimeout(3000);

  // 방 코드 읽기
  const codeEl = await page1.$('#pvpRoomCode');
  const codeText = codeEl ? await codeEl.textContent() : '';
  const code = codeText.replace('방 코드:', '').trim();
  console.log('\n=== 방 코드:', code, '===');

  if (code) {
    // 탭2: 방 입장
    await page2.click('button[onclick="showPvpLobby()"]');
    await page2.waitForTimeout(300);
    await page2.fill('#pvpCodeInput', code);
    await page2.click('button[onclick="pvpJoin()"]');
    await page2.waitForTimeout(4000);
  }

  console.log('\n=== PvP 진행 중 에러 ===');
  if (errors.length === 0) console.log('없음');
  errors.forEach(e => console.log(e));

  await browser.close();
})().catch(e => { console.error('스크립트 에러:', e.message); process.exit(1); });
