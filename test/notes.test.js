const test = require("node:test");
const assert = require("node:assert");
const { moyenne, mention } = require("../src/notes.js");

test("moyenne de 10, 12 et 14 = 12", () => {
  assert.strictEqual(moyenne([10, 12, 14]), 12);
});

test("moyenne d'une liste vide = 0", () => {
  assert.strictEqual(moyenne([]), 0);
});

test("mentions", () => {
  assert.strictEqual(mention(16.5), "Très bien");
  assert.strictEqual(mention(12), "Assez bien");
  assert.strictEqual(mention(9.99), "Non validé");
});