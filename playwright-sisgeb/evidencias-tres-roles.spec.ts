import { test, expect, type Page } from "@playwright/test";
import * as path from "path";
import * as fs from "fs";
import { datosPrueba, guardarDatosUsados, rellenarCamposConDatosPrueba } from "./datos-prueba-sisgeb";

const LOGIN_PATH = "/devbienestar/login";
const OUT_DIR = path.join(__dirname, "..", "evidencias_playwright");
const MANIFEST = path.join(OUT_DIR, "MANIFEST.json");
const CONSOLIDADO = path.join(OUT_DIR, "REPORTE_CONSOLIDADO.json");

const ROLES: { slug: string; email: string; label: string }[] = [
  { slug: "admision", email: "pruebaadmision@uleam.edu.ec", label: "ADMISION_SALUD" },
  { slug: "medico", email: "pruebageneral@uleam.edu.ec", label: "MEDICINA_GENERAL" },
  { slug: "triaje", email: "pruebatriaje@uleam.edu.ec", label: "TRIAJE" },
];

type Evidencia = {
  archivo: string;
  descripcion: string;
  rol: string;
  url: string;
  paso: string;
};

const evidencias: Evidencia[] = [];

type Diagnostics = {
  consola_error_warning: string[];
  peticiones_fallidas: string[];
};

function password(): string {
  const p = process.env.SISGEB_PASSWORD;
  if (!p) {
    throw new Error(
      "Defina SISGEB_PASSWORD. Ejemplo: SISGEB_PASSWORD=123456 npm run evidencias",
    );
  }
  return p;
}

function appendManifest(
  entry: {
    generado: string;
    rol: (typeof ROLES)[0] | { slug: string; email: string; label: string };
    evidencias: Evidencia[];
    diagnostics?: Diagnostics;
    rutas_visitadas?: string[];
  },
) {
  let arr: unknown[] = [];
  if (fs.existsSync(MANIFEST)) {
    try {
      const raw = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
      arr = Array.isArray(raw) ? raw : [raw];
    } catch {
      arr = [];
    }
  }
  arr.push(entry);
  fs.writeFileSync(MANIFEST, JSON.stringify(arr, null, 2), "utf8");
}

function escribirConsolidado() {
  if (!fs.existsSync(MANIFEST)) return;
  const blocks = JSON.parse(fs.readFileSync(MANIFEST, "utf8")) as Array<{
    generado: string;
    rol: { slug?: string; label?: string };
    evidencias: Evidencia[];
    diagnostics?: Diagnostics;
    rutas_visitadas?: string[];
  }>;
  let totalEv = 0;
  const porRol: Record<string, number> = {};
  for (const b of blocks) {
    const n = b.evidencias?.length ?? 0;
    totalEv += n;
    const key = b.rol?.label || b.rol?.slug || "?";
    porRol[key] = (porRol[key] || 0) + n;
  }
  fs.writeFileSync(
    CONSOLIDADO,
    JSON.stringify(
      {
        generado: new Date().toISOString(),
        fuente: "playwright evidencias-tres-roles.spec.ts",
        bloques_en_manifest: blocks.length,
        capturas_por_bloque: porRol,
        total_capturas_manifest: totalEv,
        manifest_completo: blocks,
      },
      null,
      2,
    ),
    "utf8",
  );
}

async function grab(
  page: Page,
  slug: string,
  step: string,
  nombreArchivo: string,
  descripcion: string,
  rolLabel: string,
) {
  const safe = nombreArchivo.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  const file = path.join(OUT_DIR, `${slug}_${step}_${safe}.png`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: file, fullPage: true });
  evidencias.push({
    archivo: path.basename(file),
    descripcion,
    rol: rolLabel,
    url: page.url(),
    paso: step,
  });
}

function attachDiagnostics(page: Page): Diagnostics {
  const d: Diagnostics = { consola_error_warning: [], peticiones_fallidas: [] };
  page.on("console", (msg) => {
    const t = msg.type();
    if (t === "error" || t === "warning") {
      const line = `[${t}] ${msg.text()}`.slice(0, 500);
      if (d.consola_error_warning.length < 80) d.consola_error_warning.push(line);
    }
  });
  page.on("requestfailed", (req) => {
    const f = req.failure()?.errorText ?? "?";
    const line = `${req.method()} ${req.url()} → ${f}`.slice(0, 500);
    if (d.peticiones_fallidas.length < 80) d.peticiones_fallidas.push(line);
  });
  return d;
}

