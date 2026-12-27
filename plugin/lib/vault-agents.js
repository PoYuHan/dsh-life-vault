import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TEMPLATE_FILE = fileURLToPath(new URL('./agents-template.md', import.meta.url));

/** Create AGENTS.md in a vault without overwriting an existing instructions file. */
export function ensureVaultAgents(root) {
  const destination = path.join(path.resolve(String(root)), 'AGENTS.md');
  try {
    if (fs.existsSync(destination)) return false;
    fs.writeFileSync(destination, fs.readFileSync(TEMPLATE_FILE, 'utf8'), 'utf8');
    return true;
  } catch {
    return false;
  }
}
