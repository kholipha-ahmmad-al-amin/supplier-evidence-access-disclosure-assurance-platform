import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export class AtomicDisclosureStore {
  constructor(filePath) { this.filePath = filePath; }

  read() {
    try {
      const document = JSON.parse(readFileSync(this.filePath, 'utf8'));
      return { disclosures: Array.isArray(document.disclosures) ? document.disclosures : [] };
    } catch (error) {
      if (error.code === 'ENOENT') return { disclosures: [] };
      throw error;
    }
  }

  write(document) {
    mkdirSync(dirname(this.filePath), { recursive: true });
    const temporaryPath = `${this.filePath}.tmp`;
    writeFileSync(temporaryPath, JSON.stringify(document, null, 2));
    renameSync(temporaryPath, this.filePath);
  }
}
