// Every line here comes from README.md, docs/ and skills/. Change those first, then this file.
export const REPO = 'https://github.com/kuldeep-jadeja/claude-handoff-plugin';
const RAW = 'https://raw.githubusercontent.com/kuldeep-jadeja/claude-handoff-plugin/main';

export const INSTALL = [
  '/plugin marketplace add kuldeep-jadeja/claude-handoff-plugin',
  '/plugin install handoff@kuldeep-jadeja',
];

/** Marker colours, by the names in styles.css. */
export type Ink = 'y' | 'g' | 'p' | 'b';

/** The lines handoff keeps, in the order the note lists them. */
export const NOTE: { heading: string; line: string; ink: Ink }[] = [
  { heading: 'Goal', line: 'Sessions expire after 60 seconds instead of 60 minutes.', ink: 'y' },
  { heading: 'Done', line: 'src/auth/session.js: isExpired() now converts the TTL to milliseconds', ink: 'g' },
  { heading: 'Next steps', line: 'Add a test for a session that is 59 minutes old.', ink: 'p' },
  { heading: 'Decisions (and why)', line: 'Refresh-token logic left alone: the product team is redesigning it.', ink: 'b' },
];

/** The made-up chat. A number is the NOTE line that stands at that point. */
export const CHAT: (string | number)[] = [
  'Users say they get logged out all the time. Can you look? Sure. I’ll start with the auth folder and the session middleware. Reading src/auth/session.js, src/auth/token.js and the config. Three places set a lifetime, so let me check which one wins. The config says 60. The middleware passes it straight through. So the number is right and the unit is wrong:',
  0,
  'Oh. That explains the tickets from Tuesday. Should I search for other callers? Yes please. Found two. The admin panel has its own check and is fine. The worker never expires anything, which is another bug for another day. Let me try converting in the config first. No, that breaks the admin panel, it already expects seconds. Reverting. Converting inside the check instead, so every caller gets the same answer.',
  1,
  'Running the tests. 41 pass, 2 fail. Both failures are snapshots with an old date in them, not this change. Updating the snapshots. All pass. While I’m here the refresh code looks odd too, it renews on every request. Do you want me to tidy that up? Hold on, no.',
  3,
  'Good to know, I’ll stay out of it. Then the only thing missing is proof. There’s a test for an expired session and one for a brand new session, and nothing near the edge, which is exactly where this went wrong. So before you merge:',
  2,
  'Can you also check the staging logs? They only go back a day, but the pattern matches: a burst of logins every minute on the minute. Nice find. Do you want a summary for the ticket? Not yet, lunch first. This chat is getting long and slow, and I need the window for something else.',
];

/** The safety paragraph: plain text, and the phrases the marker goes over. */
export const SAFE: (string | { mark: string; ink: Ink })[] = [
  'It ',
  { mark: 'never writes down secrets', ink: 'y' },
  ': it names the environment variable instead of the password, key or token. Notes ',
  { mark: 'stay out of your commits', ink: 'g' },
  ', and your .gitignore is not touched. A note ',
  { mark: 'older than 14 days', ink: 'p' },
  ' is not loaded, so an old task never steers a new one. If it was ',
  { mark: 'saved on another branch', ink: 'b' },
  ', you hear that first. It costs ',
  { mark: 'about 116 tokens', ink: 'y' },
  ' per session, makes ',
  { mark: 'no network requests', ink: 'g' },
  ', and nothing leaves your machine.',
];

/** Found by id, so the guides repeat the same commands. */
export const TOOLS: { id: string; name: string; commands: string[]; note: string }[] = [
  {
    id: 'claude',
    name: 'Claude Code',
    commands: INSTALL,
    note: 'Run both inside Claude Code, then restart it so the hooks load.',
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    commands: [`agy plugin install ${REPO}`],
    note: 'Needs Antigravity CLI 1.4 or later, or the 2.x IDE or App. Start a new conversation afterwards.',
  },
  {
    id: 'kiro',
    name: 'Kiro',
    commands: [`curl -fsSL ${RAW}/kiro/install.sh | bash`, `curl -fsSL ${RAW}/kiro/install.sh | bash -s -- --project`],
    note: 'The first line installs the skills and the CLI hooks. The Kiro IDE reads hooks per project, so run the second one inside each project.',
  },
  {
    id: 'skill',
    name: 'Just the skill',
    commands: [
      'mkdir -p ~/.claude/skills/handoff',
      `curl -fsSL ${RAW}/skill/handoff/SKILL.md -o ~/.claude/skills/handoff/SKILL.md`,
    ],
    note: 'One file, no hooks and no Python. A new session then waits for you to say “resume”. For other tools, change the folder.',
  },
];

export const USES: { want: string; say: string; claude?: string; kiro?: string }[] = [
  { want: 'Save a handoff', say: '“I’m going to clear”', claude: '/handoff:handoff', kiro: '/handoff' },
  { want: 'Pick up where you stopped', say: 'Nothing. A new session loads it' },
  { want: 'Reload an older one', say: '“Resume”', claude: '/handoff:resume', kiro: '/handoff-resume' },
  { want: 'See them all', say: '“List my handoffs”', claude: '/handoff:list', kiro: '/handoff-list' },
];

export const QUESTIONS = [
  {
    q: 'What if I forget to save before I clear?',
    a: 'In the plugin, hooks keep a second file, AUTO.md: your branch, uncommitted files, recent commits and last prompts, with secrets redacted. The single-file skill has no hooks, so there you need to save first.',
  },
  {
    q: 'Does it work after /clear and compaction?',
    a: 'Yes. Claude Code loads the note again after a restart, after /clear and after a long conversation is compacted. Antigravity and Kiro load it when a new session starts.',
  },
  {
    q: 'Can I stop in one tool and pick up in another?',
    a: 'Yes. Claude Code, Antigravity and Kiro all read the same knowledge/handoffs/ folder in your project.',
  },
  {
    q: 'What happens to the old note?',
    a: 'A handoff on another topic moves to knowledge/handoffs/archive/ first. Nothing is ever deleted.',
  },
  {
    q: 'The new session doesn’t mention the handoff',
    a: 'Restart the tool after installing. Then check that knowledge/handoffs/CURRENT.md exists in the project you opened and is less than 14 days old, or say “resume”.',
  },
  {
    q: 'Nothing happens at all',
    a: 'The hooks need Python 3 on your PATH and stay silent without it. Run python3 --version to check.',
  },
  {
    q: 'I want my handoffs in the repo',
    a: 'Set HANDOFF_GIT_EXCLUDE=0 and delete the /knowledge/handoffs/ line from .git/info/exclude.',
  },
];

export const GUIDES = [
  { href: '/keep-context-after-clear/', name: 'Keep your context after /clear in Claude Code' },
  { href: '/claude-code-to-kiro/', name: 'Move a session from Claude Code to Kiro' },
];
