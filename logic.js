function weeks(episodes, movies) {
  return Math.ceil(episodes / 2) + movies;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function renderRows(shows) {
  return shows.map(s => `<tr>
  <td><a href="${escapeHtml(s.imdb)}" target="_blank" rel="noopener">${escapeHtml(s.title)}</a></td>
  <td>${Number(s.episodes)}</td>
  <td>${Number(s.movies)}</td>
  <td>${weeks(s.episodes, s.movies)}</td>
</tr>`).join('\n');
}

if (typeof module !== 'undefined') module.exports = { weeks, renderRows };
