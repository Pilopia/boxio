import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

const app = await readFile("packages/web/src/app.ts", "utf8");
const logo = await readFile("assets/branding/pilopia-logo-dark.svg");
const canonicalLogo = await readFile("scripts/fixtures/pilopia-logo-dark.canonical.svg");

test("footer corporativo conserva contrato de contenido y navegación pasiva", () => {
  for (const href of ["https://pilopia.com/", "https://pilopia.com/apoyanos/", "https://pilopia.com/privacidad/", "https://pilopia.com/terminos/", "https://www.silverman.pro/"]) assert.ok(app.includes(`href=\"${href}\"`), href);
  assert.match(app, /Juegos hechos con cariño\./);
  assert.match(app, /Pilopia\. Todos los derechos reservados\./);
  assert.match(app, /Desarrollado por <a[^>]*>Silverio Bernal<\/a>/);
  assert.match(app, /new Date\(\)\.getFullYear\(\)/);
  assert.doesNotMatch(app, /donar|donación|pago|suscri/i);
  assert.doesNotMatch(app, /prefetch|window\.open/);
});

test("logo local coincide byte a byte con el payload canónico", () => {
  assert.ok(logo.length > 0);
  assert.deepEqual(logo, canonicalLogo);
  assert.equal(createHash("sha256").update(logo).digest("hex"), "3b9a689be9a8c4e9f35b14c7602ea4e328153c6dae1aa1ddc277342f455ed742");
});

test("footer no cambia identificadores históricos ni contratos del juego", () => {
  assert.match(app, /boxio\.soundEnabled/);
  assert.match(app, /boxio\.reducedMotion/);
  assert.match(app, /selectEdge|createLocalSession/);
  assert.match(app, /assets\/audio\/boxio-sounds/);
});
