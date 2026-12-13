import crypto from 'node:crypto';
import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1000, height: 625 },
  });
  page.on("pageerror", (e) => console.log("error", e.message.slice(0, 300)));
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type()))
      console.log(m.text().slice(0, 140));
  });
  let requests=0,errors=0
 page.on('response',r=>{requests++;if(r.status()>=400&&r.url().includes('/api/')===false){console.log('Response',r.status(),r.url().slice(0,125));errors++}})
 page.on('pageerror',()=>errors++)
 const base=process.env.TEST_URL||'http://127.0.0.1:3101'
 const start=Date.now()
 await page.goto(base+'/', { timeout: 100000 });
  await page.waitForSelector(".scene canvas", {
    state: "attached",
    timeout: 45000,
  });
  await page.waitForFunction(()=>document.body.textContent.includes('/ 30')||document.body.textContent.includes('discovered')&&!document.body.textContent.includes('/ 0 discovered'))
 await page.waitForTimeout(4600)
 console.log('first scene',Date.now()-start,requests,await page.evaluate(()=>[performance.getEntriesByType('navigation')[0].loadEventEnd,performance.getEntriesByType('resource').reduce((a,b)=>a+b.transferSize,0)]))
  await page.screenshot({ path: "test-results/view.jpg" });
  await page.getByTitle("Enable sound").click();
  await page.keyboard.press("m");
  await page.screenshot({ path: "test-results/map.jpg" });
  await page.clock.setFixedTime(await page.evaluate(()=>new Date().setHours(22,0,0,0)));await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.keyboard.press("m");
  await page.waitForTimeout(900);
  await page.screenshot({ path: "test-results/night.jpg" });
  await page.keyboard.press("m");
  await page.clock.setFixedTime(await page.evaluate(()=>new Date().setHours(12,0,0,0)));await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.keyboard.press("m");
  await page.mouse.move(500, 495);
  await page.mouse.down();
  await page.mouse.move(500, 220, { steps: 5 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: "test-results/sky.jpg" });
  await page.mouse.move(500, 495, { steps: 5 });
  await page.mouse.up();
  await page.keyboard.down("w");
  await page.waitForTimeout(1200);
  await page.keyboard.up("w");
  await page.getByTitle("Search").click();
  await page.locator("article input").fill("Bloomly");
  await page.locator(".row").first().click();
  await page.waitForSelector("aside");
  console.log(await page.locator("aside").innerText());
  await page.screenshot({ path: "test-results/door.jpg" });
  await page.keyboard.press("e");
  await page.waitForSelector(".dialogue");
  await page.waitForTimeout(680);
  await page.screenshot({ path: "test-results/conversation.jpg" });
  await page.getByText("How is your startup doing?").click();
  await page.locator(".speech").click();
  console.log(await page.locator(".speech").innerText());
  const opened = page.context().waitForEvent("page");
  await page.getByText("Visit your product").click();
  const destination = await opened;
  await destination.waitForURL("https://example.com/?product=Bloomly", {waitUntil:"commit", timeout:20000});
  await page.waitForTimeout(1300);
  for (const popup of page.context().pages())
    if (popup !== page) {
      console.log("Visited", popup.url());
      await popup.close();
    }
  await page.bringToFront();
  console.log(await page.locator(".meta").innerText());
  await page.setViewportSize({ width: 390, height: 800 });
  await page.getByTitle("List your building").click();
  for (const [name, value] of Object.entries({
    name: "Local Test",
    url: "https://example.org/"+crypto.randomUUID(),
    description: "Local sample",
  }))
    await page.locator("[name=" + name + "]").fill(value);
  const advance=()=>page.getByRole('button',{name:'Continue',exact:true}).click()
 await advance()
 await advance()
 await page.locator('[name=founder]').fill('Test')
 await page.getByText("Customize your founder").click();
  await page
    .locator("textarea")
    .first()
    .fill("Welcome to my custom workspace!");
  await page.locator("details select").first().selectOption("Suit");
  await page.getByText("Walk", { exact: true }).click();
  await page
    .locator(".portrait")
    .first()
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  const png = await page.locator(".portrait").first().screenshot();
  await page
    .locator("details input[type=file]")
    .setInputFiles({ name: "avatar.png", mimeType: "image/png", buffer: png });
  if (await page.getByText("Apply crop").isEnabled())
    throw Error("Consent bypass");
  await page.locator(".consent input").check();
  await page.getByText("Apply crop").click();
  await page.getByText("Wave", { exact: true }).click();
  await page.locator(".avatarStage").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "test-results/avatar.jpg" });
  await advance()
 await page.waitForTimeout(800);await page.screenshot({path:"test-results/preview.jpg"})
 await page.getByText("Review listing").click();
 if(process.env.TEST_URL){await page.getByText('Save draft').click();await page.reload();await page.waitForSelector('.scene canvas');await page.waitForTimeout(1200);console.log("edge preview completed",errors);if(errors)throw Error('browser error');process.exitCode=0}
 else {
  await page.getByText("Publish listing").click();
  await page
    .locator("aside")
    .getByText("Local Test", { exact: true })
    .first()
    .waitFor({ timeout: 8000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "test-results/mobile.jpg" });
  console.log("submission OK");
  await page.keyboard.press("e");
  await page.locator(".speech").click();
  console.log(await page.locator(".speech").innerText());
  await page.getByText("How is your startup doing?").click();
  await page.locator(".speech").click();
  console.log(await page.locator(".speech").innerText());
  await page.getByText("Goodbye").click();
  await page.getByText("Edit product").click();await advance();await page.locator("[name=users]").fill("110000");await advance();
  await page.getByText("Customize your founder").click();
  await page.getByText("Remove photo").click();
  if (await page.locator("img.portrait").count()) throw Error("Removal failed");
  await page
    .locator("details input[type=file]")
    .setInputFiles({
      name: "replacement.png",
      mimeType: "image/png",
      buffer: png,
    });
  await page.locator(".consent input").check();
  await page.getByText("Apply crop").click();
  await page.getByText("Customize your founder").click();
  await advance();
  await page.getByText("Review listing").click();
  await page.getByText("Publish listing").click();
  await page.waitForSelector("aside");
  await page.keyboard.down("w");
  await page.waitForTimeout(2200);
  await page.keyboard.up("w");
  await page.waitForTimeout(400);
  if (!(await page.locator("aside").isVisible()))
    throw Error("Player crossed entrance");
  await page.reload();
  await page.waitForSelector("aside");
  await page.keyboard.press("e");
  await page.waitForSelector("img.portrait");
  await page.getByText("Goodbye").click();
  console.log("Saved photo restored");
  await page.keyboard.press("m");
  await page.locator("section button").nth(0).click();
  await page.waitForTimeout(1200);
  console.log(await page.locator("header").innerText());
  await page.setViewportSize({ width: 1000, height: 625 });
  await page.keyboard.press("m");
  await page.clock.setFixedTime(await page.evaluate(()=>new Date().setHours(22,0,0,0)));await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.locator("section button").nth(3).click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "test-results/city.jpg" });
  await page.mouse.move(500, 450);
  await page.mouse.down();
  await page.mouse.move(500, 270, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "test-results/towers.jpg" });
}
} finally {
  await browser.close();
}
