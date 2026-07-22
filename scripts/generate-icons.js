// 预构建脚本：纯 Node.js 生成剪贴板图标 PNG 文件
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const assetsDir = path.join(__dirname, '..', 'assets');
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

/**
 * 创建 RGBA 像素缓冲区（PNG 标准格式）
 */
function createPixelBuffer(size) {
  const buf = Buffer.alloc(size * size * 4);

  function setPixel(x, y, r, g, b, a = 255) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const idx = (y * size + x) * 4;
    buf[idx] = r; buf[idx + 1] = g; buf[idx + 2] = b; buf[idx + 3] = a; // RGBA for PNG
  }

  function fillRect(rx, ry, rw, rh, r, g, b) {
    for (let dy = 0; dy < rh; dy++)
      for (let dx = 0; dx < rw; dx++)
        setPixel(rx + dx, ry + dy, r, g, b);
  }

  function fillRoundedRect(rx, ry, rw, rh, rad, r, g, b) {
    for (let y = ry; y < ry + rh; y++) {
      for (let x = rx; x < rx + rw; x++) {
        let skip = false;
        if (x < rx + rad && y < ry + rad) {
          const dx = rx + rad - x, dy = ry + rad - y;
          if (dx * dx + dy * dy > rad * rad) skip = true;
        } else if (x >= rx + rw - rad && y < ry + rad) {
          const dx = x - (rx + rw - rad - 1), dy = ry + rad - y;
          if (dx * dx + dy * dy > rad * rad) skip = true;
        } else if (x < rx + rad && y >= ry + rh - rad) {
          const dx = rx + rad - x, dy = y - (ry + rh - rad - 1);
          if (dx * dx + dy * dy > rad * rad) skip = true;
        } else if (x >= rx + rw - rad && y >= ry + rh - rad) {
          const dx = x - (rx + rw - rad - 1), dy = y - (ry + rh - rad - 1);
          if (dx * dx + dy * dy > rad * rad) skip = true;
        }
        if (!skip) setPixel(x, y, r, g, b);
      }
    }
  }

  const scale = size / 32;
  const round = v => Math.max(0, Math.round(v * scale));
  const S = [14, 165, 233], D = [2, 132, 199], W = [255, 255, 255], L = [186, 230, 253];

  fillRoundedRect(round(5), round(12), round(22), round(17), round(3), ...S);
  fillRoundedRect(round(11), round(3), round(10), round(11), round(2), ...D);
  fillRect(round(9), round(16), round(14), Math.max(1, round(1)), ...W);
  fillRect(round(9), round(20), round(10), Math.max(1, round(1)), ...L);
  fillRect(round(9), round(23), round(12), Math.max(1, round(1)), ...L);
  return buf;
}

// CRC32 查找表
const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c;
}
function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function createChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function encodePNG(w, h, rgba) {
  const raw = Buffer.alloc(h * (1 + w * 4));
  for (let y = 0; y < h; y++) { raw[y * (1 + w * 4)] = 0; rgba.copy(raw, y * (1 + w * 4) + 1, y * w * 4, (y + 1) * w * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    createChunk('IHDR', ihdr),
    createChunk('IDAT', zlib.deflateSync(raw)),
    createChunk('IEND', Buffer.alloc(0)),
  ]);
}

// 生成 PNG 图标
fs.writeFileSync(path.join(assetsDir, 'icon.png'), encodePNG(256, 256, createPixelBuffer(256)));
fs.writeFileSync(path.join(assetsDir, 'tray-icon.png'), encodePNG(32, 32, createPixelBuffer(32)));

// 生成 ICO 图标（NSIS 需要 .ico 格式）
function encodeICO(pngBuffer) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);  // reserved
  header.writeUInt16LE(1, 2);  // type: ICO
  header.writeUInt16LE(1, 4);  // count: 1 image

  const entry = Buffer.alloc(16);
  entry.writeUInt8(0, 0);        // width: 0 = 256px
  entry.writeUInt8(0, 1);        // height: 0 = 256px
  entry.writeUInt8(0, 2);        // colors
  entry.writeUInt8(0, 3);        // reserved
  entry.writeUInt16LE(1, 4);     // planes
  entry.writeUInt16LE(32, 6);    // bpp
  entry.writeUInt32LE(pngBuffer.length, 8);  // size
  entry.writeUInt32LE(6 + 16, 12);           // offset

  return Buffer.concat([header, entry, pngBuffer]);
}

const icoData = encodeICO(encodePNG(256, 256, createPixelBuffer(256)));
fs.writeFileSync(path.join(assetsDir, 'icon.ico'), icoData);
console.log('✅ ICO 图标已生成: assets/icon.ico');

// 生成安装包侧边栏图片 (164×314, 天蓝色渐变背景 + 剪贴板图标)
function createSidebarPixelBuffer() {
  const w = 164, h = 314;
  const buf = Buffer.alloc(w * h * 4);
  function setPx(x, y, r, g, b, a = 255) {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const i = (y * w + x) * 4;
    buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = a;
  }
  // 天蓝色渐变背景
  for (let y = 0; y < h; y++) {
    const t = y / h;
    const r = Math.round(2 + t * 12);       // #0284c7 → #0ea5e9
    const g = Math.round(132 + t * 33);
    const b = Math.round(199 + t * 34);
    for (let x = 0; x < w; x++) setPx(x, y, r, g, b);
  }
  // 中央大号剪贴板图标（60×60 区域）
  const cx = 82, cy = 130;
  const iconSize = 60;
  const drawIcon = (ox, oy, s) => {
    const rs = v => Math.round(v * s / 32);
    // 主体
    for (let dy = 0; dy < rs(17); dy++) {
      for (let dx = 0; dx < rs(22); dx++) {
        const x = ox + rs(5) + dx, y = oy + rs(12) + dy;
        if (x >= 0 && x < w && y >= 0 && y < h) setPx(x, y, 255, 255, 255, 230);
      }
    }
    // 夹子
    for (let dy = 0; dy < rs(11); dy++) {
      for (let dx = 0; dx < rs(10); dx++) {
        const x = ox + rs(11) + dx, y = oy + rs(3) + dy;
        if (x >= 0 && x < w && y >= 0 && y < h) setPx(x, y, 255, 255, 255, 200);
      }
    }
    // 横线
    for (let dx = 0; dx < rs(14); dx++) { const x = ox + rs(9) + dx, y = oy + rs(16); if (x < w && y < h) setPx(x, y, 14, 165, 233); }
    for (let dx = 0; dx < rs(10); dx++) { const x = ox + rs(9) + dx, y = oy + rs(20); if (x < w && y < h) setPx(x, y, 2, 132, 199); }
    for (let dx = 0; dx < rs(12); dx++) { const x = ox + rs(9) + dx, y = oy + rs(23); if (x < w && y < h) setPx(x, y, 2, 132, 199); }
  };
  drawIcon(cx - 30, cy - 20, 60);
  return buf;
}
fs.writeFileSync(path.join(assetsDir, 'installer-sidebar.png'), encodePNG(164, 314, createSidebarPixelBuffer()));
console.log('✅ 安装包侧边栏已生成: assets/installer-sidebar.png (164x314)');
