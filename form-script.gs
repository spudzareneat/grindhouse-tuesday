// Paste into a project at script.google.com, then run one function per round.
const SITE = 'https://spudzareneat.github.io/grindhouse-tuesday/';
const NO_VETO = 'No veto';
const VETOES_TO_REMOVE = 3;

function createSuggestForm() {
  const form = newForm('Grindhouse Tuesday, round 1: suggest a series',
    'Name up to 3 TV series you would like to watch.');
  addNameQuestion(form);
  form.addTextItem().setTitle('Series 1').setRequired(true);
  form.addTextItem().setTitle('Series 2 (optional)');
  form.addTextItem().setTitle('Series 3 (optional)');
  logLinks(form);
}

function createVetoForm() {
  const titles = loadTitles();
  const previous = storedVetoForm();
  if (previous && previous.isAcceptingResponses()) {
    throw new Error('A veto form is still open: ' + previous.getEditUrl() + ' Stop it accepting responses first.');
  }
  const form = newForm('Grindhouse Tuesday, round 2: veto',
    'You may veto one series. 3 or more vetoes knocks it out.\nEpisodes, weeks and IMDb links: ' + SITE);
  addNameQuestion(form);
  form.addMultipleChoiceItem().setTitle('Which series do you veto?')
    .setChoiceValues(titles.concat(NO_VETO)).setRequired(true);
  PropertiesService.getScriptProperties().setProperty('vetoFormId', form.getId());
  logLinks(form);
}

function createVoteForm() {
  const vetoForm = storedVetoForm();
  if (!vetoForm) throw new Error('No veto form found. Run createVetoForm first.');
  vetoForm.setAcceptingResponses(false);
  // Use what voters actually saw, so later edits to shows.json cannot drop vetoes.
  const vetoItem = vetoForm.getItems(FormApp.ItemType.MULTIPLE_CHOICE)[0];
  const titles = vetoItem.asMultipleChoiceItem().getChoices()
    .map(choice => choice.getValue()).filter(title => title !== NO_VETO);
  const vetoes = vetoForm.getResponses()
    .map(response => response.getResponseForItem(vetoItem).getResponse());
  const remaining = survivors(titles, vetoes);
  Logger.log('Veto form: ' + vetoForm.getEditUrl() + ' (' + vetoes.length + ' responses)');
  Logger.log('Vetoed out: ' + (titles.filter(t => !remaining.includes(t)).join(', ') || 'none'));
  if (!remaining.length) throw new Error('Every series was vetoed, so there is nothing to vote on.');
  const form = newForm('Grindhouse Tuesday, round 3: vote',
    'Tick up to 3 series. Most ticks wins.\nEpisodes, weeks and IMDb links: ' + SITE);
  addNameQuestion(form);
  form.addCheckboxItem().setTitle('Which series do you want to watch?')
    .setChoiceValues(remaining).setRequired(true)
    .setValidation(FormApp.createCheckboxValidation().requireSelectAtMost(3).build());
  logLinks(form);
}

// Sign-in is off, so the name is how repeat responses get spotted.
function addNameQuestion(form) {
  form.addTextItem().setTitle('Your user name').setRequired(true);
}

function storedVetoForm() {
  const id = PropertiesService.getScriptProperties().getProperty('vetoFormId');
  return id ? FormApp.openById(id) : null;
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
    .setLimitOneResponsePerUser(false); // true would force a Google sign-in
  if (form.supportsAdvancedResponderPermissions()) form.setPublished(true);
  return form;
}

function logLinks(form) {
  Logger.log('Share with voters: ' + form.getPublishedUrl());
  Logger.log('Edit or close the form: ' + form.getEditUrl());
}
