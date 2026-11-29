import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calc, evaluate } from '../src/search/calc.js';

test('arithmetic and precedence', () => {
  assert.equal(evaluate('2 + 3 * 4'), 14);
  assert.equal(evaluate('(2 + 3) * 4'), 20);
  assert.equal(evaluate('2^3^2'), 512);
  assert.equal(evaluate('-2^2'), -4);
  assert.equal(evaluate('10 / 4'), 2.5);
  assert.equal(evaluate('12 × 3 ÷ 4'), 9);
  assert.equal(evaluate('6 x 7'), 42);
});

test('percent, functions, constants', () => {
  assert.equal(evaluate('200 * 15%'), 30);
  assert.equal(evaluate('sqrt(16) + abs(-2)'), 6);
  assert.equal(evaluate('round(pi * 100)'), 314);
  assert.equal(evaluate('log(1000)'), 3);
});

test('rejects non-maths and bad input', () => {
  assert.equal(calc('what is 2'), null);
  assert.equal(calc('42'), null);
  assert.equal(calc('react hooks'), null);
  assert.equal(calc('2 +'), null);
  assert.equal(calc('alert(1)'), null);
  assert.equal(calc('1/0'), null);
});

test('formats results', () => {
  assert.equal(calc('1234 * 1000').text, '1,234,000');
  assert.equal(calc('0.1 + 0.2').text, '0.3');
  assert.equal(calc('=10/3').text, '3.3333333333');
});