async function login(page: Page, email: string) {
  await page.goto(LOGIN_PATH, { waitUntil: "domcontentloaded" });
  await expect(page.getByPlaceholder("Correo")).toBeVisible({ timeout: 60_000 });
  await page.getByPlaceholder("Correo").fill(email);
  await page.getByPlaceholder("Contraseña").fill(password());
  await page.getByRole("button", { name: /Iniciar sesión/i }).click();
  await expect(page).not.toHaveURL(/\/devbienestar\/login\/?$/, { timeout: 60_000 });
  await page.waitForLoadState("domcontentloaded");
  await page.waitForLoadState("networkidle", { timeout: 35_000 }).catch(() => {});
}

async function volverDashboard(page: Page) {
  await page.goto("/devbienestar/dashboard", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  await page.waitForLoadState("networkidle", { timeout: 25_000 }).catch(() => {});
}

async function intentarAbrirMenuLateral(page: Page): Promise<boolean> {
  const named = page.getByRole("button", {
    name: /abrir menú|menú principal|navegación|navigation|sidebar|open menu/i,
  });
  if (await named.first().isVisible().catch(() => false)) {
    await named.first().click({ timeout: 5000 });
    await page.waitForTimeout(450);
    return true;
  }
  const iconButtons = page
    .locator("header button, [class*='MuiToolbar'] button")
    .filter({ has: page.locator("svg") });
  const n = await iconButtons.count();
  for (let i = 0; i < Math.min(n, 5); i++) {
    const b = iconButtons.nth(i);
    if (await b.isVisible().catch(() => false)) {
      await b.click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(450);
      const drawer = page.locator(".MuiDrawer-paper, [role='navigation'], aside");
      if (await drawer.first().isVisible().catch(() => false)) return true;
    }
  }
  return false;
}

function navLocator(page: Page) {
  return page.locator(
    [
      "aside .MuiListItemButton-root",
      ".MuiDrawer-paper .MuiListItemButton-root",
      "[role='navigation'] .MuiListItemButton-root",
      "aside a[href]",
      "nav .MuiListItemButton-root",
    ].join(", "),
  );
}

async function recolectarRutasInternas(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out = new Set<string>();
    document.querySelectorAll('a[href^="/devbienestar/"]').forEach((a) => {
      const h = (a as HTMLAnchorElement).getAttribute("href") || "";
      if (!h || h.includes("/login")) return;
      try {
        const u = new URL(h, window.location.origin);
        out.add(u.pathname + u.search);
      } catch {
        /* ignore */
      }
    });
    return [...out];
  });
}

async function visitarRutasUnicas(
  page: Page,
  slug: string,
  rolLabel: string,
  rutas: string[],
  visitadas: Set<string>,
  maxVisitas: number,
) {
  let n = 0;
  for (const ruta of rutas) {
    if (n >= maxVisitas) break;
    if (!ruta || visitadas.has(ruta)) continue;
    visitadas.add(ruta);
    await page.goto(ruta, { waitUntil: "domcontentloaded", timeout: 45_000 }).catch(() => {});
    await page.waitForTimeout(700);
    await page.waitForLoadState("networkidle", { timeout: 22_000 }).catch(() => {});
    const safe = ruta.replace(/[^\w.-]+/g, "_").slice(0, 55);
    await grab(
      page,
      slug,
      `08ruta${n}`,
      safe,
      `Navegación directa GET a ruta interna: ${ruta}`,
      rolLabel,
    );
    n++;
  }
}

