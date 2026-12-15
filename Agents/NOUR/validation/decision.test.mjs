import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateDecision } from './decision.mjs';
const cases=JSON.parse(readFileSync(new URL('../regression-cases/cases.json',import.meta.url),'utf8'));
for(const [name,input,expected] of cases) test(name,()=>assert.equal(validateDecision(input).ok,expected));
