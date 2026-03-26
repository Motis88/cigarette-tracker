import sharp from 'sharp';
import { mkdirSync, existsSync } from 'fs';
import { join } from 'path';

// For adaptive icons, foreground canvas must be 1.5x the launcher size
// (icon fills the 66.67% safe zone in the center)
const sizes = [
  { dir: 'mipmap-mdpi',     size: 48  },
  { dir: 'mipmap-hdpi',     size: 72  },
  { dir: 'mipmap-xhdpi',    size: 96  },
  { dir: 'mipmap-xxhdpi',   size: 144 },
  { dir: 'mipmap-xxxhdpi',  size: 192 },
];

const androidResPath = './android/app/src/main/res';

for (const { dir, size } of sizes) {
  const outDir = join(androidResPath, dir);
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

  // Regular launcher icon
  await sharp('icon.svg').resize(size, size).png().toFile(join(outDir, 'ic_launcher.png'));
  await sharp('icon.svg').resize(size, size).png().toFile(join(outDir, 'ic_launcher_round.png'));

  // Adaptive icon foreground: icon centered in a 1.5x white canvas (safe zone = 66%)
  const fgSize = Math.round(size * 1.5);
  const padding = Math.round((fgSize - size) / 2);
  const iconPng = await sharp('icon.svg').resize(size, size).png().toBuffer();
  await sharp({
    create: { width: fgSize, height: fgSize, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } }
  })
    .composite([{ input: iconPng, top: padding, left: padding }])
    .png()
    .toFile(join(outDir, 'ic_launcher_foreground.png'));

  console.log(`✓ ${dir}: launcher ${size}x${size}, foreground ${fgSize}x${fgSize}`);
}

console.log('\nDone! Icons generated.');
