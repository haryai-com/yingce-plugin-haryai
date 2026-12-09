// 影策 from a fresh install to HaryAI's models with every protocol set,
// one marked screenshot per README step (out/NN-name.png). Models are only
// read; nothing is generated, so a run costs nothing.
//
//   HARYAI_KEY=… node scripts/shots.mjs [http://localhost:3000]
//
// HARYAI_KEY: the repo secret, a demo account in the retail group.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { shot, VIEW } from "./mark.mjs";

const BASE = process.argv[2] || "http://localhost:3000";
const KEY = process.env.HARYAI_KEY;
if (!KEY) throw new Error("HARYAI_KEY is not set");
const OUT = "out";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({ locale: "zh-CN", viewport: { width: VIEW.width, height: VIEW.height }, deviceScaleFactor: 2 });
const page = await context.newPage();
page.setDefaultTimeout(30000);

let n = 0;
const file = (name) => `${OUT}/${String(++n).padStart(2, "0")}-${name}.png`;
const modal = () => page.locator(".ant-modal-wrap:visible .ant-modal").last();
// antd puts a space between the two characters of a two-character button.
const button = (scope, text) => scope.getByRole("button", { name: new RegExp(`^\\s*${[...text].join("\\s*")}\\s*$`) });
const select = (scope, label) => scope.locator(".ant-select", { has: page.locator(`input[aria-label="${label}"]`) });
async function choose(sel, option, search) {
  await sel.click();
  if (search) await page.keyboard.type(search); // a long, virtual list
  await page.locator(".ant-select-dropdown:visible .ant-select-item-option", { hasText: option }).first().click();
}

