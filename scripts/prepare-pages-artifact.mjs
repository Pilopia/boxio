import { copyFile, mkdir, access, writeFile } from "node:fs/promises";

const output = "dist/web";
await access(`${output}/index.html`);
await mkdir(output, { recursive: true });
await copyFile(`${output}/index.html`, `${output}/404.html`);
await writeFile(`${output}/.nojekyll`, "", "utf8");
console.log(`Prepared GitHub Pages artifact in ${output}`);
