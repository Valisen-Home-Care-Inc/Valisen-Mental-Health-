import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import puppeteer from "puppeteer";

const base = new URL(process.env.SITE_URL || "http://127.0.0.1:3118");
assert.ok(["localhost", "127.0.0.1"].includes(base.hostname), "Use an isolated local server");
const output = process.env.CLINIC_QA_OUTPUT || "artifacts/clinic-phase";
await mkdir(output, { recursive: true });
const browser = await puppeteer.launch({ headless: true, executablePath: process.env.CLINIC_BROWSER });
const page = await browser.newPage();
const errors = [];
const advertisingRequests = [];
let received = false;
let submission;
page.on("pageerror", error => errors.push(error.message));
await page.setRequestInterception(true);
page.on("request", request => {
  const url = new URL(request.url());
  if (/googletagmanager|google-analytics|doubleclick|googleadservices|clarity\.ms/.test(url.hostname)) advertisingRequests.push(url.hostname);
  if (url.pathname === "/turnstile/v0/api.js") return request.respond({
    status: 200, contentType: "application/javascript",
    body: "window.turnstile={render:function(el,options){setTimeout(function(){options.callback('synthetic-token')},20);return 'fixture'},remove:function(){},execute:function(){}};",
  });
  if (url.pathname === "/api/ohip-waitlist") {
    submission = JSON.parse(request.postData());
    return request.respond({ status: received ? 200 : 503, contentType: "application/json", body: JSON.stringify({ message: received ? "Request received." : "Unable to confirm receipt." }) });
  }
  if (url.origin === base.origin) return request.continue();
  return request.abort();
});
const load = path => page.goto(new URL(path,base).href,{waitUntil:"networkidle2"});
const sitemap = await (await fetch(new URL("/sitemap.xml",base))).text();
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>new URL(match[1]));
assert.ok(paths.length >= 50);
try {
  const checkUrls = await Promise.all(paths.map(async canonical => {
    const response = await fetch(new URL(canonical.pathname,base), { redirect: "manual" });
    const html = await response.text();
    assert.equal(response.status, 200, canonical.pathname);
    assert.doesNotMatch(response.headers.get("x-robots-tag") || "", /noindex/, canonical.pathname);
    assert.ok(html.includes('rel="canonical" href="' + canonical.href + '"') ||
      (canonical.pathname === "/" && html.includes('rel="canonical" href="' + canonical.origin + '"')), "Canonical " + canonical.pathname);
    assert.match(html, /<h1[ >]/, canonical.pathname);
    return html.length;
  }));
  for (const [path,status] of [["/get-matched",301],["/book-consultation",301],["/therapists/wilfred-bengnwi",404],["/referrals/therapists/wilfred-bengnwi",404],["/services/missing",404]]) {
    const response = await fetch(new URL(path,base),{redirect:"manual"});
    assert.equal(response.status,status,path);
    if (status === 301) assert.equal(new URL(response.headers.get("location"),base).pathname,"/consultation");
  }
  const protectedPage = await fetch(new URL("/admin/checkpoints/referrals",base),{redirect:"manual"});
  assert.ok([302,303,307,308].includes(protectedPage.status));
  const robots = await (await fetch(new URL("/robots.txt",base))).text();
  assert.match(robots,/Sitemap: https:\/\/valisenmentalhealth.com\/sitemap.xml/);
  for (const width of [390,768,1024,1440]) {
    await page.setViewport({width,height:900,deviceScaleFactor:1});
    for (const route of ["/", "/therapists", "/ohip-therapy", "/referrals"]) {
      await load(route);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), route + " overflows at " + width);
      await page.screenshot({path:output+"/"+(route.slice(1)||"home")+"-"+width+".png"});
    }
  }
  await page.setViewport({width:390,height:844});
  await load("/");
  await page.click("nav button[aria-controls]");
  assert.equal(await page.$eval("nav button[aria-controls]", el=>el.getAttribute("aria-expanded")), "true");
  await page.keyboard.press("Escape");
  assert.equal(await page.$eval("nav button[aria-controls]", el=>el.getAttribute("aria-expanded")), "false");
  await load("/therapists");
  const language = await page.$$eval(".directory-filter", selects=>selects.findIndex(select=>[...select.options].some(option=>option.value==="Arabic")));
  const filter = (await page.$$(".directory-filter"))[language];
  await filter.select("Arabic");
  await page.waitForFunction(()=>document.querySelectorAll("[data-directory-card]").length===1);
  assert.equal(await page.$eval("[data-directory-card]", card=>card.dataset.directoryCard),"meryem-ibrahim");
  await filter.select("");
  await page.waitForFunction(()=>document.querySelectorAll("[data-directory-card]").length===4);
  const compareButtons = await page.$$('[data-directory-card] input[type="checkbox"]');
  assert.ok(compareButtons.length>=2);
  await compareButtons[0].click();
  await compareButtons[1].click();
  await page.evaluate(()=>Array.from(document.querySelectorAll("button")).find(button=>button.textContent.includes("Compare 2 selected")).click());
  await page.waitForSelector("#comparison-results");
  await load("/ohip-therapy");
  await page.waitForSelector(".clinic-form");
  await page.type('[name="name"]',"Synthetic Browser Test");
  await page.type('[name="contact"]',"qa@example.invalid");
  await page.select('[name="location"]',"Ontario");
  await page.select('[name="healthCard"]',"Unsure");
  await page.select('[name="provider"]',"No");
  await page.click('[name="consent"]');
  await page.waitForSelector('.clinic-form button[type="submit"]:not(:disabled)');
  await page.click('.clinic-form button[type="submit"]');
  await page.waitForSelector(".clinic-form [role=alert]");
  assert.equal(await page.$eval('[name="contact"]',input=>input.value),"qa@example.invalid");
  received = true;
  await page.waitForSelector('.clinic-form button[type="submit"]:not(:disabled)');
  await page.click('.clinic-form button[type="submit"]');
  await page.waitForFunction(()=>document.querySelector("#waitlist [role=status]")?.textContent.includes("Request received."));
  assert.equal(submission.contact,"qa@example.invalid");
  assert.ok(!page.url().includes("example.invalid"));
  assert.deepEqual(advertisingRequests,[]);
  assert.deepEqual(errors,[]);
  console.log("Passed browser checks for " + checkUrls.length + " sitemap pages, redirects, private access, responsive views, directory, and waitlist retry.");
} finally {
  await browser.close();
}
