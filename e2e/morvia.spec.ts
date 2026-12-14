import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("landing apresenta a porta e leva à caderneta", async ({ page }) => {
  await expect(
    page.getByRole("heading", { name: /sem planilha/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Abrir a caderneta" }).first().click();
  await expect(
    page.getByRole("heading", { name: "A caderneta" }),
  ).toBeVisible();
  await expect(page.locator(".competencia").first()).toBeVisible();
});

test("demo mostra parcial com saldo e recibo", async ({ page }) => {
  await expect(page.locator(".selo-parcial")).toHaveCount(1);
  await expect(page.locator(".recibo-folha")).toContainText(
    "Recibo de aluguel",
  );
  await expect(page.locator(".recibo-folha")).toContainText(
    "novecentos e vinte e cinco reais",
  );
});

test("receber metade e depois o restante quita a competência", async ({
  page,
}) => {
  const parcial = page.locator(".competencia", {
    has: page.locator(".selo-parcial"),
  });
  await parcial.getByRole("button", { name: "Receber" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.locator('[data-modo="metade"]').click();
  await page.getByRole("button", { name: "Registrar recebimento" }).click();
  await expect(page.locator(".toast").last()).toContainText("parcial");
  await expect(parcial.locator(".selo-parcial")).toBeVisible();

  await parcial.getByRole("button", { name: "Receber" }).click();
  await page.locator('[data-modo="integral"]').click();
  await page.getByRole("button", { name: "Registrar recebimento" }).click();
  await expect(page.locator(".toast").last()).toContainText("quitada");
  await expect(page.locator(".selo-parcial")).toHaveCount(0);
  await expect(page.locator(".recibo-folha")).toContainText(
    "Recibo de aluguel",
  );
});

test("cadastrar imóvel e contrato gera competências", async ({ page }) => {
  await page.getByRole("button", { name: "+ Imóvel" }).click();
  await page.getByLabel("Nome do imóvel").fill("Studio Centro");
  await page.getByLabel("Endereço").fill("Rua XV de Novembro, 800");
  await page.getByLabel("Cidade/UF").fill("Curitiba/PR");
  await page.getByRole("button", { name: "Cadastrar imóvel" }).click();
  await expect(page.locator(".toast").last()).toContainText("Studio Centro");

  await page.getByRole("button", { name: "+ Contrato" }).click();
  await page.getByLabel("Inquilino").fill("Lia Prado (fictícia)");
  await page.getByLabel("Aluguel mensal (R$)").fill("1.400,00");
  await page.getByRole("button", { name: "Gerar competências" }).click();
  await expect(page.locator(".toast").last()).toContainText("12 competências");
  await expect(page.locator(".competencia")).toHaveCount(12);
});

test("reajuste muda o valor das competências futuras", async ({ page }) => {
  await page.getByRole("button", { name: "Reajustar" }).click();
  await page.getByLabel("Novo valor mensal (R$)").fill("1.950,00");
  await page.getByRole("button", { name: "Registrar reajuste" }).click();
  await expect(page.locator(".toast").last()).toContainText(
    "Reajuste registrado",
  );
  await expect(page.locator(".competencias")).toContainText("1.950");
});

test("sem overflow horizontal no celular", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
