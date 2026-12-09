function findZlibOffset(bytes) {
  for (let i = 0; i + 1 < bytes.length; i++) {
    if (bytes[i] === 0x78 && (bytes[i + 1] === 0x01 || bytes[i + 1] === 0x9c || bytes[i + 1] === 0xda)) return i;
  }
  throw new Error('zlib stream not found');
}

function asciiFields(bytes) {
  return new TextDecoder().decode(bytes).split('\0').filter(Boolean);
}

export function parseDatHeader(bytes) {
  const compressedOffset = findZlibOffset(bytes);
  const headerBytes = bytes.slice(0, compressedOffset);
  const fields = asciiFields(headerBytes);
  return {
    version: fields[0] || '',
    headerStrings: fields,
    compressedOffset,
    compressedSize: bytes.length - compressedOffset,
  };
}

export async function inflateDatPayload(zlibBytes) {
  if (typeof process !== 'undefined' && process.versions?.node) {
    const zlib = await import('node:zlib');
    return new Uint8Array(zlib.inflateSync(zlibBytes, { finishFlush: zlib.constants.Z_SYNC_FLUSH }));
  }
  if (typeof DecompressionStream !== 'function') {
    throw new Error('DecompressionStream is unavailable in this environment');
  }
  const stream = new Blob([zlibBytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  const reader = stream.getReader();
  const chunks = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      length += value.byteLength;
    }
  } catch (error) {
    // Some .dat containers append bytes after the zlib stream. DecompressionStream
    // rejects on the trailing junk, but the decompressed payload is already read.
    if (length === 0) throw error;
  }
  const out = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

export function leadingDatStrings(payload, limit = 0x100) {
  return asciiFields(payload.slice(0, limit));
}

function taggedStrings(bytes) {
  // .guc/.dat strings are 0x01-tagged ASCII, terminated by 01 00.
  const out = [];
  const terminators = new Set([0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a, 0xff]);
  let i = 0;
  while (i + 2 < bytes.length) {
    if (bytes[i] !== 0x01) { i++; continue; }
    const chars = [];
    let j = i;
    while (j + 1 < bytes.length && bytes[j] === 0x01 && bytes[j + 1] !== 0) {
      const value = bytes[j + 1];
      if (value < 0x20 || value > 0x7e) break;
      chars.push(value);
      j += 2;
    }
    if (chars.length >= 3 && (j === bytes.length || terminators.has(bytes[j]))) {
      out.push({ offset: i, text: String.fromCharCode(...chars), contentOffset: j + 2 });
      i = j;
    } else {
      i++;
    }
  }
  return out;
}

function isChunkStart(bytes, offset) {
  return bytes[offset] === 0x01 && bytes[offset + 1] <= 0x0a &&
         bytes[offset + 2] === 0x03 && bytes[offset + 3] === 0x00;
}

export function parseDatChunks(payload) {
  const chunks = [];
  let i = 0;
  while (i + 4 <= payload.length) {
    if (!isChunkStart(payload, i)) { i++; continue; }
    let end = payload.length;
    for (let j = i + 4; j + 4 <= payload.length; j++) {
      if (isChunkStart(payload, j)) { end = j; break; }
    }
    const chunk = payload.slice(i, end);
    const strings = taggedStrings(chunk);
    const resource = strings.find((s) => /^BM/.test(s.text)) || null;
    const resourceIndex = resource ? strings.indexOf(resource) : -1;
    const actionIndex = strings.findIndex((s, index) =>
      index > resourceIndex && !s.text.startsWith('x2G') && !/^BM/.test(s.text));
    const action = actionIndex >= 0 ? strings[actionIndex] : null;
    const resourceEnd = action ? action.offset : chunk.length;
    chunks.push({
      offset: i,
      length: end - i,
      sizeClass: payload[i + 1],
      resource: resource ? {
        name: resource.text,
        offset: resource.offset,
        metadataPrefix: Array.from(chunk.slice(resource.contentOffset, resource.contentOffset + 16)),
      } : null,
      resourceLength: resource ? resourceEnd - resource.offset : null,
      action: action ? { name: action.text, offset: action.offset } : null,
      actionLength: action ? chunk.length - action.offset : null,
    });
    i = end;
  }
  return chunks;
}

export function extractBmjRecords(bytes) {
  const records = taggedStrings(bytes);
  const bmjs = records.filter((record) => record.text === 'BMj');
  return bmjs.map((record, index) => {
    const next = records.find((item) => item.offset > record.offset);
    const span = next ? next.offset - record.offset : bytes.length - record.offset;
    return {
      index,
      offset: record.offset,
      span,
      payload: Math.max(0, span - 58),
      prefix: Array.from(bytes.slice(record.offset + 8, record.offset + 24)),
    };
  });
}

export function parseSpeciesPayload(payload) {
  const raw = new TextDecoder().decode(payload.slice(0, 0x1000));
  let binaryOffset = 0;
  for (let i = 0; i < 5; i++) {
    const nul = payload.indexOf(0, binaryOffset);
    if (nul < 0) { binaryOffset = payload.length; break; }
    binaryOffset = nul + 1;
  }
  const fields = raw.split('\0');
  const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
  const numericCandidates = [];
  for (let offset = binaryOffset; offset + 4 <= Math.min(payload.length, binaryOffset + 128); offset += 4) {
    numericCandidates.push({
      offset,
      u32: view.getUint32(offset, true),
      i32: view.getInt32(offset, true),
      f32: view.getFloat32(offset, true),
    });
  }
  return {
    id: fields[0] || '',
    name: fields[1] || '',
    blank: fields[2] || '',
    author: fields[3] || '',
    description: fields[4] || '',
    binaryOffset,
    numericCandidates,
    chunks: parseDatChunks(payload),
  };
}
