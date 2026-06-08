const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const size = 256;
const width = size;
const height = size;

function crc32(buf) {
  let c = 0xffffffff;
  const table = [];
  for (let n = 0; n < 256; n++) {
    let k = n;
    for (let i = 0; i < 8; i++) {
      k = k & 1 ? 0xedb88320 ^ (k >>> 1) : k >>> 1;
    }
    table[n] = k;
  }
  for (let i = 0; i < buf.length; i++) {
    c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(width, 0);
ihdr.writeUInt32BE(height, 4);
ihdr[8] = 8;
ihdr[9] = 6;
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const rowSize = 1 + width * 4;
const raw = Buffer.alloc(rowSize * height);
for (let y = 0; y < height; y++) {
  const rowStart = y * rowSize;
  raw[rowStart] = 0;
  for (let x = 0; x < width; x++) {
    const i = rowStart + 1 + x * 4;
    const dx = x - width / 2;
    const dy = y - height / 2;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const inCircle = dist < 100;
    const inRect = x > 56 && x < 200 && y > 48 && y < 208;

    if (inCircle || inRect) {
      raw[i] = 108;
      raw[i + 1] = 140;
      raw[i + 2] = 255;
      raw[i + 3] = inCircle && !inRect ? 255 : 255;
    } else {
      raw[i] = 0;
      raw[i + 1] = 0;
      raw[i + 2] = 0;
      raw[i + 3] = 0;
    }

    if (x > 72 && x < 184) {
      if ((y > 72 && y < 92) || (y > 112 && y < 128) || (y > 148 && y < 164)) {
        raw[i] = 255;
        raw[i + 1] = 255;
        raw[i + 2] = 255;
        raw[i + 3] = y > 112 ? 200 : 255;
      }
      if (y > 148 && y < 164 && x > 152) {
        raw[i] = 108;
        raw[i + 1] = 140;
        raw[i + 2] = 255;
        raw[i + 3] = 255;
      }
    }
  }
}

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(raw)),
  chunk('IEND', Buffer.alloc(0)),
]);

const outDir = path.join(__dirname, '..', 'public');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'icon.png'), png);
console.log('Created public/icon.png');
