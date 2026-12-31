// Draws the app icon and saves it in every size a phone needs.
// Run again with: node scripts/make-icons.mjs
// The design: tactile paving dots around an eye.
import fs from "node:fs";
import sharp from "sharp"; // installed together with Next.js

const INK = "#14212b";
const YELLOW = "#ffc629";

function icon({ corner }) {
  const dots = [];
  for (const y of [-1, 0, 1]) {
    for (const x of [-1, 0, 1]) {
      if (x === 0 && y === 0) continue;
      dots.push(`<circle cx="${256 + x * 124}" cy="${256 + y * 124}" r="27" fill="${INK}"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${corner}" fill="${YELLOW}"/>
  ${dots.join("\n  ")}
  <circle cx="256" cy="256" r="76" fill="${INK}"/>
  <circle cx="256" cy="256" r="50" fill="${YELLOW}"/>
  <circle cx="256" cy="256" r="26" fill="${INK}"/>
</svg>
`;
}

const rounded = icon({ corner: 96 });
const square = icon({ corner: 0 }); // phones cut their own shape from this one

fs.mkdirSync("public/icons", { recursive: true });
fs.writeFileSync("app/icon.svg", rounded);
const save = (svg, size, file) => sharp(Buffer.from(svg)).resize(size, size).png().toFile(file);
await Promise.all([
  save(rounded, 192, "public/icons/icon-192.png"),
  save(rounded, 512, "public/icons/icon-512.png"),
  save(square, 512, "public/icons/icon-maskable-512.png"),
  save(square, 180, "public/icons/apple-touch-icon.png"),
]);
console.log("Icons saved.");
