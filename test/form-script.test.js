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

// Fakes for Google's services: a stored veto form and the form being created.
function google({ open = false, choices = ['A', 'B', 'No veto'], vetoes = [], published = ['A', 'B'] } = {}) {
  const state = { open, created: 0, offered: null };
  const nameItem = {};
  const vetoItem = { asMultipleChoiceItem: () => ({ getChoices: () => choices.map(c => ({ getValue: () => c })) }) };
  const vetoForm = {
    isAcceptingResponses: () => state.open,
    setAcceptingResponses: value => { state.open = value; },
    getEditUrl: () => 'edit-url',
    getItems: type => type === 'MULTIPLE_CHOICE' ? [vetoItem] : [nameItem, vetoItem],
    getResponses: () => vetoes.map(v => ({ getResponseForItem: item => ({ getResponse: () => item === vetoItem ? v : 'someone' }),
      getItemResponses: () => [{ getResponse: () => 'someone' }, { getResponse: () => v }] })),
  };
  state.questions = [];
  const question = () => {
    const q = {};
    state.questions.push(q);
    const chain = new Proxy({}, { get: (_, key) => (...args) => {
      if (key === 'setChoiceValues') state.offered = [...args[0]];
      if (key === 'setTitle') q.title = args[0];
      if (key === 'setRequired') q.required = args[0];
      return chain;
    } });
    return chain;
  };
  const created = new Proxy({}, { get: (_, key) =>
    /^(set|add)/.test(key) ? (() => key.startsWith('add') ? question() : created) : () => 'x' });
  state.script = load({
    UrlFetchApp: { fetch: () => ({ getResponseCode: () => 200,
      getContentText: () => JSON.stringify(published.map(title => ({ title }))) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => 'veto-id', setProperty() {} }) },
    FormApp: {
      ItemType: { MULTIPLE_CHOICE: 'MULTIPLE_CHOICE' },
      openById: () => vetoForm,
      create: () => { state.created++; return created; },
      createCheckboxValidation: () => ({ requireSelectAtMost: () => ({ build() {} }) }),
    },
  });
  return state;
}

test('the vote offers what was on the veto form, even if the list changed since', () => {
  const g = google({ vetoes: ['A', 'A', 'A'], published: ['A renamed', 'B', 'C'] });
  g.script.createVoteForm();
  assert.deepEqual(g.offered, ['B']);
});

test('building the vote closes the veto form', () => {
  const g = google({ open: true });
  g.script.createVoteForm();
  assert.equal(g.open, false);
});

test('a second veto form is refused while the first is still open', () => {
  const g = google({ open: true });
  assert.throws(() => g.script.createVetoForm(), /still open/i);
  assert.equal(g.created, 0);
});

test('voters do not have to sign in', () => {
  const calls = {};
  const form = new Proxy({}, { get: (_, key) => (...args) => {
    calls[key] = args[0];
    return /^add/.test(key) ? item : /^(get|supports)/.test(key) ? false : form;
  } });
  const item = new Proxy({}, { get: () => () => item });
  load({ FormApp: { create: () => form } }).createSuggestForm();
  assert.equal(calls.setLimitOneResponsePerUser, false);
});

for (const name of ['createSuggestForm', 'createVetoForm', 'createVoteForm']) {
  test(`${name} requires a user name`, () => {
    const g = google();
    g.script[name]();
    assert.deepEqual(g.questions[0], { title: 'Your user name', required: true });
  });
}
