// Capturas reais da Morvia (1440 e 390) a partir do build local.
// Uso: npm run screenshots   (sobe o preview, fotografa e encerra)
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const PORT = 4177;
const server = spawn(
  "npm",
  ["run", "preview", "--", "--host", "127.0.0.1", "--port", String(PORT)],
  { stdio: "ignore" },
);

async function esperarServidor() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}`);
      if (r.ok) return;
    } catch {
      /* ainda subindo */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("preview não subiu");
}

try {
  await esperarServidor();
  await mkdir("capturas", { recursive: true });
  const browser = await chromium.launch();
  const url = `http://127.0.0.1:${PORT}`;

  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `capturas/landing-${width}.png` });
    await page.goto(`${url}/#app`);
    await page.getByRole("button", { name: "Load sample ledger" }).click();
    await page.locator("[data-recibo]").last().click();
    // O toast some sozinho antes da foto.
    await page.locator(".toast").waitFor({ state: "detached" });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `capturas/caderneta-${width}.png` });
    await page.close();
  }

  await browser.close();
  console.log("capturas em capturas/");
} finally {
  server.kill();
}