async function explorarInteraccionesBasicas(page: Page, slug: string, rolLabel: string) {
  const tryClick = async (re: RegExp, shotName: string, desc: string) => {
    const loc = page
      .getByRole("button", { name: re })
      .or(page.getByRole("tab", { name: re }))
      .first();
    if (await loc.isVisible({ timeout: 1500 }).catch(() => false)) {
      await loc.click({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(600);
      await grab(page, slug, "btn", shotName, desc, rolLabel);
      await page.keyboard.press("Escape").catch(() => {});
      await page.waitForTimeout(200);
    }
  };

  await tryClick(
    /filtrar|buscar|consultar|agregar|nuevo|actualizar|exportar|descargar/i,
    "accion_primaria",
    "Clic en botón de acción visible",
  );

  const tabs = page.getByRole("tab");
  const tc = await tabs.count();
  for (let t = 0; t < Math.min(tc, 8); t++) {
    const tab = tabs.nth(t);
    if (await tab.isVisible().catch(() => false)) {
      const label = (await tab.textContent())?.slice(0, 48) || `tab_${t}`;
      await tab.click({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(500);
      await grab(
        page,
        slug,
        "tab",
        `tab_${t}_${label.replace(/\W+/g, "_")}`,
        `Tab: ${label.trim()}`,
        rolLabel,
      );
    }
  }

  const search = page.getByPlaceholder(/buscar|cédula|cedula|identificación|correo|filtrar/i).first();
  if (await search.isVisible({ timeout: 2000 }).catch(() => false)) {
    await search.fill(datosPrueba.cedula);
    await page.waitForTimeout(250);
    await page
      .getByRole("button", { name: /buscar|consultar|filtrar|aplicar/i })
      .first()
      .click({ timeout: 4000 })
      .catch(() => {});
    await page.waitForTimeout(900);
    await page.waitForLoadState("networkidle", { timeout: 18_000 }).catch(() => {});
    await grab(
      page,
      slug,
      "busqueda",
      `cedula_${datosPrueba.cedula}`,
      `Búsqueda/filtro con cédula de datos de prueba: ${datosPrueba.cedula}`,
      rolLabel,
    );
    await search.clear().catch(() => {});
  }

  const nRellenos = await rellenarCamposConDatosPrueba(page);
  if (nRellenos > 0) {
    await page.waitForTimeout(400);
    await grab(
      page,
      slug,
      "datos",
      `form_relleno_${nRellenos}_campos`,
      `Formulario(s) con datos de prueba QA (${nRellenos} campos reconocidos: cédula, nombres, etc.; sin pulsar Guardar)`,
      rolLabel,
    );
    if (process.env.SISGEB_ENVIAR_FORMULARIO === "1") {
      await page
        .getByRole("button", { name: /guardar|registrar|enviar|crear|confirmar/i })
        .first()
        .click({ timeout: 5000 })
        .catch(() => {});
      await page.waitForTimeout(1200);
      await grab(
        page,
        slug,
        "datos",
        "tras_click_guardar",
        "Tras clic en Guardar/Registrar (SISGEB_ENVIAR_FORMULARIO=1) — solo usar en dev.",
        rolLabel,
      );
    }
  }
}

test.describe.serial("SISGEB — recorrido exhaustivo por rol", () => {
  test.beforeAll(() => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    fs.writeFileSync(MANIFEST, "[]", "utf8");
    if (fs.existsSync(CONSOLIDADO)) fs.unlinkSync(CONSOLIDADO);
  });

  test("00 — formulario login", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(LOGIN_PATH, { waitUntil: "domcontentloaded" });
    await expect(page.getByPlaceholder("Correo")).toBeVisible({ timeout: 60_000 });
    evidencias.length = 0;
    await grab(page, "global", "00", "login_vacio", "Login: Correo / Contraseña / Iniciar Sesión", "—");
    await page.getByPlaceholder("Correo").fill("demo@uleam.edu.ec");
    await page.getByPlaceholder("Contraseña").fill("******");
    await grab(page, "global", "01", "login_relleno_demo", "Login con datos ficticios (no enviado)", "—");
    appendManifest({
      generado: new Date().toISOString(),
      rol: { slug: "login", email: "—", label: "PANTALLA_LOGIN" },
      evidencias: evidencias.slice(),
    });
    guardarDatosUsados(OUT_DIR, "login", datosPrueba);
  });

  for (const r of ROLES) {
    test(`Rol ${r.label} — exhaustivo`, async ({ page, context }) => {
      evidencias.length = 0;
      const diagnostics = attachDiagnostics(page);
      const visitadas = new Set<string>();
      await context.clearCookies();
      await page.setViewportSize({ width: 1440, height: 900 });

      await login(page, r.email);
      guardarDatosUsados(OUT_DIR, r.slug, datosPrueba);
      visitadas.add(new URL(page.url()).pathname + new URL(page.url()).search);

      await grab(page, r.slug, "02", "dashboard_inicial", "Dashboard post-login", r.label);

      await page.mouse.wheel(0, 900);
      await grab(page, r.slug, "03", "dashboard_scroll", "Scroll dashboard (zona inferior)", r.label);
      await page.mouse.wheel(0, -900).catch(() => {});

      /* Rutas enlazadas desde el DOM actual */
      let rutasDom = await recolectarRutasInternas(page);
      await visitarRutasUnicas(page, r.slug, r.label, rutasDom, visitadas, 12);

      await volverDashboard(page);
      const menuAbierto = await intentarAbrirMenuLateral(page);
      if (menuAbierto) {
        await grab(page, r.slug, "04", "menu_lateral", "Menú lateral abierto", r.label);
        rutasDom = await recolectarRutasInternas(page);
        await visitarRutasUnicas(page, r.slug, r.label, rutasDom, visitadas, 10);
      }

      const maxNav = 14;
      for (let i = 0; i < maxNav; i++) {
        await volverDashboard(page);
        if (menuAbierto) await intentarAbrirMenuLateral(page).catch(() => {});
        await page.waitForTimeout(350);
        const fresh = navLocator(page);
        const c2 = await fresh.count();
        if (i >= c2) break;
        const el = fresh.nth(i);
        if (!(await el.isVisible().catch(() => false))) continue;
        const txt = ((await el.innerText()) || `item_${i}`).split("\n")[0].trim().slice(0, 70);
        if (!txt || /cerrar sesión/i.test(txt)) continue;
        await el.scrollIntoViewIfNeeded().catch(() => {});
        await el.click({ timeout: 12_000 }).catch(() => {});
        await page.waitForTimeout(900);
        await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
        visitadas.add(new URL(page.url()).pathname + new URL(page.url()).search);
        const safe = txt.replace(/\W+/g, "_").slice(0, 45) || `nav_${i}`;
        await grab(page, r.slug, `05nav${i}`, safe, `Menú lateral: «${txt}»`, r.label);
        const extra = await recolectarRutasInternas(page);
        await visitarRutasUnicas(page, r.slug, r.label, extra, visitadas, 5);
      }

      await volverDashboard(page);
      await explorarInteraccionesBasicas(page, r.slug, r.label);

      const enlacesMain = page.locator('main a[href*="/devbienestar/"]');
      const ne = await enlacesMain.count();
      for (let k = 0; k < Math.min(ne, 12); k++) {
        const a = enlacesMain.nth(k);
        if (!(await a.isVisible().catch(() => false))) continue;
        const href = (await a.getAttribute("href")) || "";
        await a.scrollIntoViewIfNeeded().catch(() => {});
        await a.click({ timeout: 10_000 }).catch(() => {});
        await page.waitForTimeout(800);
        await page.waitForLoadState("networkidle", { timeout: 22_000 }).catch(() => {});
        visitadas.add(new URL(page.url()).pathname + new URL(page.url()).search);
        await grab(
          page,
          r.slug,
          `07link${k}`,
          href.replace(/[^\w.-]+/g, "_").slice(0, 50),
          `Enlace principal: ${href.slice(0, 100)}`,
          r.label,
        );
        await volverDashboard(page);
      }

      if (await page.getByText(/cerrar sesión/i).first().isVisible({ timeout: 1500 }).catch(() => false)) {
        await grab(page, r.slug, "06a", "opcion_cerrar_sesion", "Texto «Cerrar Sesión» visible", r.label);
      }
      const ep = page.getByText(/editar perfil/i).first();
      if (await ep.isVisible({ timeout: 1500 }).catch(() => false)) {
        await ep.click({ timeout: 5000 }).catch(() => {});
        await page.waitForTimeout(500);
        await grab(page, r.slug, "06b", "editar_perfil", "Tras «Editar Perfil»", r.label);
        await page.keyboard.press("Escape").catch(() => {});
      }

      await grab(page, r.slug, "99", "estado_final", "Fin de recorrido automatizado del rol", r.label);

      appendManifest({
        generado: new Date().toISOString(),
        rol: r,
        evidencias: evidencias.slice(),
        diagnostics,
        rutas_visitadas: [...visitadas],
      });
    });
  }

  test("ZZ — consolidar REPORTE_CONSOLIDADO.json", async () => {
    escribirConsolidado();
  });
});
