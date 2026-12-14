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

  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await desktop.goto(`http://127.0.0.1:${PORT}`);
  await desktop.evaluate(() => localStorage.clear());
  await desktop.reload();
  await desktop.waitForTimeout(900);
  await desktop.screenshot({ path: "capturas/landing-1440.png" });
  await desktop.evaluate(() =>
    window.scrollTo(0, document.querySelector("#caderneta").offsetTop - 70),
  );
  await desktop.waitForTimeout(500);
  await desktop.screenshot({ path: "capturas/caderneta-1440.png" });

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  await mobile.goto(`http://127.0.0.1:${PORT}`);
  await mobile.evaluate(() => localStorage.clear());
  await mobile.reload();
  await mobile.waitForTimeout(900);
  await mobile.screenshot({ path: "capturas/landing-390.png" });
  await mobile.evaluate(() =>
    window.scrollTo(0, document.querySelector("#caderneta").offsetTop - 70),
  );
  await mobile.waitForTimeout(500);
  await mobile.screenshot({ path: "capturas/caderneta-390.png" });

  await browser.close();
  console.log("capturas em capturas/");
} finally {
  server.kill();
}
