import type { HelpContent } from './types'

const en: HelpContent = {
  title: 'Help & guide',
  intro: 'Everything about Tournue: how to run a tournament from the first participant to the final, every format and sport, how scores and standings work, and how players and fans follow along live.',
  searchLabel: 'Search the help',
  noResults: 'Nothing found. Try another word.',
  contents: 'Contents',
  labels: {
    sport: 'Sport',
    scoring: 'Scoring',
    draws: 'Draws',
    points: 'Points W / D / L',
    bestOf: 'Best of',
    formats: 'Formats',
    defaultFormat: 'Suggested format',
    yes: 'Yes',
    no: 'No',
    scoringKinds: { score: 'Score', sets: 'Sets', outcome: 'Win / draw / loss' },
    tiebreaker: 'Tiebreaker',
    meaning: 'What it compares',
    usedBy: 'Used by',
    tiebreakers: {
      points: 'Total points from wins, draws and losses.',
      head_to_head: 'A mini-table of only the matches between the tied participants (points, then difference).',
      difference: 'Scored minus conceded (goals, sets, points, legs, ...).',
      scored: 'Total scored (goals, sets, points, ...).',
      wins: 'Number of matches won.',
      buchholz: 'Sum of the points of every opponent you played. A win against strong opponents counts for more.',
    },
    tiebreakerNames: { points: 'Points', head_to_head: 'Head-to-head', difference: 'Difference', scored: 'Scored', wins: 'Wins', buchholz: 'Buchholz' },
    orderBySport: 'Order per sport',
    soon: 'soon',
  },
  chapters: [
    {
      id: 'start',
      title: 'Getting started',
      icon: 'rocket',
      sections: [
        {
          id: 'what-is-tournue',
          title: 'What is Tournue?',
          blocks: [
            { type: 'p', text: 'Tournue is a web app to organise tournaments for almost any sport or game: football, futsal, football video games (EA FC / eFootball), padel, tennis, table tennis, badminton, volleyball, basketball, handball, floorball, darts, chess, esports and anything else.' },
            { type: 'p', text: 'You create the tournament, add participants and generate the matches. During the event you enter scores, and **everyone following the tournament sees every result immediately**, on their phone or on a big screen at the venue. Nobody needs to refresh the page.' },
            { type: 'list', items: [
              '**Organisers** need an account.',
              '**Players** only need an account if the organiser lets them join themselves (see *Players and registration*). **Fans** need nothing: they open a link or scan a QR code.',
              'Works on phones, tablets and computers, in English, German and Portuguese, in light or dark mode.',
            ] },
          ],
        },
        {
          id: 'quick-start',
          title: 'Your first tournament in 5 steps',
          blocks: [
            { type: 'steps', items: [
              '**Sign in** (top right). Use the email link, or a password.',
              '**Create a tournament**: pick the sport, give it a name, choose where it is played and who can see it.',
              '**Add participants** in the *Participants* tab: paste the names, one per line. Or let players join themselves from the *Registration* tab.',
              '**Create a stage** in the *Schedule* tab: pick a format (league, knockout, Americano, ...) and press *Create stage*. All matches are generated.',
              '**Share and play**: send the link or show the QR code from the *Share* tab, then tap matches to enter scores.',
            ] },
            { type: 'tip', text: 'Try it first with a test tournament and a few fake names. You can delete it afterwards in *Share → Danger zone*.' },
          ],
        },
        {
          id: 'account',
          title: 'Signing in',
          blocks: [
            { type: 'p', text: 'There are two ways to sign in:' },
            { type: 'list', items: [
              '**Email link**: enter your email and press *Send link*. Open the email and click the link; you are signed in, no password needed.',
              '**Password**: enter email and password. To create an account this way, tick *Create a new account* and optionally enter your name. You may need to confirm your email address first.',
            ] },
            { type: 'p', text: 'After signing in, *My tournaments* lists every tournament you organise and, under *Playing in*, the ones you joined as a player.' },
            { type: 'p', text: '**Your name** is the name from your profile and is used in every tournament you play in. Change it in the user menu under *Profile*; your entries in tournaments are renamed automatically (team names stay as they are).' },
            { type: 'p', text: 'Also under *Profile*: upload a **photo** (shown in the user menu and next to your name in tournaments you play in alone; pairs and teams keep their initials), change your **email address** (confirm the change from both the old and the new address) and set or change your **password**, so you can sign in without an email link.' },
            { type: 'tip', text: 'No email arrived? Check your spam folder and wait a minute. Sign-in emails are limited per hour, so avoid requesting many links in a row.' },
          ],
        },
      ],
    },
    {
      id: 'organise',
      title: 'Organising',
      icon: 'clipboard',
      sections: [
        {
          id: 'create',
          title: 'Creating a tournament',
          blocks: [
            { type: 'p', text: 'Go to *My tournaments → New tournament*. The form has three parts.' },
            { type: 'p', text: '**Sport or game.** Choosing the sport sets sensible defaults: how a result is entered (score, sets or win/draw/loss), whether draws exist, points per result, tiebreakers and which formats are offered. See *Sports* below for the full list.' },
            { type: 'p', text: '**Details.**' },
            { type: 'list', items: [
              '**Name**: shown everywhere, up to 120 characters.',
              '**Where is it played?** *On site*, *Online* or *Hybrid*. For online tournaments the location field becomes *Platform* (e.g. PS5, Discord). Football video games and esports start as *Online*.',
              '**Who can see it?** See *Visibility* below. The default is *Link only*.',
              '**Starts**, **Venue / Platform** and **Description**: optional, shown on the public page.',
            ] },
            { type: 'p', text: '**Scoring.** Points for a win, a draw and a loss (half points allowed, e.g. 0.5 for a chess draw), and for set-based sports the number of sets (*best of* 1, 3, 5 or 7).' },
            { type: 'warn', text: 'Name, sport, visibility and scoring cannot be changed in the app after creating the tournament yet. Double-check them before pressing *Create tournament*.' },
          ],
        },
        {
          id: 'visibility',
          title: 'Visibility: who can see it',
          blocks: [
            { type: 'table', head: ['Setting', 'Who can see the tournament'], rows: [
              ['Public', 'Anyone with the link. Will also be listed in a public tournament directory (coming soon); until then it behaves like *Link only*.'],
              ['Link only', 'Anyone who has the link or scans the QR code. Not listed anywhere. (Default)'],
              ['Private', 'Only the organisers and the players registered in it. Everyone else sees *This tournament does not exist or is private*. Players can still join with a valid invite link.'],
            ] },
            { type: 'p', text: 'Only organisers can ever change anything, whatever the visibility.' },
          ],
        },
        {
          id: 'participants',
          title: 'Participants and seeding',
          blocks: [
            { type: 'p', text: 'In the *Participants* tab:' },
            { type: 'list', items: [
              'Choose the **type**: *Player*, *Pair* or *Team* (the options depend on the sport, e.g. padel offers pairs and players, football offers teams).',
              'Paste the **names**, one per line or separated by commas, and press *Add*. You can add more later.',
              'The **order of the list is the seeding**: #1 is the strongest. Use the arrow to move someone up, or *Shuffle seeding* for a random draw.',
              'Use the bin icon to remove someone.',
            ] },
            { type: 'p', text: 'Seeding matters: it decides the groups (snake draw), who gets byes in a knockout, the first Swiss round and the first Mexicano round.' },
            { type: 'tip', text: 'For pairs and teams, enter the pair or team name, e.g. "Ana & Rui" or "FC Example".' },
            { type: 'warn', text: 'A stage uses the participants and seeding **at the moment you create it**. Participants added or reordered later are not included automatically; delete and recreate the stage if needed (this also deletes its results).' },
            { type: 'p', text: 'Players can also **join themselves** with their own account (see *Players and registration*). Their entries show the players\' names, and entries waiting for your approval appear above the list. With *Accounts required* switched on, adding names by hand is turned off.' },
          ],
        },
        {
          id: 'stages',
          title: 'Stages and the schedule',
          blocks: [
            { type: 'p', text: 'A **stage** is one phase of the tournament with one format: a group stage, a knockout, an Americano, ... In the *Schedule* tab, choose the **format**, set its options, check the preview (e.g. *45 matches in 9 rounds*) and press **Create stage**. All matches are created at once (for Swiss and Mexicano: the first round).' },
            { type: 'p', text: 'Each stage gets its own tab next to *Schedule*, where you enter scores. The list on the right shows how many matches are played. The bin icon deletes a stage with all its matches and results (you are asked to confirm).' },
            { type: 'p', text: 'You can create several stages in one tournament. Each new stage uses **all entries that are ready** in the current seeding: entries waiting for approval and teams without enough players are left out (the *Schedule* tab tells you how many).' },
            { type: 'soon', text: 'Creating a knockout stage from the qualifiers of a group stage (e.g. winner of group A against runner-up of group B) is coming soon.' },
          ],
        },
        {
          id: 'scores',
          title: 'Entering scores',
          blocks: [
            { type: 'p', text: 'Open the stage tab and **tap a match**. The score dialog adapts to the sport and format:' },
            { type: 'list', items: [
              '**Score** (football, basketball, darts, esports, EA FC, Americano points, ...): enter both numbers.',
              '**Sets** (padel, tennis, table tennis, badminton, volleyball): enter the games of each set; use *Add set* for more sets. Enter a match tie-break as the last set (e.g. 10–8).',
              '**Win / draw / loss** (chess): tap the winner, or *Draw*.',
            ] },
            { type: 'p', text: 'Then choose:' },
            { type: 'list', items: [
              '**Save as live**: the match is in progress. Viewers see the current score and a red *LIVE* badge; the match also appears under *Live now*. Live scores do not count in the standings yet.',
              '**Final result**: the match is finished and counts in the standings. In a knockout, the winner moves into the next match automatically.',
              '**Reset**: back to not played; the score is cleared.',
            ] },
            { type: 'p', text: 'If *Final result* is greyed out, the result is not complete: for example only one set entered in a best of 3, or a draw where draws are not possible.' },
            { type: 'p', text: '**Knockout draws** (e.g. penalties): enter the level score (e.g. 1–1) and pick the winner with the buttons that appear.' },
            { type: 'p', text: '**Mistakes**: open the match again and save the correct result. Standings update immediately, and in a knockout the right participant is moved into the next match.' },
            { type: 'warn', text: 'In a knockout, correct a result **before** the next match has been played. Otherwise that next match keeps its result although one of its players changed.' },
            { type: 'tip', text: 'A match whose opponents are not known yet (e.g. a final before the semi-finals are played) cannot be scored; you will see a message.' },
          ],
        },
        {
          id: 'status',
          title: 'Tournament status',
          blocks: [
            { type: 'p', text: 'At the top of the organiser page you can set the status: **Draft**, **Registration**, **Live** or **Finished**. It appears in *My tournaments* (live tournaments are highlighted). Players can only join while the status is **Registration**, and can edit or leave their entry only before the tournament is **Live**. Apart from that, the status locks nothing: you can always edit and enter scores.' },
          ],
        },
        {
          id: 'organisers',
          title: 'Organisers and referees',
          blocks: [
            { type: 'p', text: 'Every tournament has people with one of three roles:' },
            { type: 'table', head: ['Role', 'Can do'], rows: [
              ['Owner', 'Everything, including deleting the tournament. The creator is the owner and cannot be removed.'],
              ['Admin', 'Everything except deleting the tournament: participants, stages, scores, status.'],
              ['Referee', 'Enter and correct scores only.'],
            ] },
            { type: 'soon', text: 'Inviting admins and referees from the app is coming soon. The permissions are already enforced by the database.' },
          ],
        },
        {
          id: 'delete',
          title: 'Deleting a tournament',
          blocks: [
            { type: 'p', text: 'Open the tournament, go to **Share → Danger zone → Delete tournament** and confirm. The tournament, its participants, stages and all results are deleted permanently and the public link stops working. Only the owner can do this.' },
          ],
        },
      ],
    },
    {
      id: 'registration',
      title: 'Players and registration',
      icon: 'account',
      sections: [
        {
          id: 'self-registration',
          title: 'Players join themselves',
          blocks: [
            { type: 'p', text: 'Instead of typing every name yourself, you can let players **sign up with their own account**. They open a join link, sign in or create a free account, and are added to the tournament. You decide who may join, whether you approve each entry, and how many places there are.' },
            { type: 'table', head: ['Who can join?', 'What it means'], rows: [
              ['Closed', 'Only you add participants, by name. (Default)'],
              ['Invite only', 'Players need an invite link or code from you.'],
              ['Open', 'Anyone with the join link can sign up.'],
            ] },
            { type: 'p', text: '**One entry is a** player, a pair or a team, depending on the sport. Solo players join alone. For pairs and teams, the first player creates the team and invites the others, who each join with their own account (see *Teams and pairs*).' },
            { type: 'tip', text: 'You can mix both ways: add some names by hand and let others join themselves, unless you switch on *Accounts required*.' },
          ],
        },
        {
          id: 'registration-setup',
          title: 'Setting up registration',
          blocks: [
            { type: 'steps', items: [
              'Open your tournament and go to the **Registration** tab.',
              'Under **Who can join?** choose *Invite only* or *Open*.',
              'Check **One entry is a** (player, pair or team). For teams, set the minimum and maximum players per team.',
              'Optionally set **Max. entries**, and switch on **Approve each entry**, **Accounts required** or **Show teams with free spots**.',
              'Press **Open registration**. This sets the tournament status to *Registration*; players can join from now on.',
              'Share the join link or invite codes (see the next section). When everyone is in, press **Close registration** or set the status to *Live*.',
            ] },
            { type: 'warn', text: 'Once players have joined, the entry type (player, pair or team) can no longer be changed.' },
          ],
        },
        {
          id: 'invites',
          title: 'Join links and invite codes',
          blocks: [
            { type: 'p', text: 'With **Open** registration there is one join link with a QR code in the *Registration* tab. Anyone who has it can sign up.' },
            { type: 'p', text: 'With **Invite only**, create **invite codes** with *New invite*. Each code has its own link and QR code; players can also type the code on the join page. The newest active code is shown with a large QR code.' },
            { type: 'list', items: [
              '**Max. uses**: the code stops working after that many players joined with it.',
              '**Expires**: never, or after 1, 7 or 30 days.',
              '**Turn off** a code at any time (and on again), or delete it. Players who already joined stay in.',
            ] },
            { type: 'tip', text: 'With open registration, the big screen shows *Scan to join* instead of the live page QR code. Invite codes are never shown on the big screen.' },
          ],
        },
        {
          id: 'joining',
          title: 'Joining as a player',
          blocks: [
            { type: 'steps', items: [
              'Open the join link or scan the QR code.',
              'Not signed in yet? Press **Create account** or **I have an account**. After signing in (also via the email link) you come back to the same page automatically.',
              'If asked, enter the **invite code**.',
              'You join with the **name from your profile** (for online tournaments also enter your gamer tag and platform) and press **Join**. For pairs and teams: create a team or join one.',
              'Done. The page now shows your entry and updates live, for example as soon as the organiser accepts you.',
            ] },
            { type: 'table', head: ['You see', 'What it means'], rows: [
              ['You\'re in!', 'You are registered and will be in the schedule.'],
              ['Waiting for the organiser', 'The organiser approves each entry and has not decided yet.'],
              ['Your team needs more players', 'Your team does not have enough players yet. Send your teammates the team link.'],
              ['Your entry was rejected', 'The organiser did not accept the entry. You cannot join this tournament again.'],
            ] },
            { type: 'p', text: 'While the tournament has not started, you can **edit** the team name (or your gamer tag) and **leave**. Once it is *Live*, your entry is fixed.' },
            { type: 'p', text: 'On the public page you see *You\'re registered as …* with a *Manage entry* button, and *My tournaments* lists the tournaments you joined under **Playing in**.' },
          ],
        },
        {
          id: 'teams',
          title: 'Teams and pairs',
          blocks: [
            { type: 'steps', items: [
              'The first player chooses **Create a team**, enters the team name and joins.',
              'They get a **team link** with a QR code. They send it to their teammates.',
              'Each teammate opens the team link, signs in with **their own account** and presses *Join*.',
              'The team is complete once it has enough players (a pair: 2; a team: the minimum the organiser set).',
            ] },
            { type: 'list', items: [
              'With **Show teams with free spots**, players can also pick a team from a list on the join page instead of needing its team link.',
              'A team never takes more players than the maximum. Every player can only be in one entry per tournament.',
              'Players can leave their team before the tournament starts. When the last player leaves, the team is deleted.',
            ] },
            { type: 'p', text: 'As organiser, open the players menu next to a team in the *Participants* tab to copy its team link, **move** a player to another team with a free spot, or **remove** a player. Removing the last player deletes the team.' },
          ],
        },
        {
          id: 'approval',
          title: 'Approving entries',
          blocks: [
            { type: 'p', text: 'With **Approve each entry** switched on, new entries wait for you. They appear in the *Participants* tab under **Waiting for approval**, and the tab shows a badge such as *+2*.' },
            { type: 'list', items: [
              '**Accept**: the entry is confirmed and becomes visible on the public page.',
              '**Reject**: the entry is refused. Rejected players cannot join again; use *Back to waiting* to undo, or delete the entry to let them try again.',
              'Entries waiting for approval or rejected are only visible to you and to the players of that entry.',
            ] },
            { type: 'warn', text: 'Schedules only use entries that are **confirmed and complete**. Entries waiting for approval and teams without enough players are left out; the *Schedule* tab tells you how many.' },
            { type: 'soon', text: 'Email invitations, sign-in with Google or Apple, and check-in on match day are coming soon.' },
          ],
        },
      ],
    },
    {
      id: 'formats',
      title: 'Tournament formats',
      icon: 'sitemap',
      sections: [
        {
          id: 'choose-format',
          title: 'Which format should I choose?',
          blocks: [
            { type: 'table', head: ['Situation', 'Good choice'], rows: [
              ['Everyone should play everyone, enough time', 'League / groups (one group)'],
              ['Many participants, limited time, still a fair ranking', 'Groups (several groups)'],
              ['Little time, a clear winner, exciting finals', 'Knockout'],
              ['Many players, few rounds, fair ranking (chess, card games, esports)', 'Swiss system'],
              ['Social padel, beach volleyball or doubles evening, individual ranking', 'Americano'],
              ['Like Americano, but with balanced matches as the evening goes on', 'Mexicano'],
            ] },
            { type: 'p', text: 'The formats offered depend on the sport; the most common one for the sport is preselected.' },
          ],
        },
        {
          id: 'round-robin',
          title: 'League / groups (round robin)',
          blocks: [
            { type: 'p', text: 'Every participant plays every other participant in their group. The standings decide the ranking.' },
            { type: 'p', text: '**Options**' },
            { type: 'list', items: [
              '**Number of groups**: 1 = one league. With more groups, participants are spread with a **snake draw** on seeding, so the strongest are in different groups.',
              '**Legs**: how many times everyone meets (1–4). With 2 legs, home and away are swapped in the second leg.',
              '**Qualifiers per group**: the top N of each group are marked with a dot in the standings.',
            ] },
            { type: 'example', title: 'Snake draw: 8 participants, 2 groups', lines: [
              'Group A: seeds 1, 4, 5, 8',
              'Group B: seeds 2, 3, 6, 7',
            ] },
            { type: 'p', text: '**How many matches?** Per group and leg: n × (n − 1) / 2 matches in n − 1 rounds (n rounds if n is odd; then one participant rests each round). 6 participants = 15 matches in 5 rounds; 10 participants = 45 matches in 9 rounds.' },
            { type: 'p', text: 'Nobody plays twice in the same round, and home and away games are balanced.' },
          ],
        },
        {
          id: 'knockout',
          title: 'Knockout (single elimination)',
          blocks: [
            { type: 'p', text: 'Lose once and you are out; the winner of each match moves on until the final.' },
            { type: 'list', items: [
              'The bracket is **seeded**: #1 plays the lowest seed, and #1 and #2 can only meet in the final.',
              'If the number of participants is not 4, 8, 16, 32, ... the **top seeds get a bye** and go straight into round 2. Bye matches are completed automatically.',
              'Option **Play-off for 3rd place**: the two semi-final losers play each other.',
              'Winners (and semi-final losers for 3rd place) are **moved into the next match automatically**.',
              'There are no draws: on a level score you choose the winner (penalties, extra time, ...).',
            ] },
            { type: 'example', title: '6 participants', lines: [
              'Bracket of 8 → seeds 1 and 2 get a bye',
              'Round 1: 4 vs 5, 3 vs 6',
              'Semi-finals: 1 vs winner 4/5, 2 vs winner 3/6',
              'Final (+ optional 3rd place)',
            ] },
            { type: 'p', text: 'Rounds are named automatically: … Quarter-finals, Semi-finals, Final.' },
          ],
        },
        {
          id: 'double-elimination',
          title: 'Double elimination',
          blocks: [
            { type: 'soon', text: 'Double elimination (you are out after two defeats; winners and losers bracket) is coming soon. It is already listed but cannot be selected yet.' },
          ],
        },
        {
          id: 'swiss',
          title: 'Swiss system',
          blocks: [
            { type: 'p', text: 'A fixed number of rounds in which players with a similar score meet, without anyone being eliminated. It gives a fair ranking with far fewer matches than a full league; it is the standard for chess.' },
            { type: 'list', items: [
              '**Round 1** pairs neighbours in the seeding: 1 vs 2, 3 vs 4, ...',
              'When **every match of the round is finished**, press **Draw next round** in the *Schedule* tab. The next round pairs players that are next to each other in the current standings, and **never the same pair twice**.',
              'With an odd number of players, the lowest-ranked player who has not had one yet sits out (bye).',
              'Set the **number of rounds** when creating the stage. A good rule: log₂ of the number of players, rounded up (8 players → 3 rounds, 16 → 4, 30 → 5).',
            ] },
            { type: 'warn', text: 'A bye currently gives no points. If your rules award a point for a bye, add it in your own final standings.' },
          ],
        },
        {
          id: 'americano',
          title: 'Americano (padel and doubles)',
          blocks: [
            { type: 'p', text: 'A social doubles format with an **individual ranking**. Enter the players individually (type *Player*). Every round, partners change so that **everyone partners everyone else exactly once**.' },
            { type: 'list', items: [
              'Needs a **multiple of 4 players**: 4, 8, 12, 16, ...',
              'With n players: n − 1 rounds, n / 4 matches (courts) per round, and everyone plays every round.',
              'Each match is played to an agreed number of points (often 16, 21 or 24). Enter the points of both pairs; a draw (e.g. 12–12) is allowed.',
              '**Ranking**: total points scored by each player (both partners get the pair\'s points), then point difference, then wins.',
            ] },
            { type: 'example', title: '8 players', lines: [
              '7 rounds × 2 courts = 14 matches',
              'Every player plays 7 matches with 7 different partners',
            ] },
          ],
        },
        {
          id: 'mexicano',
          title: 'Mexicano (padel and doubles)',
          blocks: [
            { type: 'p', text: 'Like Americano (individual players, points per match, individual ranking), but each round is drawn **from the current ranking**, so matches stay balanced.' },
            { type: 'list', items: [
              'Needs a **multiple of 4 players**.',
              'Players are grouped in fours by ranking: 1–4 on court 1, 5–8 on court 2, ... On each court **#1 + #4 play #2 + #3**.',
              'Round 1 uses the seeding. Shuffle the seeding first for a random start.',
              'When the round is finished, press **Draw next round**. Set the number of rounds when creating the stage.',
            ] },
          ],
        },
      ],
    },
    {
      id: 'rules',
      title: 'Sports, scoring and standings',
      icon: 'trophy',
      sections: [
        {
          id: 'sports',
          title: 'Supported sports',
          blocks: [
            { type: 'p', text: 'Each sport comes with defaults. Points can be changed when creating the tournament; the rest follows the sport.' },
            { type: 'generated', name: 'sports' },
            { type: 'p', text: 'Your sport is missing? Choose **Other**: it offers every format, scores with numbers and allows draws.' },
          ],
        },
        {
          id: 'scoring-kinds',
          title: 'How results are evaluated',
          blocks: [
            { type: 'list', items: [
              '**Score**: the side with the higher number wins; a level score is a draw if the sport allows draws. Goals, points, legs or maps count as "scored" in the standings.',
              '**Sets**: a set is won by the side with more games; a set with equal games is ignored. The match is won by the first side to win the majority of sets (2 in a best of 3). In the standings, sets count as "scored" and "conceded".',
              '**Win / draw / loss**: only the outcome counts (chess: 1 point for a win, ½ for a draw).',
            ] },
            { type: 'p', text: 'Americano and Mexicano always use points per match, whatever the sport.' },
          ],
        },
        {
          id: 'standings',
          title: 'Reading the standings',
          blocks: [
            { type: 'table', head: ['Column', 'Meaning'], rows: [
              ['#', 'Rank. Participants equal on every tiebreaker share a rank (1, 2, 2, 4).'],
              ['P', 'Matches played (finished only).'],
              ['W / D / L', 'Wins, draws, losses.'],
              ['Score', 'Scored : conceded (hidden on small screens).'],
              ['+/-', 'Difference.'],
              ['Pts', 'Points.'],
            ] },
            { type: 'p', text: 'Americano and Mexicano show *P*, *W* and **Points** (total points scored) instead. Only matches with a **final result** count; live scores do not.' },
          ],
        },
        {
          id: 'tiebreakers',
          title: 'Tiebreakers',
          blocks: [
            { type: 'p', text: 'When participants are level on points, the tiebreakers of the sport are applied in order until they are separated:' },
            { type: 'generated', name: 'tiebreakers' },
            { type: 'example', title: 'Head-to-head example (football)', lines: [
              'A and B both have 4 points; A has the better goal difference.',
              'B beat A in their match → B ranks above A, because head-to-head comes before difference.',
            ] },
          ],
        },
      ],
    },
    {
      id: 'live',
      title: 'Live and sharing',
      icon: 'broadcast',
      sections: [
        {
          id: 'realtime',
          title: 'How "live" works',
          blocks: [
            { type: 'p', text: 'Every open Tournue page is connected to the tournament. When anyone saves a score, adds a participant or creates a stage, **every open page updates within a second**: phones, the big screen and other organisers.' },
            { type: 'list', items: [
              'The **Live** badge shows the page is connected. *Connecting…* means it is reconnecting (e.g. after the phone was asleep); missed changes are loaded automatically.',
              '**"12 watching"** is the number of pages currently open on this tournament, organisers included.',
              'Several organisers can enter scores at the same time on different devices.',
            ] },
          ],
        },
        {
          id: 'share',
          title: 'Sharing with players and fans',
          blocks: [
            { type: 'p', text: 'In the **Share** tab you find the public link, a **QR code**, a copy button and buttons to open the live page and the big screen.' },
            { type: 'tip', text: 'Print the QR code and put it at the venue entrance or on each court. Fans scan it and follow every result without installing anything.' },
          ],
        },
        {
          id: 'public-page',
          title: 'The public live page',
          blocks: [
            { type: 'p', text: 'What players and fans see (no account needed):' },
            { type: 'list', items: [
              'Name, sport, venue, start time and description.',
              '**Live now**: all matches currently in progress.',
              'One tab per stage with **standings** per group and all **matches by round**, or the **bracket** for a knockout. The latest stage opens first.',
            ] },
          ],
        },
        {
          id: 'big-screen',
          title: 'Big screen mode',
          blocks: [
            { type: 'p', text: 'Made for a TV or projector at the venue: open **Share → Big screen**, or add **/screen** to the public link.' },
            { type: 'list', items: [
              'Shows the stage currently being played (the first one with unplayed matches).',
              'League and groups: **standings** next to **Up next** (live matches first) and the **latest results**.',
              'Knockout: the full **bracket**.',
              'A **QR code** in the corner so the audience can follow on their phones. While registration is open to everyone, it becomes *Scan to join*.',
              'Updates by itself; no need to touch it during the event.',
            ] },
            { type: 'tip', text: 'Press F11 (or use the browser\'s full-screen mode) to hide the browser bars.' },
          ],
        },
        {
          id: 'online',
          title: 'Online tournaments (EA FC, esports, chess)',
          blocks: [
            { type: 'p', text: 'Choose **Online** when creating the tournament and enter the platform (e.g. PS5, Xbox, PC, Discord). Share the link with the players; they report their results to you and you enter them.' },
            { type: 'soon', text: 'Players reporting their own results, confirmed by the opponent, is coming soon.' },
          ],
        },
      ],
    },
    {
      id: 'more',
      title: 'Settings and FAQ',
      icon: 'help',
      sections: [
        {
          id: 'language-theme',
          title: 'Language and theme',
          blocks: [
            { type: 'p', text: 'Choose the language (English, Deutsch, Português) and the theme (*System*, *Light* or *Dark*). *System* follows your device setting. Both choices are remembered on your device.' },
            { type: 'list', items: [
              '**Signed in**: click your avatar (top right) and open *Theme* or *Language*.',
              '**Not signed in**: on a computer, use the **sun/moon** (theme) and the **globe** (language) in the top bar; on a phone, open the menu (☰).',
            ] },
          ],
        },
        {
          id: 'faq',
          title: 'Frequently asked questions',
          blocks: [
            { type: 'table', head: ['Question', 'Answer'], rows: [
              ['I have an odd number of participants.', 'League and Swiss: one participant rests each round. Knockout: the top seeds get byes. Americano and Mexicano need a multiple of 4; add a substitute or use another format.'],
              ['A player arrived late.', 'Add them in *Participants*, then delete and recreate the stage. This deletes its results, so do it before scores are entered.'],
              ['A team withdraws during a league.', 'Enter its remaining matches as losses with your usual forfeit score (e.g. 0–3), or leave them unplayed.'],
              ['Can I play groups first and then a knockout?', 'You can create several stages, but a knockout from the group qualifiers is not automatic yet (coming soon).'],
              ['Can I set match times and courts?', 'Not yet; an automatic scheduler for courts and kick-off times is coming soon.'],
              ['Can I change the name or rules after creating?', 'Not in the app yet. Create a new tournament if something important is wrong.'],
              ['Does it work offline?', 'You need an internet connection to save scores. After a connection drop, the page reconnects and catches up automatically.'],
              ['Do viewers need an account or an app?', 'No. A browser and the link (or QR code) are enough.'],
              ['Can players sign up themselves?', 'Yes. In the *Registration* tab choose *Invite only* or *Open*, open registration and share the join link. See *Players and registration*.'],
            ] },
          ],
        },
        {
          id: 'coming-soon',
          title: 'Coming soon',
          blocks: [
            { type: 'list', items: [
              'Knockout stage from group qualifiers',
              'Double elimination',
              'Automatic schedule with courts / pitches and times',
              'Inviting admins and referees',
              'Check-in for participants on match day',
              'Email invitations and sign-in with Google / Apple',
              'Players reporting their own results (online tournaments)',
              'Editing tournament details and rules after creation',
              'Public tournament directory, organiser logo and colours',
              'Notifications ("your match is next on court 3")',
            ] },
          ],
        },
      ],
    },
  ],
}

export default en
