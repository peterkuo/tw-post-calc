// Minimal Muji-inspired parcel + radar arc icon for tw-post-calc.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundRect(x, y, rx, ry, rw, rh, rad) {
  const cx = Math.max(rx + rad, Math.min(x, rx + rw - rad));
  const cy = Math.max(ry + rad, Math.min(y, ry + rh - rad));
  const dx = x - cx;
  const dy = y - cy;
  return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh &&
    ((x >= rx + rad && x <= rx + rw - rad) || (y >= ry + rad && y <= ry + rh - rad) || (dx * dx + dy * dy <= rad * rad));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x345747;
  const fg = 0xf5f3ec;
  const boxLeft = n * 0.25;
  const boxTop = n * 0.34;
  const boxW = n * 0.50;
  const boxH = n * 0.42;
  const stroke = Math.max(2, n * 0.045);

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      // Outer box outline + center tape line + subtle radar arc above box
      const inOuter = inRoundRect(px, py, boxLeft, boxTop, boxW, boxH, n * 0.05);
      const inInner = inRoundRect(px, py, boxLeft + stroke, boxTop + stroke, boxW - stroke * 2, boxH - stroke * 2, n * 0.025);
      const boxStroke = inOuter && !inInner;
      const topFlap = Math.abs(py - (boxTop + boxH * 0.28)) < stroke * 0.45 && px > boxLeft && px < boxLeft + boxW;
      const centerTab = Math.abs(px - n * 0.5) < stroke * 0.5 && py > boxTop && py < boxTop + boxH * 0.52;

      const arcDx = px - n * 0.5;
      const arcDy = py - n * 0.34;
      const dist = Math.hypot(arcDx, arcDy);
      const inUpperCone = arcDy < -Math.abs(arcDx) * 0.55;
      const arc1 = inUpperCone && Math.abs(dist - n * 0.14) < stroke * 0.42;
      const arc2 = inUpperCone && Math.abs(dist - n * 0.24) < stroke * 0.42;

      const ink = boxStroke || topFlap || centerTab || arc1 || arc2;
      data.writeUIntBE(ink ? fg : bg, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
