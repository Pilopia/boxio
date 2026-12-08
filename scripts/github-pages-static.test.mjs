import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const artifact = "dist/web";

describe("GitHub Pages static artifact", () => {
  it("contains the prepared publication files and the /boxio/ base", async () => {
    for (const file of ["index.html", "404.html", ".nojekyll", "ngsw.json", "manifest.webmanifest"]) {
      await assert.doesNotReject(readFile(`${artifact}/${file}`), file);
    }
    const index = await readFile(`${artifact}/index.html`, "utf8");
    assert.match(index, /<base href="\/boxio\/">/);
    assert.match(index, /<script src="main-[^"]+\.js" type="module"><\/script>/);
  });

  it("keeps PWA resource references relative to the publication prefix", async () => {
    const manifest = JSON.parse(await readFile(`${artifact}/manifest.webmanifest`, "utf8"));
    assert.equal(manifest.start_url, ".");
    assert.equal(manifest.scope, ".");
    assert.ok(manifest.icons.every(icon => !/^https?:\/\//.test(icon.src)));
    const ngsw = JSON.parse(await readFile(`${artifact}/ngsw.json`, "utf8"));
    assert.equal(ngsw.index, "/boxio/index.html");
    assert.ok(ngsw.assetGroups.length > 0);
  });
});

describe("container publication guard", () => {
  it("only authorizes the canonical repository", async () => {
    const workflow = await readFile(".github/workflows/container-release.yml", "utf8");
    assert.match(workflow, /github\.repository == 'silverberdi\/boxio'/g);
    assert.doesNotMatch(workflow, /github\.repository == 'pilopia\/boxio'/);
    assert.match(workflow, /if: github\.event_name == 'push' && github\.repository == 'silverberdi\/boxio'/);
    assert.match(workflow, /if: github\.event_name == 'push' && github\.ref == 'refs\/heads\/main' && github\.repository == 'silverberdi\/boxio'/);
  });
});
