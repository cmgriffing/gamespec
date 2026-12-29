import { lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// Only raster images are embedded. Never resolve user-controlled paths as URLs.
function imageType(bytes) {
  if (bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'image/png'
  if (bytes.subarray(0, 3).toString('hex') === 'ffd8ff') return 'image/jpeg'
  if (/^GIF8[79]a$/.test(bytes.toString('ascii', 0, 6))) return 'image/gif'
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'image/webp'
}

export function readAsset(root, src) {
  const parts = src.split('/')
  const unsafe = { unsafe: true, reason: 'Use a regular image in assets/ without traversal or symbolic links.' }
  if (parts.shift() !== 'assets' || !parts.length ||
      parts.some(p => !p || p === '.' || p === '..' || /[\\:\x00-\x1f]/.test(p))) return unsafe

  try {
    let file = join(root, 'assets')
    for (const part of parts) {
      if (!lstatSync(file).isDirectory()) return unsafe
      file = join(file, part)
    }
    if (!lstatSync(file).isFile()) return unsafe
    const bytes = readFileSync(file)
    const mime = imageType(bytes)
    return mime ? { bytes, mime } : { reason: 'Expected a PNG, JPEG, GIF or WebP image.' }
  } catch {
    return { reason: 'The image is missing or unreadable.' }
  }
}
