/* eslint-disable @typescript-eslint/no-require-imports */

const path = require("path");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const sharp = require("sharp"); // already installed with Next.js

const dir = path.join(__dirname, "..", "public");
const jobs = [
  ["banner4.png", "banner4.webp", { width: 1600 }],
  ["banner7.png", "banner7.webp", { width: 1600 }],
  ["banner2.jpg", "banner2.webp", { width: 1600 }],
  ["banner3.jpg", "banner3.webp", { width: 1600 }],
  ["logo.png", "logo.webp", { width: 256 }],
];

(async () => {
  for (const [from, to, resize] of jobs) {
    const info = await sharp(path.join(dir, from))
      .resize({ ...resize, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(dir, to));
    console.log(`${from} -> ${to}  ${(info.size / 1024).toFixed(0)} KB`);
  }
})();