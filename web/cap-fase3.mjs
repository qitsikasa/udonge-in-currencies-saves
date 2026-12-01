import { chromium } from 'playwright';
const base = '/home/moge-kov/Proyectos/basedatos/ProyectoFinal2/docs/capturas';
const url = 'https://udonge-in-currencies-saves.pages.dev';
const browser = await chromium.launch({ executablePath: '/opt/brave-origin-bin/brave', headless: true, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => localStorage.setItem('udonge.cofreActivo', '1'));
const page = await ctx.newPage();

const tablas = [
  ['usuarios','Usuarios'], ['grupos_ahorro','Grupos'], ['miembros_grupo','Miembros'],
  ['cuentas_ahorro','Cuentas'], ['categorias_financieras','Categorías'],
  ['eventos_y_metas','Eventos/Metas'], ['movimientos_dinero','Movimientos'],
  ['recordatorios_y_notas','Recordatorios'],
];
let i = 1;
for (const [clave, titulo] of tablas) {
  await page.goto(`${url}/admin/${clave}`);
  await page.getByRole('heading', { name: titulo }).waitFor({ timeout: 20000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${base}/${String(i).padStart(2,'0')}-registro-${clave}.png` });
  console.log('registro', clave);
  i++;
}

// Transacción: COMMIT y ROLLBACK con banners visibles
await page.goto(`${url}/movimientos`);
await page.getByText('Saldo disponible').waitFor({ timeout: 20000 });
await page.waitForTimeout(900);
const monto = page.locator('input[type=number]');
await monto.fill('10');
await page.getByRole('button', { name: /Añadir ahorro/ }).click();
await page.getByText('Aporte registrado').waitFor({ timeout: 20000 });
await page.screenshot({ path: `${base}/09-transaccion-commit.png` });
console.log('commit');
await monto.fill('99999');
await page.getByRole('button', { name: /Retirar dinero/ }).click();
await page.getByText('Saldo insuficiente').waitFor({ timeout: 20000 });
await page.screenshot({ path: `${base}/10-transaccion-rollback.png` });
console.log('rollback');
await monto.fill('10');
await page.getByRole('button', { name: /Retirar dinero/ }).click();
await page.getByText('Retiro registrado').waitFor({ timeout: 20000 });

// Reportes
await page.goto(`${url}/reportes`);
await page.getByText('Total combinado').waitFor({ timeout: 20000 });
await page.waitForTimeout(700);
await page.screenshot({ path: `${base}/11-reporte-1-saldos.png` });
for (const [label, archivo, esperado] of [
  ['Progreso de eventos','12-reporte-2-eventos','Avance promedio'],
  ['Actividad por categoría','13-reporte-3-categorias','Balance neto'],
]) {
  await page.getByRole('button', { name: label }).click();
  await page.getByText(esperado).waitFor({ timeout: 20000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${base}/${archivo}.png` });
  console.log('reporte', label);
}
await browser.close();
