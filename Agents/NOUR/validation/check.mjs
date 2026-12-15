import { readFileSync } from 'node:fs';
import { validateDecision } from './decision.mjs';
try {
  const path = process.argv[2];
  if (!path || process.argv.length !== 3) throw new Error('usage');
  const result = validateDecision(JSON.parse(readFileSync(path, 'utf8')));
  console.log(JSON.stringify(result));
  process.exitCode = result.ok ? 0 : 1;
} catch {
  console.error('INVALID_RECEIPT_OR_ARGUMENT');
  process.exitCode = 2;
}
