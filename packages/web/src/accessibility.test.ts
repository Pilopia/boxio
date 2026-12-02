import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const component = readFileSync(new URL('./app.ts', import.meta.url), 'utf8');

describe('accessible home-screen contract', () => {
  it('lets visible mode labels and descriptions form the buttons’ accessible names', () => {
    expect(component).toMatch(/class="mode-card"[^>]*\(click\)="chooseMode\(mode\.id\)"/);
    expect(component).toMatch(/<strong>\{\{ mode\.label \}\}<\/strong>/);
    expect(component).toMatch(/<small>\{\{ mode\.description \}\}<\/small>/);
    expect(component).not.toMatch(/class="mode-card"[^>]*aria-label=/);
  });

  it('declares intrinsic dimensions for the static home-screen imagery', () => {
    expect(component).toMatch(/boxio-wordmark\.svg" alt="Boxio" width="820" height="260"/);
    expect(component).toMatch(/boxio-app-icon\.svg" alt="" width="512" height="512"/);
  });
});
