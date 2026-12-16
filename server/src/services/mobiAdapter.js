import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import env from '../config/env.js';

const execFileAsync = promisify(execFile);
const convertedDir = path.join(env.uploads.dir, 'converted');

export function getMobiAdapterStatus() {
  const converterBin = process.env.MOBI_CONVERTER_BIN || '';
  return {
    configured: Boolean(converterBin),
    converterBin: converterBin || null,
    supportedOutputFormat: 'epub',
    message: converterBin
      ? 'Server-side MOBI conversion adapter is configured.'
      : 'MOBI files are securely stored for authorized download. Browser rendering requires configuring MOBI_CONVERTER_BIN (e.g., Calibre ebook-convert).',
  };
}

export async function convertMobiToEpub(sourceAbsolutePath, ebookId) {
  const status = getMobiAdapterStatus();
  if (!status.configured) {
    return {
      converted: false,
      status: 'unsupported',
      message: status.message,
      outputPath: null,
    };
  }

  fs.mkdirSync(convertedDir, { recursive: true });
  const targetPath = path.join(convertedDir, `ebook-${ebookId}.epub`);

  if (fs.existsSync(targetPath)) {
    return { converted: true, status: 'converted', outputPath: targetPath };
  }

  await execFileAsync(status.converterBin, [sourceAbsolutePath, targetPath], { timeout: 60000 });
  return { converted: true, status: 'converted', outputPath: targetPath };
}
