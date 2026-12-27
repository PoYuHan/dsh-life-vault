import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SEEDS = fileURLToPath(new URL('./vault-seeds/', import.meta.url));
export const VAULT_SEED_FILES = [
  '00_使用說明.md',
  '案件總覽.base',
  '客戶案件.base',
  '範本/案件範本.md',
  '範本/客戶範本.md',
  '範本/代辦事項範本.md',
  '範本/每日筆記範本.md',
];

/** Copy canonical help, templates and Base files into a newly created empty vault. */
export function seedVaultFiles(root) {
  const targetRoot = path.resolve(String(root));
  let written = 0;
  for (const relative of VAULT_SEED_FILES) {
    const source = path.join(SEEDS, relative);
    const destination = path.join(targetRoot, relative);
    try {
      if (!fs.existsSync(source) || fs.existsSync(destination)) continue;
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.copyFileSync(source, destination);
      written++;
    } catch {}
  }
  return written;
}
