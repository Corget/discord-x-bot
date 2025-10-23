import { Client, GatewayIntentBits } from "discord.js";
import puppeteer from "puppeteer";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
});

const CHANNEL_ID = process.env.CHANNEL_ID;

async function postToX(message) {
const browser = await puppeteer.launch({
  headless: true, // keep true for the deployed bot (headless on Render)
  args: [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-blink-features=AutomationControlled",
    "--disable-infobars",
    "--disable-dev-shm-usage",
  ],
});
const page = await browser.newPage();
await page.setUserAgent(
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36"
);
await page.evaluateOnNewDocument(() => {
  Object.defineProperty(navigator, "webdriver", { get: () => false });
});


  if (!fs.existsSync("cookies.json")) {
    console.log("⚠️ No cookies found. Run 'node login.js' locally first.");
    await browser.close();
    return;
  }

  const cookies = JSON.parse(fs.readFileSync("cookies.json"));
  await page.setCookie(...cookies);

  try {
    await page.goto("https://x.com/compose/tweet", { waitUntil: "networkidle2" });
    await page.waitForSelector('[data-testid="tweetTextarea_0"]', { timeout: 10000 });
    await page.type('[data-testid="tweetTextarea_0"]', message);
    await page.click('[data-testid="tweetButtonInline"]');
    console.log("✅ Posted to X:", message);
  } catch (err) {
    console.error("❌ Error posting:", err);
  } finally {
    await browser.close();
  }
}

client.on("messageCreate", async (msg) => {
  if (msg.author.bot || msg.channel.id !== CHANNEL_ID) return;
  if (msg.content.length > 280) {
    msg.reply("🚫 Message too long for X (max 280 chars).");
    return;
  }

  await msg.react("🕊️");
  await postToX(msg.content);
});

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.login(process.env.DISCORD_TOKEN);
