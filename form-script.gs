// Paste into a project at script.google.com, then run one function per round.
const SITE = 'https://spudzareneat.github.io/grindhouse-tuesday/';
const NO_VETO = 'No veto';
const VETOES_TO_REMOVE = 3;

function createSuggestForm() {
  const form = newForm('Grindhouse Tuesday, round 1: suggest a series',
    'Name up to 3 TV series you would like to watch.');
  form.addTextItem().setTitle('Series 1').setRequired(true);
  form.addTextItem().setTitle('Series 2 (optional)');
  form.addTextItem().setTitle('Series 3 (optional)');
  logLinks(form);
}

function createVetoForm() {
  const titles = loadTitles();
  const form = newForm('Grindhouse Tuesday, round 2: veto',
    'You may veto one series. 3 or more vetoes knocks it out.\nEpisodes, weeks and IMDb links: ' + SITE);
  form.addMultipleChoiceItem().setTitle('Which series do you veto?')
    .setChoiceValues(titles.concat(NO_VETO)).setRequired(true);
  PropertiesService.getScriptProperties().setProperty('vetoFormId', form.getId());
  logLinks(form);
}

function createVoteForm() {
  const titles = loadTitles();
  const id = PropertiesService.getScriptProperties().getProperty('vetoFormId');
  if (!id) throw new Error('No veto form found. Run createVetoForm first.');
  const vetoes = FormApp.openById(id).getResponses()
    .map(response => response.getItemResponses()[0].getResponse());
  const remaining = survivors(titles, vetoes);
  if (!remaining.length) throw new Error('Every series was vetoed, so there is nothing to vote on.');
  const form = newForm('Grindhouse Tuesday, round 3: vote',
    'Tick up to 3 series. Most ticks wins.\nEpisodes, weeks and IMDb links: ' + SITE);
  form.addCheckboxItem().setTitle('Which series do you want to watch?')
    .setChoiceValues(remaining).setRequired(true)
    .setValidation(FormApp.createCheckboxValidation().requireSelectAtMost(3).build());
  logLinks(form);
}

function survivors(titles, vetoes) {
  return titles.filter(title => vetoes.filter(v => v === title).length < VETOES_TO_REMOVE);
}

function loadTitles() {
  const response = UrlFetchApp.fetch(SITE + 'shows.json?t=' + Date.now(), { muteHttpExceptions: true });
  if (response.getResponseCode() !== 200) {
    throw new Error('Could not load the show list. Is the page published at ' + SITE + '?');
  }
  const shows = JSON.parse(response.getContentText());
  if (!shows.length) throw new Error('The show list is empty. Add shows to shows.json first.');
  return shows.map(show => show.title);
}

function newForm(title, description) {
  const form = FormApp.create(title)
    .setDescription(description)
    .setCollectEmail(false)
    .setLimitOneResponsePerUser(true);
  if (form.supportsAdvancedResponderPermissions()) form.setPublished(true);
  return form;
}

function logLinks(form) {
  Logger.log('Share with voters: ' + form.getPublishedUrl());
  Logger.log('Edit or close the form: ' + form.getEditUrl());
}
