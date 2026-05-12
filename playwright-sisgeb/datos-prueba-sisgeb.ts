/**
 * Datos ficticios para entorno DEV (SISGEB / devbienestar).
 * Sobrescribir con variables de entorno si hace falta otro paciente de prueba.
 */
import type { Page } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

export const datosPrueba = {
  cedula: process.env.SISGEB_CEDULA_PRUEBA ?? "1311718190",
  nombres: process.env.SISGEB_NOMBRES_PRUEBA ?? "JUAN CARLOS",
  apellidos: process.env.SISGEB_APELLIDOS_PRUEBA ?? "PRUEBA PLAYWRIGHT",
  correo: process.env.SISGEB_CORREO_PACIENTE ?? "paciente.qa.playwright@uleam.edu.ec",
  telefono: process.env.SISGEB_TELEFONO ?? "0992345678",
  edad: process.env.SISGEB_EDAD ?? "24",
  direccion:
    process.env.SISGEB_DIRECCION ??
    "Ciudadela Universitaria — registro solo para pruebas automatizadas QA (dev)",
  motivoConsulta: "Control / prueba automatizada Playwright (no clínico real)",
  observacion: "Texto generado por script de evaluación ISO 25040 — entorno dev.",
};

export type DatosPrueba = typeof datosPrueba;

export function guardarDatosUsados(outDir: string, rol: string, datos: DatosPrueba): void {
  const p = path.join(outDir, `DATOS_PRUEBA_${rol}.json`);
  fs.writeFileSync(
    p,
    JSON.stringify({ rol, datos, nota: "Solo para entorno de desarrollo / pruebas QA" }, null, 2),
    "utf8",
  );
}

/**
 * Rellena inputs visibles según placeholder, aria-label o name (Material UI).
 * No hace clic en Guardar/Enviar por defecto (evita efectos colaterales).
 */
export async function rellenarCamposConDatosPrueba(page: Page): Promise<number> {
  const d = datosPrueba;
  let rellenos = 0;

  const candidatos: { re: RegExp; valor: string }[] = [
    { re: /c[eé]dula|identificaci[oó]n|identificacion|documento|n[uú]mero.*c[eé]dula/i, valor: d.cedula },
    { re: /apellidos?/i, valor: d.apellidos },
    { re: /nombres?/i, valor: d.nombres },
    { re: /correo|e-?mail|email/i, valor: d.correo },
    { re: /tel[eé]fono|celular|m[oó]vil|whatsapp/i, valor: d.telefono },
    { re: /edad/i, valor: d.edad },
    { re: /direcci[oó]n|domicilio|barrio/i, valor: d.direccion },
    { re: /motivo|s[ií]ntomas|enfermedad actual|consulta/i, valor: d.motivoConsulta },
    { re: /observaci[oó]n|nota|comentario|detalle/i, valor: d.observacion },
  ];

  for (const { re, valor } of candidatos) {
    const byPh = page.getByPlaceholder(re).first();
    if (await byPh.isVisible({ timeout: 600 }).catch(() => false)) {
      await byPh.fill(valor, { timeout: 5000 }).catch(() => {});
      rellenos++;
      continue;
    }
    const byLabel = page.getByRole("textbox", { name: re }).first();
    if (await byLabel.isVisible({ timeout: 400 }).catch(() => false)) {
      await byLabel.fill(valor, { timeout: 5000 }).catch(() => {});
      rellenos++;
    }
  }

  const inputs = page.locator(
    'input:visible:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="submit"]):not([type="button"]), textarea:visible',
  );
  const n = await inputs.count();
  for (let i = 0; i < Math.min(n, 40); i++) {
    const inp = inputs.nth(i);
    if (!(await inp.isVisible().catch(() => false))) continue;
    const ph = ((await inp.getAttribute("placeholder")) || "").toLowerCase();
    const nm = ((await inp.getAttribute("name")) || "").toLowerCase();
    const ar = ((await inp.getAttribute("aria-label")) || "").toLowerCase();
    const id = ((await inp.getAttribute("id")) || "").toLowerCase();
    const blob = `${ph} ${nm} ${ar} ${id}`;
    let valor: string | null = null;
    if (/c[eé]dula|identificaci|documento/.test(blob) && !/correo/.test(blob)) valor = d.cedula;
    else if (/apellido/.test(blob)) valor = d.apellidos;
    else if (/nombre/.test(blob) && !/apellido/.test(blob)) valor = d.nombres;
    else if (/correo|email|e-mail/.test(blob)) valor = d.correo;
    else if (/tel|celular|m[oó]vil|fono/.test(blob)) valor = d.telefono;
    else if (/\bedad\b/.test(blob)) valor = d.edad;
    else if (/direcci|domicilio/.test(blob)) valor = d.direccion;
    if (!valor) continue;
    const current = await inp.inputValue().catch(() => "");
    if (current && current.length > 2) continue;
    await inp.fill(valor, { timeout: 3000 }).catch(() => {});
    rellenos++;
  }

  return rellenos;
}
