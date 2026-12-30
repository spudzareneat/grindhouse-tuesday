const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');

function load(stubs = {}) {
  const context = vm.createContext({ Logger: { log() {} }, ...stubs });
  vm.runInContext(fs.readFileSync('form-script.gs', 'utf8'), context);
  return context;
}
const run = (titles, vetoes) => [...load().survivors(titles, vetoes)];

test('2 vetoes survives', () => assert.deepEqual(run(['A', 'B'], ['A', 'A']), ['A', 'B']));
test('3 vetoes is out', () => assert.deepEqual(run(['A', 'B'], ['A', 'A', 'A']), ['B']));
test('no vetoes keeps every show', () => assert.deepEqual(run(['A', 'B'], []), ['A', 'B']));

for (const [name, code, body] of [['list is empty', 200, '[]'], ['page is not published', 404, 'Not Found']]) {
  test(`creates no veto form when the ${name}`, () => {
    let created = 0;
    const script = load({
      UrlFetchApp: { fetch: () => ({ getResponseCode: () => code, getContentText: () => body }) },
      FormApp: { create: () => { created++; } },
    });
    assert.throws(() => script.createVetoForm(), /show list/i);
    assert.equal(created, 0);
  });
}
