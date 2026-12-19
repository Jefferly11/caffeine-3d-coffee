import * as THREE from 'three';
import type { CupDrinkId, LatteArtId } from '../data/coffeeData';

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

/**
 * Generates a high-resolution coffee surface canvas texture matching each drink style.
 */
export function createCoffeeSurfaceTexture(
  drinkId: CupDrinkId,
  latteArt: LatteArtId = 'tulip'
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  const cx = size / 2;
  const cy = size / 2;
  const rand = createSeededRandom(drinkId === 'cappuccino' ? 42 : drinkId === 'espresso' ? 99 : 17);

  if (drinkId === 'cappuccino') {
    // Rich warm crema base
    const baseGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, size * 0.52);
    baseGrad.addColorStop(0, '#9B6536');
    baseGrad.addColorStop(0.68, '#7A4A23');
    baseGrad.addColorStop(0.92, '#4E2A11');
    baseGrad.addColorStop(1, '#311909');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle micro-swirl shading
    for (let i = 0; i < 65; i += 1) {
      const r = 40 + rand() * 195;
      const a = rand() * Math.PI * 2;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(214, 166, 114, 0.08)' : 'rgba(54, 28, 12, 0.08)';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5, 10 + rand() * 24, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(cx, cy + 10);

    const drawHeart = (scaleX: number, scaleY: number, offsetY: number, color: string) => {
      ctx.save();
      ctx.translate(0, offsetY);
      ctx.scale(scaleX, scaleY);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 72);
      ctx.bezierCurveTo(-18, 46, -110, -10, -108, -64);
      ctx.bezierCurveTo(-106, -112, -46, -124, 0, -68);
      ctx.bezierCurveTo(46, -124, 106, -112, 108, -64);
      ctx.bezierCurveTo(110, -10, 18, 46, 0, 72);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    if (latteArt === 'heart') {
      // Classic single velvet heart with subtle crema rim
      drawHeart(1.48, 1.4, 22, 'rgba(244, 232, 212, 0.94)');
      drawHeart(1.32, 1.24, 16, '#FFF9F0');
    } else if (latteArt === 'rosetta') {
      // Layered botanical rosetta leaves rising toward a crown heart
      for (let i = 0; i < 6; i += 1) {
        const y = 78 - i * 28;
        const spread = 120 - i * 15;
        const thick = 20 - i * 1.4;
        ctx.fillStyle = i % 2 === 0 ? '#FFF8EE' : '#F3E3CA';
        // Left leaf
        ctx.beginPath();
        ctx.moveTo(0, y + 6);
        ctx.bezierCurveTo(-spread * 0.45, y + thick * 1.2, -spread, y - thick * 0.2, -spread * 0.88, y - thick * 1.15);
        ctx.bezierCurveTo(-spread * 0.45, y - thick * 1.45, -14, y - thick * 0.4, 0, y - 4);
        ctx.closePath();
        ctx.fill();
        // Right leaf
        ctx.beginPath();
        ctx.moveTo(0, y + 6);
        ctx.bezierCurveTo(spread * 0.45, y + thick * 1.2, spread, y - thick * 0.2, spread * 0.88, y - thick * 1.15);
        ctx.bezierCurveTo(spread * 0.45, y - thick * 1.45, 14, y - thick * 0.4, 0, y - 4);
        ctx.closePath();
        ctx.fill();
      }
      drawHeart(0.56, 0.52, -96, '#FFF9F0');
      ctx.strokeStyle = '#FFF9F0';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -118);
      ctx.lineTo(0, 108);
      ctx.stroke();
    } else {
      // Default multi-layer tulip
      drawHeart(1.42, 1.32, 34, 'rgba(244, 232, 212, 0.92)');
      drawHeart(1.12, 1.06, -4, 'rgba(139, 86, 42, 0.88)');
      drawHeart(0.95, 0.88, -8, '#FAF1E2');
      drawHeart(0.65, 0.62, -40, 'rgba(134, 80, 38, 0.9)');
      drawHeart(0.52, 0.48, -46, '#FFF9F0');

      ctx.strokeStyle = '#FFF9F0';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -116);
      ctx.lineTo(0, 92);
      ctx.stroke();
    }

    ctx.restore();
  } else if (drinkId === 'espresso') {
    // Deep espresso tiger-striped crema
    const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.5);
    grad.addColorStop(0, '#B97837');
    grad.addColorStop(0.32, '#9A5D26');
    grad.addColorStop(0.74, '#6A3815');
    grad.addColorStop(0.94, '#3F1F0B');
    grad.addColorStop(1, '#261105');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Tiger striping flecks
    for (let i = 0; i < 420; i += 1) {
      const dist = Math.sqrt(rand()) * 230;
      const angle = rand() * Math.PI * 2;
      const px = cx + Math.cos(angle) * dist;
      const py = cy + Math.sin(angle) * dist;
      ctx.fillStyle =
        rand() > 0.35
          ? `rgba(48, 22, 8, ${0.12 + rand() * 0.25})`
          : `rgba(218, 159, 92, ${0.12 + rand() * 0.22})`;
      ctx.beginPath();
      ctx.ellipse(px, py, 2 + rand() * 8, 1.2 + rand() * 3, angle + 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Americano: dark obsidian brew with fine golden rim bubbles
    const grad = ctx.createRadialGradient(cx, cy, 30, cx, cy, size * 0.5);
    grad.addColorStop(0, '#140A04');
    grad.addColorStop(0.68, '#1E0F06');
    grad.addColorStop(0.86, '#5A3216');
    grad.addColorStop(0.96, '#8F5829');
    grad.addColorStop(1, '#3A1C0A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 160; i += 1) {
      const angle = rand() * Math.PI * 2;
      const radius = 175 + rand() * 58;
      ctx.fillStyle = `rgba(214, 154, 88, ${0.16 + rand() * 0.34})`;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius, 1.5 + rand() * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle rim vignette so coffee sits deeply inside cup walls
  const rimShadow = ctx.createRadialGradient(cx, cy, size * 0.38, cx, cy, size * 0.52);
  rimShadow.addColorStop(0, 'rgba(0,0,0,0)');
  rimShadow.addColorStop(1, 'rgba(12,5,2,0.52)');
  ctx.fillStyle = rimShadow;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a delicate translucent steam puff alpha map.
 */
export function createSteamTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const g = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size * 0.48);
  g.addColorStop(0, 'rgba(255, 246, 232, 0.55)');
  g.addColorStop(0.45, 'rgba(244, 229, 206, 0.24)');
  g.addColorStop(0.8, 'rgba(244, 229, 206, 0.06)');
  g.addColorStop(1, 'rgba(244, 229, 206, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates subtle ceramic speckle roughness / diffuse variation texture.
 */
export function createCeramicSpeckleTexture(baseHex: string, darkSpeck = true): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const rand = createSeededRandom(314);
  for (let i = 0; i < 620; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.4;
    ctx.fillStyle = darkSpeck
      ? `rgba(62, 42, 28, ${0.06 + rand() * 0.14})`
      : `rgba(244, 230, 210, ${0.03 + rand() * 0.07})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.5);
  return tex;
}

/**
 * Generates the layered milk-to-espresso cascade texture for the Iced Latte glass.
 */
export function createIcedLatteLayerTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#3B1E0D');
  grad.addColorStop(0.24, '#6E3C1C');
  grad.addColorStop(0.42, '#A77045');
  grad.addColorStop(0.66, '#D9B996');
  grad.addColorStop(1, '#EFE2CC');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Swirling espresso ribbons cascading down
  const rand = createSeededRandom(2026);
  for (let i = 0; i < 48; i += 1) {
    const sx = rand() * w;
    const sy = 50 + rand() * 260;
    const len = 80 + rand() * 180;
    ctx.strokeStyle = `rgba(98, 52, 22, ${0.14 + rand() * 0.24})`;
    ctx.lineWidth = 4 + rand() * 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(
      sx + (rand() - 0.5) * 44,
      sy + len * 0.35,
      sx + (rand() - 0.5) * 58,
      sy + len * 0.7,
      sx + (rand() - 0.5) * 28,
      sy + len
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a corrugated warm kraft sleeve texture with embossed Caffeine mark.
 */
export function createKraftSleeveTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#B9895B';
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical corrugation ribs
  for (let x = 0; x < w; x += 12) {
    ctx.fillStyle = x % 24 === 0 ? 'rgba(62, 34, 14, 0.14)' : 'rgba(255, 232, 200, 0.08)';
    ctx.fillRect(x, 0, 5, h);
  }

  // Top & bottom trim lines
  ctx.fillStyle = '#241308';
  ctx.fillRect(0, 12, w, 6);
  ctx.fillRect(0, h - 18, w, 6);

  // Repeat brand stamp neatly around the cylinder
  ctx.fillStyle = '#1D0F06';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 48px Georgia, serif';
  ctx.fillText('Caffeine', w * 0.25, h * 0.5 - 4);
  ctx.fillText('Caffeine', w * 0.75, h * 0.5 - 4);
  ctx.font = '400 18px Georgia, serif';
  ctx.fillText('SMALL-BATCH ROAST', w * 0.25, h * 0.5 + 34);
  ctx.fillText('SMALL-BATCH ROAST', w * 0.75, h * 0.5 + 34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
