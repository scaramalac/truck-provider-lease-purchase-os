import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

const allowedTypes = new Map([
  ['application/pdf', '.pdf'],
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['text/plain', '.txt'],
  ['application/zip', '.zip']
]);
export const maxDocumentBytes = 20 * 1024 * 1024;
const storageRoot = path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.PRIVATE_STORAGE_ROOT ?? path.join('.storage', 'documents'));

export function validateDocumentFile(contentType: string, sizeBytes: number, filename: string, bytes?: Buffer) {
  const extension = allowedTypes.get(contentType.toLowerCase());
  if (!extension) throw new Error('Unsupported file type. Allowed: PDF, PNG, JPEG, TXT, ZIP.');
  if (sizeBytes <= 0) throw new Error('Document is empty');
  if (sizeBytes > maxDocumentBytes) throw new Error('Document exceeds the 20 MB limit');
  const lowerFilename = filename.toLowerCase();
  if (!lowerFilename.endsWith(extension) && !(extension === '.jpg' && lowerFilename.endsWith('.jpeg'))) throw new Error('File extension must match content type');
  if (bytes) {
    const signatures: Record<string, number[][]> = {
      'application/pdf': [[0x25, 0x50, 0x44, 0x46]],
      'image/png': [[0x89, 0x50, 0x4e, 0x47]],
      'image/jpeg': [[0xff, 0xd8, 0xff]],
      'application/zip': [[0x50, 0x4b, 0x03, 0x04]]
    };
    const expected = signatures[contentType.toLowerCase()];
    if (expected && !expected.some((signature) => signature.every((byte, index) => bytes[index] === byte))) {
      throw new Error('File content signature does not match declared type');
    }
    if (contentType.toLowerCase() === 'text/plain' && bytes.includes(0)) throw new Error('Text document contains binary content');
  }
  return extension;
}

export async function storeDocumentBytes(organizationId: string, bytes: Buffer) {
  const id = crypto.randomUUID();
  const directory = path.join(storageRoot, organizationId);
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  const filename = `${id}.bin`;
  const fullPath = path.join(/* turbopackIgnore: true */ directory, filename);
  await fs.writeFile(fullPath, bytes, { mode: 0o600 });
  return {
    storageKey: path.posix.join(organizationId, filename),
    sha256: crypto.createHash('sha256').update(bytes).digest('hex')
  };
}

export async function readDocumentBytes(storageKey: string) {
  const normalized = path.normalize(storageKey).replace(/^([.][.][/\\])+/, '');
  const fullPath = path.join(/* turbopackIgnore: true */ storageRoot, normalized);
  if (!fullPath.startsWith(storageRoot)) throw new Error('Invalid document storage key');
  return fs.readFile(fullPath);
}
