const test = require('node:test');
const assert = require('node:assert');
const { weeks, renderRows } = require('../logic.js');

test('weeks is two episodes a week, rounded up, plus one per movie', () => {
  assert.equal(weeks(17, 0), 9);   // The Prisoner
  assert.equal(weeks(24, 0), 12);  // The X-Files season 1
  assert.equal(weeks(20, 1), 11);  // a season with a movie
});

test('a title with markup characters displays as typed', () => {
  const html = renderRows([{ title: 'Law & <Order>', imdb: 'https://www.imdb.com/title/tt0000000/', episodes: 2, movies: 0 }]);
  assert.ok(html.includes('Law &amp; &lt;Order&gt;'));
});
