import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const toast = (page: Page) => page.locator(".toast").last();
const CODIGO = /MV-[0-9A-F]{4}-[0-9A-F]{4}/;

async function abrirExemplo(page: Page) {
  await page.goto("/#app");
  await page.getByRole("button", { name: "Load sample ledger" }).click();
  await expect(page.locator(".competencia")).toHaveCount(12);
}

async function criarImovel(page: Page) {
  await page.getByLabel("Property name").fill("Studio Centro");
  await page.getByLabel("Address").fill("Rua XV de Novembro, 800");
  await page.getByLabel("City / state").fill("Curitiba/PR");
  await page.getByRole("button", { name: "Add property" }).click();
}

async function semOverflow(page: Page) {
  const sobra = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(sobra).toBeLessThanOrEqual(0);
}

test("landing: sem planos nem demo, 3 idiomas e comparativo", async ({
  page,
}) => {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Rent day, fully accounted for.",
  );
  await expect(page.locator("body")).not.toContainText(/\bplans\b|\bdemo\b/i);
  const mini = page.locator(".mini");
  await expect(mini).toContainText("Partial");
  await page.getByRole("button", { name: "Oct" }).click();
  await expect(mini).toContainText("Paid");
  await expect(mini).toContainText(CODIGO);
  await page.getByRole("button", { name: "Dec" }).click();
  await expect(mini).toContainText("Open");
  await page.getByRole("button", { name: "PT", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Aluguel do mês",
  );
  await expect(page.locator("body")).not.toContainText(
    /\bplanos\b|fictíci|\bdemo\b/i,
  );
  await page.getByRole("button", { name: "ES", exact: true }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await page.getByRole("link", { name: "Abrir libreta" }).first().click();
  await expect(page.getByText("La libreta está vacía")).toBeVisible();
});

test("imóvel e contrato por modal, pagamento parcial e integral", async ({
  page,
}) => {
  await page.getByRole("link", { name: "Open ledger" }).first().click();
  await page.getByRole("button", { name: "Add first property" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await criarImovel(page);
  await expect(toast(page)).toContainText("Studio Centro");
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");

  await page.getByRole("button", { name: "New contract" }).click();
  await page.getByLabel("Tenant").fill("Lia Prado");
  const documento = page.getByLabel("CPF / CNPJ (optional)");
  await documento.pressSequentially("12345678909");
  await expect(documento).toHaveValue("123.456.789-09");
  const telefone = page.getByLabel("Phone (optional)");
  await telefone.pressSequentially("41987654321");
  await expect(telefone).toHaveValue("(41) 98765-4321");
  await page.getByLabel("Monthly rent (R$)").fill("1,400.00");
  await page.getByRole("button", { name: "Generate periods" }).click();
  await expect(toast(page)).toContainText("12 billing periods");

  const primeira = page.locator(".competencia").first();
  await primeira.getByRole("button", { name: "Record payment" }).click();
  await page.locator('[data-modo="half"]').click();
  await page.getByRole("button", { name: "Confirm payment" }).click();
  await expect(page.getByText("Required field.")).toBeVisible();
  await page.getByLabel("Landlord name").fill("Sam Rocha");
  await page.getByRole("button", { name: "Confirm payment" }).click();
  await expect(toast(page)).toContainText("Partial payment");
  await expect(primeira.locator(".selo")).toHaveText("Partial");
  await expect(page.locator(".carimbo")).toHaveCount(0);

  await primeira.getByRole("button", { name: "Record payment" }).click();
  await page.getByRole("button", { name: "Confirm payment" }).click();
  await expect(toast(page)).toContainText("paid in full");
  await expect(primeira.locator(".selo")).toHaveText("Paid");
  await expect(page.locator(".carimbo")).toHaveText("PAID");
  const folha = page.locator(".recibo-folha");
  await expect(folha).toContainText(CODIGO);
  await expect(folha).toContainText("seven hundred reais");

  await page.getByRole("button", { name: "Paid", exact: true }).click();
  await expect(page.locator(".competencia")).toHaveCount(1);
  await page.getByRole("tab", { name: "Receipts & Backup" }).click();
  await expect(page.locator(".historico")).toHaveCount(2);
  await page.getByLabel("Search receipts").fill("001");
  await expect(page.locator(".historico")).toHaveCount(1);
});

test("contrato sem imóvel oferece cadastro e mantém o digitado", async ({
  page,
}) => {
  await page.goto("/#app");
  await page.getByRole("tab", { name: "Properties & Contracts" }).click();
  await page.getByRole("button", { name: "New contract" }).click();
  await page.getByLabel("Tenant").fill("Lia Prado");
  const modal = page.getByRole("dialog");
  await modal.getByRole("button", { name: "New property" }).click();
  await criarImovel(page);
  await expect(page.getByLabel("Tenant")).toHaveValue("Lia Prado");
  await expect(
    page.getByRole("button", { name: "Property: Studio Centro" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

test("reajuste muda as competências futuras", async ({ page }) => {
  await abrirExemplo(page);
  await page.getByRole("tab", { name: "Properties & Contracts" }).click();
  await page.getByRole("button", { name: "Adjust rent" }).click();
  await page.getByLabel("New monthly rent (R$)").fill("1950");
  await page.getByRole("button", { name: "Record adjustment" }).click();
  await expect(toast(page)).toContainText("Rent adjusted");
  await page.getByRole("tab", { name: "Ledger" }).click();
  await expect(page.locator(".competencias")).toContainText("1,950.00");
});

test("exporta, apaga e importa com prévia", async ({ page }) => {
  await abrirExemplo(page);
  await page.getByRole("tab", { name: "Receipts & Backup" }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Export JSON" }).click(),
  ]);
  await expect(toast(page)).toContainText("Backup exported");
  const hash = (await toast(page).innerText()).match(
    /[0-9A-F]{4}-[0-9A-F]{4}/,
  )![0];
  const conteudo = await readFile(await download.path());

  await page.getByRole("button", { name: "Erase ledger" }).click();
  await page.getByRole("button", { name: "Erase everything" }).click();
  await expect(page.locator(".historico")).toHaveCount(0);

  const enviar = (buffer: Buffer) =>
    page
      .locator("[data-arquivo]")
      .setInputFiles({ name: "b.json", mimeType: "application/json", buffer });
  await enviar(Buffer.from("{}"));
  await expect(toast(page)).toContainText("Invalid file");
  await enviar(conteudo);
  await expect(page.getByRole("dialog")).toContainText(hash);
  await expect(page.locator(".historico")).toHaveCount(0);
  await page.getByRole("button", { name: "Confirm & import" }).click();
  await expect(toast(page)).toContainText("Backup imported");
  await expect(page.locator(".historico")).toHaveCount(3);
});

test("sem overflow horizontal em 1440 e 390, nos 3 idiomas", async ({
  page,
}) => {
  await abrirExemplo(page);
  await page.locator("[data-recibo]").first().click();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const idioma of ["EN", "PT", "ES"]) {
      await page.goto("/#app");
      await page.getByRole("button", { name: idioma, exact: true }).click();
      for (const aba of await page.getByRole("tab").all()) {
        await aba.click();
        await semOverflow(page);
      }
      await page.goto("/");
      await semOverflow(page);
    }
  }
});
