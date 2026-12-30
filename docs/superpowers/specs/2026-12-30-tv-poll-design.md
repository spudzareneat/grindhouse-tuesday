# Grindhouse Tuesday: TV series poll (design)

## Intent
A group picks a TV series to watch together, in three rounds: suggest, veto, vote.

## Goals
- Free to run.
- In the veto and vote rounds, voters can see each show's IMDb link, episode count and weeks to finish.

## Not doing
- No custom voting site, database or accounts system.
- No automatic moving between rounds.

## Approaches
1. **Google Forms plus an info page on GitHub Pages (chosen).** Free and quick to set up. The organiser runs each round, and show details sit one click away from the form.
2. **Own poll site on GitHub Pages with a free database.** Details beside each choice and automatic veto counting, but much more to build and look after.
3. **GitHub issues and emoji reactions.** Everything in git, but every voter needs a GitHub account and votes are public.

## Rounds
Each round is its own Google Form. No sign-in, so one response per person rests on trust (changed 2026-12-30 at the user's request). Every form requires a user name so the organiser can spot repeats. The organiser opens and closes each one.

1. **Suggest:** each person can name up to 3 series.
2. **Veto:** each person can veto one series, or none. A series with 3 or more vetoes is out.
3. **Vote:** each person ticks up to 3 of the survivors. Most ticks wins. A tie gets a one-choice runoff.

## Show details
- One entry per series, meaning season 1 only. Later seasons can return in a future round.
- A movie counts with the season it follows.
- Weeks = episodes divided by 2, rounded up, plus 1 per movie.
- Each entry shows title, IMDb link, episodes, movies and weeks.
- Duplicate and misspelled suggestions are merged before round 2.

Examples: The Prisoner, 17 episodes, 9 weeks. The X-Files season 1, 24 episodes, 12 weeks.

## What gets built
- **A show list:** one data file, the single source for the page and forms.
- **An info page:** generated from the list, hosted on GitHub Pages. This needs a public repository, which will hold show details only, with no voter names or responses.
- **A form script:** Google Apps Script the organiser pastes into script.google.com and runs to create each round's form, with a link to the info page in rounds 2 and 3.
- **A short organiser guide:** how to run each round and count vetoes and votes.

After round 1 closes, the organiser passes the suggestions to Claude, which looks up the details, checks them against sources and updates the list.

## Left to the builder
File layout, page styling, data format and where episode counts are looked up.
