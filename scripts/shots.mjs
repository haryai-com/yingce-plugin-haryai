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
// Shots added later keep their own numbers, so the earlier ones keep theirs.
const named = (name) => `${OUT}/${name}.png`;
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
  const confirm = button(pick, "确认导入");
  await shot(page, file("import"), [all, confirm], { crop: pick });
  await confirm.click();
  await pick.waitFor({ state: "hidden" });

  // Select a kind's models → 批量修改 → its type and protocol. Seedance first,
  // with a shot of each step, then HappyWan (a shot of its protocol); chat and
  // images the same way, unshot.
  // The table renders only the rows on screen: filter with its search box
  // (an id fragment) so a kind's rows are all there, as an admin would.
  const filterBox = page.getByPlaceholder("搜索此网站的模型");
  async function filter(text) {
    await filterBox.fill(text);
    await page.waitForTimeout(1200);
  }
  async function batchSet(rows, type, protocol, search, shots, query = "") {
    await filter(query);
    await rows.first().waitFor();
    for (let i = 0, c = await rows.count(); i < c; i++) await rows.nth(i).locator(".ant-checkbox-input").check();
    await page.waitForTimeout(800);
    const batch = button(page, "批量修改");
    if (shots === "seedance") await shot(page, file("select-video"), [rows.first().locator(".ant-checkbox"), batch]);
    await batch.click();
    const edit = page.locator(".ant-modal", { hasText: "批量修改" });
    await edit.waitFor();
    await page.waitForTimeout(1000);
    await choose(select(edit, "未设置类型的模型类型"), type);
    await choose(select(edit, "未设置类型调用协议"), protocol, search);
    await edit.locator(".ant-modal-title").click(); // close the list so the choice shows
    await page.waitForTimeout(600);
    const ok = button(edit, "保存");
    if (shots) await shot(page, shots === "seedance" ? file("protocol") : named(shots), [select(edit, "未设置类型的模型类型"), select(edit, "未设置类型调用协议"), ok], { crop: edit });
    await ok.click();
    await edit.waitFor({ state: "hidden" });
    await page.waitForTimeout(2000);
  }
  const rows = (pattern) => page.locator("tr.ant-table-row", { hasText: pattern });
  // Each kind by its ids (影策 imports every model as 待配置, untyped).
  await page.screenshot({ path: `${OUT}/debug-imported.png`, fullPage: true });
  await batchSet(rows(/seedance/), "视频", "HaryAI 视频（Seedance）", "HaryAI", "seedance", "seedance");
  await batchSet(rows(/happywan/), "视频", "HaryAI 视频（HappyWan）", "HappyWan", "16-happywan-protocol", "happywan");
  await batchSet(rows(/wan3\.0-video/), "视频", "HaryAI 视频（Wan）", "HaryAI", "", "wan3.0-video");
  await batchSet(rows(/kling-4\.5-preview/), "视频", "HaryAI 视频（Kling）", "HaryAI", "19-kling-protocol", "kling-4.5-preview");
  for (const q of ["deepseek", "claude", "gpt-6", "minimax"]) await batchSet(rows(new RegExp(q, "i")), "文本", "OpenAI Chat Completions", "Chat Completions", undefined, q);
  for (const q of ["seedream", "gemini", "gpt-image"]) await batchSet(rows(new RegExp(q, "i")), "图片", "OpenAI Images", "OpenAI Images", undefined, q);
  await filter("");

  // The guide configures video, chat and images. The catalog also imports
  // Seed Audio models, which have their own audio setup.
  const unconfigured = page.locator("tr.ant-table-row", { hasText: "待配置" }).filter({ hasNotText: /seed-audio-/ });
  await unconfigured.first().waitFor({ state: "detached", timeout: 10000 }).catch(async () => {
    const left = await unconfigured.allInnerTexts();
    throw new Error(`still 待配置: ${left.map((t) => t.replace(/\s+/g, " ").slice(0, 60)).join(" | ")}`);
  });
  const cell = (pattern, text) => rows(pattern).first().locator("td", { hasText: text }).first();
  await shot(page, file("done"), [cell("deepseek", "Chat"), cell("seedream", "Images"), cell("seedance", "HaryAI")]);

  // HappyWan's capabilities: 影策 gives a new protocol generic defaults
  // (until its built-in plugin carries presets, PR #1237); shots when the
  // form matches, never fatal.
  try {
    await filter("happywan");
    await rows(/happywan/).first().getByRole("button", { name: /编\s*辑/ }).first().click();
    const ed = page.locator(".ant-modal", { hasText: "编辑模型" });
    await ed.waitFor();
    await page.waitForTimeout(1000);
    await ed.getByRole("tab", { name: "能力与参数" }).click();
    await page.waitForTimeout(1000);
    const marks = [];
    for (const mode of ["全模态参考", "视频续写", "局部修改"]) {
      const box = ed.getByRole("checkbox", { name: mode, exact: true });
      await box.check();
      marks.push(box.locator("xpath=ancestor::label[1]"));
    }
    for (const res of ["1440p", "2160p"]) {
      const remove = ed.getByRole("button", { name: `移除 输出分辨率 ${res}` });
      if (await remove.count()) await remove.click();
    }
    marks.push(ed.locator("fieldset", { hasText: "输出分辨率" }).first());
    for (const [label, value] of [["最短（秒）", "2"], ["最长（秒）", "45"]]) {
      const input = ed.getByLabel(label, { exact: true });
      await input.fill(value);
      marks.push(input);
    }
    const sound = ed.getByRole("switch", { name: "生成声音支持" });
    if ((await sound.getAttribute("aria-checked")) !== "true") await sound.click();
    marks.push(sound);
    await page.waitForTimeout(600);
    await shot(page, named("17-happywan-params"), marks, { crop: ed });
    await ed.getByText("输入素材", { exact: true }).click();
    await page.waitForTimeout(800);
    const inputs = [];
    for (const [label, value] of [["最大图片引用", "50"], ["参考视频最多段数", "10"], ["参考视频总时长上限（秒，0 为不限）", "45"], ["参考音频最多段数", "10"], ["参考音频总时长上限（秒，0 为不限）", "45"]]) {
      const input = ed.getByLabel(label, { exact: true });
      await input.fill(value);
      inputs.push(input);
    }
    const saveEdit = button(ed, "保存修改");
    await page.waitForTimeout(600);
    await shot(page, named("18-happywan-inputs"), [...inputs, saveEdit], { crop: ed });
    await saveEdit.click();
    await ed.waitFor({ state: "hidden" });
    await page.waitForTimeout(1500);
  } catch (e) {
    console.log(`capabilities step: ${e.message.split("\n")[0]}`);
    await page.screenshot({ path: `${OUT}/debug-capabilities.png` });
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "放弃修改" }).click({ timeout: 3000 }).catch(() => {});
    await filter("");
  }

  // Prices and switching on. A model is enabled only with a price: one
  // model of each kind priced and saved as a credit template (kept in the
  // browser), then each kind's 批量修改 applies its template and enables.
  // The demo price is a placeholder: the guide says the operator sets their own.
  const after = (loc, label) => loc.getByText(label, { exact: true }).first().locator("xpath=following::*[contains(@class,'ant-select')][1]");
  const KIND_ROW = { 视频: "seedance", 文本: "deepseek", 图片: "seedream" };
  for (const [kindName, id] of Object.entries(KIND_ROW)) {
    await filter(id);
    const row = rows(id).first();
    await row.getByRole("button", { name: /编\s*辑/ }).first().click();
    const ed = page.locator(".ant-modal", { hasText: "编辑模型" });
    await ed.waitFor();
    await page.waitForTimeout(1000);
    await ed.getByRole("tab", { name: "积分定价" }).click();
    await page.waitForTimeout(1000);
    const price = ed.locator(".ant-form-item", { hasText: "每次售价" }).locator("input").first();
    await price.fill("10");
    const saveAs = ed.getByRole("button", { name: "将当前积分配置保存为模板" });
    if (kindName === "视频") await shot(page, file("price"), [price, saveAs], { crop: ed });
    await saveAs.click();
    const tpl = page.locator(".ant-modal", { hasText: "积分模板" }).filter({ has: page.getByLabel("积分模板名称") }).last();
    await tpl.getByLabel("积分模板名称").fill(`HaryAI ${kindName}`);
    const saveTpl = button(tpl, "保存模板");
    if (kindName === "视频") await shot(page, file("template"), [tpl.getByLabel("积分模板名称"), saveTpl], { crop: tpl });
    await saveTpl.click();
    await page.waitForTimeout(1200);
    await button(ed, "取消").click();
    // The price stays in the template only: discard it on the model.
    await page.getByRole("button", { name: "放弃修改" }).click({ timeout: 5000 }).catch(() => {});
    await ed.waitFor({ state: "hidden" });
    await page.waitForTimeout(800);
  }
  // Each kind's template and switching on, one id fragment at a time (the
  // table renders only the rows on screen).
  const ENABLE = [["seedance", "视频"], ["happywan", "视频"], ["wan3.0-video", "视频"], ["kling-4.5-preview", "视频"], ["deepseek", "文本"], ["claude", "文本"], ["gpt-6", "文本"], ["minimax", "文本"], ["seedream", "图片"], ["gemini", "图片"], ["gpt-image", "图片"]];
  for (const [q, kindName] of ENABLE) {
    await filter(q);
    const rs = rows(new RegExp(q, "i"));
    await rs.first().waitFor();
    for (let i = 0, c = await rs.count(); i < c; i++) await rs.nth(i).locator(".ant-checkbox-input").check();
    await button(page, "批量修改").click();
    const edit = page.locator(".ant-modal", { hasText: "批量修改" });
    await edit.waitFor();
    await page.waitForTimeout(1000);
    await choose(after(edit, "积分模板"), `HaryAI ${kindName}`, `HaryAI ${kindName}`);
    await edit.getByText("模型启用", { exact: true }).click();
    await choose(after(edit, "模型启用"), "启用");
    await edit.getByText("可供用户使用", { exact: true }).click();
    await choose(after(edit, "可供用户使用"), "开启全部价格档");
    await edit.locator(".ant-modal-title").click();
    await page.waitForTimeout(600);
    const ok = button(edit, "保存");
    if (q === "seedance") await shot(page, file("batch-enable"), [after(edit, "积分模板"), after(edit, "模型启用"), after(edit, "可供用户使用"), ok], { crop: edit });
    await ok.click();
    await edit.waitFor({ state: "hidden" });
    await page.waitForTimeout(2000);
  }
  await filter("");
  // The Key group: 启用, 确认启用.
  const on = button(page, "启用").first();
  await page.evaluate(() => document.querySelectorAll("*").forEach((el) => { if (el.scrollTop) el.scrollTop = 0; }));
  await on.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  console.log(`disabled models: ${await page.locator("tr.ant-table-row", { hasText: "停用" }).count()}`);
  await shot(page, file("enable"), [on]);
  await on.click();
  const confirmOn = button(page, "确认启用");
  await confirmOn.waitFor();
  await page.waitForTimeout(600);
  await confirmOn.click();
  await page.waitForTimeout(2500);
  // New models later: 读取模型 on the Key group.
  const reread = button(page, "读取模型").first();
  await shot(page, file("reread"), [reread]);
  await reread.click();
  await page.waitForTimeout(4000);
  await page.screenshot({ path: `${OUT}/debug-reread.png` });
  console.log(`reread: ${(await page.locator(".ant-modal-wrap:visible, .ant-message").allInnerTexts()).join(" | ").replace(/\s+/g, " ").slice(0, 600)}`);
} catch (error) {
  await page.screenshot({ path: `${OUT}/debug.png`, fullPage: true }).catch(() => {});
  throw error;
} finally {
  await browser.close();
}