try {
  // A fresh 影策's first account is its admin; making it is not a README step.
  const r = await page.request.post(`${BASE}/api/auth/register`, { data: { username: "admin", password: "HaryAI-demo-2026", acceptedTerms: true } });
  if (!r.ok()) throw new Error(`register: ${r.status()} ${await r.text()}`);

  // 插件管理 → 上传插件 → haryai.yingce-plugin
  await page.goto(`${BASE}/admin/plugins`);
  const upload = button(page, "上传插件");
  await upload.waitFor();
  await shot(page, file("plugins"), [upload]);
  await upload.click();
  const dlg = modal();
  await dlg.locator("input[type=file]").waitFor({ state: "attached" });
  await page.waitForTimeout(1000); // the dialog's opening animation
  await shot(page, file("upload"), [dlg.locator(".ant-upload").first()], { crop: dlg });
  await dlg.locator("input[type=file]").setInputFiles("haryai.yingce-plugin");
  // 134 plugins over several pages: find it by name.
  // The success toast's words change between 影策 versions: wait for the
  // dialog to close (or say what it shows instead).
  await page.waitForTimeout(5000);
  await page.screenshot({ path: `${OUT}/debug-after-upload.png` });
  console.log(`after upload: ${(await page.locator(".ant-message, .ant-notification, .ant-modal-wrap:visible").allInnerTexts()).join(" | ").replace(/\s+/g, " ").slice(0, 400)}`);
  if (await modal().count()) await page.keyboard.press("Escape");
  await page.waitForTimeout(1000);
  await page.getByPlaceholder("搜索插件名称、ID 或作者").fill("HaryAI");
  const row = page.locator("tr", { hasText: "HaryAI" }).first();
  await row.waitFor();
  await page.waitForTimeout(1500);
  await shot(page, file("installed"), [row]);

  // 渠道与模型 → 从服务商目录接入 → 自定义配置
  await page.goto(`${BASE}/admin/channels`);
  const fromCatalog = button(page, "从服务商目录接入");
  await fromCatalog.waitFor();
  await shot(page, file("channels"), [fromCatalog]);
  await fromCatalog.click();
  const custom = page.getByRole("button", { name: /自定义配置/ });
  await custom.waitFor();
  await page.waitForTimeout(1500);
  await shot(page, file("custom"), [custom]);
  await custom.click();

  // The Key 分组 form
  const form = page.locator(".ant-modal", { hasText: "新增独立 Key 分组" });
  await form.getByLabel("Key 分组名称").waitFor();
  await page.waitForTimeout(1200); // the dialogs' animations
  await form.getByLabel("Key 分组名称").fill("HaryAI");
  await form.getByLabel("Base URL").fill("https://api.haryai.com");
  await form.getByLabel("API Key / Access Key").fill(KEY);
  const save = button(form, "保存");
  await shot(page, file("key"), [form.getByLabel("Base URL"), form.locator(".ant-form-item", { hasText: "模型目录格式" }).locator(".ant-select"), form.getByLabel("API Key / Access Key"), save], { crop: form });
  await save.click();

  // Saving reads the model list: pick all and import.
  const pick = page.locator(".ant-modal", { hasText: "选择要导入的模型" });
  await pick.waitFor();
  await page.waitForTimeout(1000);
  const all = button(pick, "全选");
  await all.click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/debug-import.png` });
  // The plugin doesn't carry HappyWan (billed by the second): leave it out.
  const hw = pick.locator("label, tr, li", { hasText: /happywan/i }).first();
  if (await hw.count()) { await hw.locator("input[type=checkbox]").first().uncheck({ force: true }).catch(() => {}); await page.waitForTimeout(500); }
  const confirm = button(pick, "确认导入");
  await shot(page, file("import"), [all, confirm], { crop: pick });
  await confirm.click();
  await pick.waitFor({ state: "hidden" });

  // Select a kind's models → 批量修改 → its type and protocol. Video first, with
  // a shot of each step; chat and images the same way, unshot.
  async function batchSet(rows, type, protocol, search, shots) {
    await rows.first().waitFor();
    for (let i = 0, c = await rows.count(); i < c; i++) await rows.nth(i).locator(".ant-checkbox-input").check();
    await page.waitForTimeout(800);
    const batch = button(page, "批量修改");
    if (shots) await shot(page, file("select-video"), [rows.first().locator(".ant-checkbox"), batch]);
    await batch.click();
    const edit = page.locator(".ant-modal", { hasText: "批量修改" });
    await edit.waitFor();
    await page.waitForTimeout(1000);
    await choose(select(edit, "未设置类型的模型类型"), type);
    await choose(select(edit, "未设置类型调用协议"), protocol, search);
    await edit.locator(".ant-modal-title").click(); // close the list so the choice shows
    await page.waitForTimeout(600);
    // What 积分模板, 模型启用 and 可供用户使用 offer (debug, video only).
    if (shots) {
      const opts = async (label) => {
        const row = edit.locator("div", { has: page.getByText(label, { exact: true }) }).last();
        const box = row.locator("input[type=checkbox]").first();
        if (await box.count()) await box.check({ force: true }).catch(() => {});
        const sel = edit.locator(".ant-select", { has: page.locator(`input[aria-label*="${label}"]`) }).first();
        const target = (await sel.count()) ? sel : row.locator(".ant-select").last();
        await target.click().catch(() => {});
        await page.waitForTimeout(800);
        const list = await page.locator(".ant-select-dropdown:visible .ant-select-item-option").allInnerTexts();
        console.log(`options ${label}: ${list.join(" | ")}`);
        await page.screenshot({ path: `${OUT}/debug-opt-${label}.png` });
        await edit.locator(".ant-modal-title").click();
        await page.waitForTimeout(400);
      };
      for (const l of ["积分模板", "模型启用", "可供用户使用", "能力模板"]) await opts(l).catch((e) => console.log(`opt ${l}: ${e.message.split("\n")[0]}`));
      console.log(`batch labels: ${(await edit.allInnerTexts()).join(" ").replace(/\s+/g, " ").slice(0, 500)}`);
      // Leave the batch as before (uncheck what was checked).
      for (const b of await edit.locator("input[type=checkbox]:checked").all()) await b.uncheck({ force: true }).catch(() => {});
    }
    const ok = button(edit, "保存");
    if (shots) await shot(page, file("protocol"), [select(edit, "未设置类型的模型类型"), select(edit, "未设置类型调用协议"), ok], { crop: edit });
    await ok.click();
    await edit.waitFor({ state: "hidden" });
    await page.waitForTimeout(2000);
  }
  const rows = (pattern) => page.locator("tr.ant-table-row", { hasText: pattern });
  // Each kind by its ids (影策 imports every model as 待配置, untyped).
  const KINDS = { 视频: /seedance/, 文本: /deepseek|claude|gpt-\d|minimax/i, 图片: /seedream|gemini|gpt-image|banana/i };
  const kind = (tag) => rows(KINDS[tag]);
  await page.screenshot({ path: `${OUT}/debug-imported.png`, fullPage: true });
  await batchSet(kind("视频"), "视频", "HaryAI 视频（Seedance）", "HaryAI", true);
  await batchSet(kind("文本"), "文本", "OpenAI Chat Completions", "Chat Completions");
  await batchSet(kind("图片"), "图片", "OpenAI Images", "OpenAI Images");

  // Every model has its protocol: video on HaryAI's, chat and images on 影策's own
  await page.locator("tr.ant-table-row", { hasText: "待配置" }).first().waitFor({ state: "detached", timeout: 10000 }).catch(async () => {
    const left = await page.locator("tr.ant-table-row", { hasText: "待配置" }).allInnerTexts();
    throw new Error(`still 待配置: ${left.map((t) => t.replace(/\s+/g, " ").slice(0, 60)).join(" | ")}`);
  });
  const cell = (pattern, text) => rows(pattern).first().locator("td", { hasText: text }).first();
  await shot(page, file("done"), [cell("deepseek", "Chat"), cell("seedream", "Images"), cell("seedance", "HaryAI")]);

  // Prices and switching on: what a model's 编辑 / 更多 open, and the Key
  // group's 启用 (debug shots while the steps are worked out).
  const dbg = async (name) => page.screenshot({ path: `${OUT}/debug-${name}.png` });
  try {
    const chatRow = rows("deepseek").first();
    await button(chatRow, "编辑").click();
    await page.waitForTimeout(1500);
    await dbg("edit-chat");
    await page.getByRole("tab", { name: "积分定价" }).click().catch(() => {});
    await page.waitForTimeout(1200);
    await dbg("edit-chat-price");
    const dlg2 = modal();
    if (await dlg2.count()) { await dlg2.evaluate((el) => el.scrollTo?.(0, 10000)); await page.waitForTimeout(500); await dbg("edit-chat-bottom"); }
    await page.keyboard.press("Escape");
    await page.waitForTimeout(800);
    await chatRow.getByText("更多").click();
    await page.waitForTimeout(800);
    await dbg("more-chat");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(800);
    const videoRow = rows("seedance").first();
    await button(videoRow, "编辑参数").click();
    await page.waitForTimeout(1500);
    await dbg("edit-video");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(800);
    const on = button(page, "启用").first();
    await dbg("before-enable");
    await on.click();
    await page.waitForTimeout(1500);
    await dbg("after-enable");
    await button(page, "确认启用").click();
    await page.waitForTimeout(2000);
    await dbg("enabled");
    console.log(`after enable: ${(await page.locator(".ant-message").allInnerTexts()).join(" | ")}`);
    const reread = button(page, "读取模型").first();
    await reread.click();
    await page.waitForTimeout(3000);
    await dbg("reread");
  } catch (e) {
    console.log(`explore: ${e.message.split("\n")[0]}`);
    await dbg("explore-failed");
  }
} catch (error) {
  await page.screenshot({ path: `${OUT}/debug.png`, fullPage: true }).catch(() => {});
  throw error;
} finally {
  await browser.close();
}
