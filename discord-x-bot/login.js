// login.js
import puppeteer from "puppeteer";
import fs from "fs";

(async () => {
  // launch with human-like flags + visible browser
  const browser = await puppeteer.launch({
    headless: false,
    slowMo: 50, // slows actions a bit — looks more human
    args: [
      "--start-maximized",
      "--disable-blink-features=AutomationControlled",
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-infobars",
      "--window-position=0,0",
      "--ignore-certificate-errors",
    ],
    defaultViewport: null,
  });

  const page = await browser.newPage();

  // set a normal Chrome user agent
  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36"
  );

  // remove webdriver property from navigator (good measure)
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => false });
  });

  // go to login
  await page.goto("https://x.com/login", { waitUntil: "networkidle2" });

  console.log("👉 Browser opened. Log into X manually in the window.");
  console.log("Type slowly and don't paste the password — then press ENTER here in the terminal.");

  // wait for you to press ENTER in terminal after manual login
  process.stdin.once("data", async () => {
    try {
      // wait a few seconds to ensure session fully established
      await page.waitForTimeout(3000);

      const cookies = await page.cookies();
      fs.writeFileSync("cookies.json", JSON.stringify(cookies, null, 2));
      console.log("✅ cookies.json saved in this folder.");
    } catch (err) {
      console.error("❌ Error saving cookies:", err);
    } finally {
      await browser.close();
      process.exit();
    }
  });
})();
