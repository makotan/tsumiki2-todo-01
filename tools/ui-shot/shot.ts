// QUESTLOG の見た目と操作を、Playwright の headless WebKit で確かめて PNG に残す。
// 実行: mise exec -- bun tools/ui-shot/shot.ts   (OUT_DIR で出力先、SKIP_BUILD=1 で既存の dist を使う)
import { webkit, type Page } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dir, '../..');
const outDir = process.env.OUT_DIR ?? '/private/tmp/claude-501/s/728868909490/scratchpad/shots';
mkdirSync(outDir, { recursive: true });

if (!process.env.SKIP_BUILD) {
  const p = Bun.spawnSync(['bun', 'x', 'vite', 'build'], { cwd: root, stdout: 'inherit', stderr: 'inherit' });
  if (p.exitCode !== 0) throw new Error('vite build に失敗');
}
const built = await Bun.build({ entrypoints: [join(import.meta.dir, 'inject.ts')], target: 'browser', format: 'iife' });
if (!built.success) throw new Error(built.logs.join('\n'));
const injectJs = await built.outputs[0].text();

const dist = join(root, 'dist');
const server = Bun.serve({
  port: 0,
  async fetch(req) {
    const path = new URL(req.url).pathname;
    const f = Bun.file(join(dist, path === '/' ? 'index.html' : path));
    return (await f.exists()) ? new Response(f) : new Response('not found', { status: 404 });
  },
});

const browser = await webkit.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 720 } });
const problems: string[] = [];
page.on('console', (m) => {
  if (['error', 'warning'].includes(m.type())) problems.push(`[console.${m.type()}] ${m.text()}`);
});
page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`));
await page.addInitScript(injectJs);

const shot = async (name: string) => {
  await page.waitForTimeout(250);
  await page.screenshot({ path: join(outDir, `${name}.png`), caret: 'initial' });
  console.log('shot', name);
};
const press = async (k: string, n = 1) => {
  for (let i = 0; i < n; i++) await page.keyboard.press(k);
  await page.waitForTimeout(80);
};
const open = async () => {
  await page.goto(`http://localhost:${server.port}/`);
  await page.getByRole('listbox', { name: 'MENU' }).waitFor();
  await page.locator('body').click({ position: { x: 5, y: 5 } });
};
const goto = async (label: string) => {
  await page.getByRole('listbox', { name: 'MENU' }).getByRole('option', { name: label }).click();
  await page.mouse.move(2, 2); // :hover の手が残らないように
  await page.waitForTimeout(150);
};

async function scenarios(p: Page) {
  void p;
  await open();
  await shot('01-main-inbox');

  await goto('NEXT');
  await press('ArrowRight');
  await shot('02-next-context-filter');

  await press('Enter');
  await shot('03-item-detail');
  await press('Escape');

  await press('c');
  await page.keyboard.type('日本語のタイトル');
  await shot('04-capture-typed');
  await press('Enter');
  await shot('04b-capture-after-enter');
  console.log('focus after capture Enter:', await page.evaluate(() => document.activeElement?.getAttribute('aria-label')));
  await press('Escape');
  await goto('INBOX');
  console.log('captured visible:', await page.getByText('日本語のタイトル').count());
  await goto('INBOX');
  await press('p');
  await shot('05-clarify-1');
  await press('Enter');
  await shot('05b-clarify-2');
  await press('Enter');
  await shot('05c-clarify-3');
  await press('Escape', 3);

  // 振り分けの行き先の入力。選びは質問ごとに YES に戻り、矢印は YES/NO を入れ替える(YES = Enter、NO = ↓ Enter)
  const answers = async (seq: string) => {
    for (const c of seq) {
      if (c === 'N') await press('ArrowDown');
      await press('Enter');
    }
  };
  const clarifyTo = async (seq: string, name: string) => {
    await goto('INBOX');
    await press('p');
    await page.getByRole('dialog').waitFor();
    await answers(seq);
    await shot(name);
    await press('Escape', 8);
    await page.getByRole('dialog').waitFor({ state: 'detached' });
  };
  await clarifyTo('YNY', '05d-clarify-waiting');
  await clarifyTo('YNNY', '05e-clarify-calendar');
  await clarifyTo('YNNNY', '05f-clarify-project');

  await goto('PROJECTS');
  await press('Enter');
  await shot('06-projects-command-window');
  await press('Escape');

  // goto はメニューのクリックで一覧に入る(= 段階 1)
  await goto('REVIEW');
  await shot('07a-review-step1');
  await press('ArrowRight');
  await shot('07-review-step2');
  await press('ArrowRight');
  await shot('07c-review-step3');
  await press('Escape', 3);
  await shot('07d-review-menu-focus');

  await goto('CONFIG');
  await shot('08-config');

  await goto('TRASH');
  await press('Enter');
  await shot('09-trash-command-window');
  await press('Escape');

  // NEXT を ALL に戻して、2 行をキーで入れ替える(S で掴む → ↓ → Enter で置く)
  await goto('NEXT');
  await press('ArrowLeft');
  await shot('10a-keyboard-swap-before');
  await press('s');
  await press('ArrowDown');
  await shot('10-keyboard-swap');
  await press('Enter');
  await shot('10b-keyboard-swap-after');

  await goto('CALENDAR');
  await shot('11-calendar-atb');
}

try {
  await scenarios(page);
} finally {
  console.log('--- console / page errors:', problems.length);
  for (const x of problems) console.log(x);
  await browser.close();
  server.stop();
}
