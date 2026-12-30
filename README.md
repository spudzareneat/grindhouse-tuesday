# Grindhouse Tuesday poll

Show details: https://spudzareneat.github.io/grindhouse-tuesday/

## Running a poll
One-off setup: create a project at https://script.google.com (signed in as spudzareneat) and paste in `form-script.gs`.

Each round: pick the function in the toolbar, press **Run**, and copy the "Share with voters" link from the log. To end a round, open the form's edit link and stop accepting responses under **Responses**.

1. **Suggest:** run `createSuggestForm`. When it closes, merge repeats and misspellings, and send the list to Claude to look up and check the details. `shows.json` gets one entry per series (season 1; movies count with the season they follow). Push, and wait a few minutes for the page to update.
2. **Veto:** run `createVetoForm`. Running the next step closes it.
3. **Vote:** run `createVoteForm`. It drops any series with 3 or more vetoes. The most ticks in the form's **Responses** tab wins.

**Tie:** make a new form by hand with only the tied series, one choice each.

No sign-in is needed to respond, so nothing stops someone submitting twice. Every form asks for a user name: before counting, or before running `createVoteForm`, check the **Responses** tab for repeated or unknown names and delete the extras.

## Checks
`node --test`
