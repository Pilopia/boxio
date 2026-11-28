import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const appSource = readFileSync(resolve(process.cwd(), "src/app.ts"), "utf8");

describe("shared configuration field presentation", () => {
  it("uses explicit shared controls for local and private forms", () => {
    expect(appSource).toContain('class="form-control"');
    expect(appSource).toContain("class=\"form-field\"");
    expect(appSource).toContain("'local-player-' + i");
    expect(appSource).toContain('id=\"private-create-name\"');
    expect(appSource).toContain('id=\"private-invitation\"');
  });

  it("keeps the visual contract in one focusable CSS rule", () => {
    expect(appSource).toContain(".form-control{min-height:44px;");
    expect(appSource).toContain(".form-control:focus-visible");
    expect(appSource).not.toContain(".field-label input:focus");
  });

  it("does not use the shared field selectors in the public flow", () => {
    const publicSection = appSource.slice(appSource.indexOf('screen === \'public\''), appSource.indexOf('screen === \'setup\''));
    expect(publicSection).not.toContain("form-control");
  });
});
