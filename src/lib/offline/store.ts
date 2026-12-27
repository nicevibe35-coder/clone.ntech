export type OfflineRow = Record<string, unknown>;
export type OfflineTables = Record<string, OfflineRow[]>;

const demoUserId = '11111111-1111-4111-8111-111111111111';
const memberId = '22222222-2222-4222-8222-222222222222';
const secondMemberId = '33333333-3333-4333-8333-333333333333';
const htmlTrackId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const jsTrackId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const gitTrackId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

const initialTables: OfflineTables = {
  profiles: [
    {
      id: demoUserId,
      username: 'demo',
      display_name: 'Demo Learner',
      bio: 'Exploring web development with the N-Tech offline demo.',
      website: null,
      avatar_path: null,
      role: 'admin',
      email: 'demo@ntech.local',
      created_at: '2025-01-10T10:00:00.000Z',
    },
    {
      id: memberId,
      username: 'alex_codes',
      display_name: 'Alex Morgan',
      bio: 'Learning the fundamentals and building small projects.',
      website: null,
      avatar_path: null,
      role: 'member',
      created_at: '2025-01-12T10:00:00.000Z',
    },
    {
      id: secondMemberId,
      username: 'jordan_dev',
      display_name: 'Jordan Lee',
      bio: 'Interested in accessible, friendly web experiences.',
      website: null,
      avatar_path: null,
      role: 'member',
      created_at: '2025-01-14T10:00:00.000Z',
    },
  ],
  tracks: [
    { id: htmlTrackId, slug: 'html-css', title: 'HTML and CSS', summary: 'Build the structure and visual style of web pages.', level: 'beginner', position: 1, status: 'published' },
    { id: jsTrackId, slug: 'javascript', title: 'JavaScript basics', summary: 'Make pages interactive with variables, functions and events.', level: 'beginner', position: 2, status: 'published' },
    { id: gitTrackId, slug: 'git-github', title: 'Git and GitHub', summary: 'Track your work and collaborate with confidence.', level: 'beginner', position: 3, status: 'published' },
  ],
  lessons: [
    { id: 'a1000000-0000-4000-8000-000000000001', track_id: htmlTrackId, slug: 'your-first-page', title: 'Your first web page', body_md: 'HTML gives a page its structure. Start with a clear heading, a short paragraph, and meaningful links.\n\nUse elements to describe what each part of the page means, rather than choosing them only for their appearance.', minutes: 8, position: 1, status: 'published' },
    { id: 'a1000000-0000-4000-8000-000000000002', track_id: htmlTrackId, slug: 'style-with-css', title: 'Style with CSS', body_md: 'CSS controls how your page looks. A rule combines a selector with declarations for properties such as color, spacing, and font size.\n\nSmall, consistent spacing choices make pages easier to read.', minutes: 10, position: 2, status: 'published' },
    { id: 'b1000000-0000-4000-8000-000000000001', track_id: jsTrackId, slug: 'values-and-variables', title: 'Values and variables', body_md: 'JavaScript stores information in values. Use const for a value that will not be reassigned, and let when it needs to change.\n\nStrings, numbers, and booleans are useful building blocks for interactive pages.', minutes: 9, position: 1, status: 'published' },
    { id: 'b1000000-0000-4000-8000-000000000002', track_id: jsTrackId, slug: 'functions', title: 'Write your first function', body_md: 'A function groups instructions under a name. You can call it whenever you need those instructions to run.\n\nFunctions can accept inputs and return a result.', minutes: 10, position: 2, status: 'published' },
    { id: 'c1000000-0000-4000-8000-000000000001', track_id: gitTrackId, slug: 'track-your-work', title: 'Track your work with Git', body_md: 'Git records snapshots of your project so you can understand how it changed over time.\n\nA useful commit is small, focused, and has a message that explains the change.', minutes: 8, position: 1, status: 'published' },
    { id: 'c1000000-0000-4000-8000-000000000002', track_id: gitTrackId, slug: 'share-with-github', title: 'Share work with GitHub', body_md: 'GitHub hosts Git repositories and gives a team a place to review changes.\n\nBranches let you work on an idea without changing the main version until you are ready.', minutes: 9, position: 2, status: 'published' },
  ],
  exercises: [
    { id: 'a2000000-0000-4000-8000-000000000001', lesson_id: 'a1000000-0000-4000-8000-000000000001', title: 'Add a welcome message', prompt_md: 'Create a page heading and a paragraph that welcomes visitors.', starter_code: '<h1>Welcome</h1>\n<p>Start building your first page.</p>', language: 'html', position: 1, practice_check: { kind: 'html_contains', selector: 'h1', text: 'Welcome' } },
    { id: 'a2000000-0000-4000-8000-000000000002', lesson_id: 'a1000000-0000-4000-8000-000000000002', title: 'Choose a heading color', prompt_md: 'Write a CSS rule that makes the page heading blue.', starter_code: 'h1 {\n  color: blue;\n}', language: 'css', position: 1, practice_check: { kind: 'css_rule', selector: 'h1', property: 'color', value: 'blue' } },
    { id: 'b2000000-0000-4000-8000-000000000001', lesson_id: 'b1000000-0000-4000-8000-000000000001', title: 'Create a greeting', prompt_md: 'Create a greeting variable and print it to the output.', starter_code: "const greeting = 'Hello, learner!';\nconsole.log(greeting);", language: 'javascript', position: 1, practice_check: { kind: 'js_output', expected: 'Hello, learner!' } },
  ],
  lesson_progress: [],
  projects: [
    { id: 'd1000000-0000-4000-8000-000000000001', owner_id: memberId, title: 'A welcoming learner dashboard', summary: 'A simple dashboard that helps new developers keep track of what they are learning and celebrate small wins.', stack: ['HTML', 'CSS', 'JavaScript'], status: 'open', hidden: false, created_at: '2025-02-06T12:00:00.000Z' },
    { id: 'd1000000-0000-4000-8000-000000000002', owner_id: demoUserId, title: 'Local-first portfolio page', summary: 'A lightweight portfolio concept that loads quickly and keeps its content available without a remote service.', stack: ['Next.js', 'TypeScript'], status: 'open', hidden: false, created_at: '2025-02-03T12:00:00.000Z' },
  ],
  join_requests: [
    { id: 'd2000000-0000-4000-8000-000000000001', project_id: 'd1000000-0000-4000-8000-000000000002', user_id: secondMemberId, message: 'I would love to help with the layout and accessibility review.', status: 'pending', created_at: '2025-02-08T12:00:00.000Z' },
  ],
  posts: [
    { id: 'e1000000-0000-4000-8000-000000000001', author_id: memberId, title: 'My first page is taking shape', body: 'I finished the first HTML lesson and made a small welcome page. The practice editor is a nice way to try ideas without setting up anything else.', code: '<h1>Hello, world!</h1>', hidden: false, created_at: '2025-02-07T12:00:00.000Z' },
    { id: 'e1000000-0000-4000-8000-000000000002', author_id: secondMemberId, title: 'What are you building this week?', body: 'I am practicing CSS layouts. Share a small goal you are working toward so we can cheer each other on.', code: null, hidden: false, created_at: '2025-02-05T12:00:00.000Z' },
  ],
  comments: [
    { id: 'e2000000-0000-4000-8000-000000000001', post_id: 'e1000000-0000-4000-8000-000000000001', author_id: secondMemberId, body: 'Nice work! Keeping the first page simple makes it easy to build on.', hidden: false, created_at: '2025-02-07T13:00:00.000Z' },
  ],
  post_likes: [
    { id: 'e3000000-0000-4000-8000-000000000001', post_id: 'e1000000-0000-4000-8000-000000000001', user_id: secondMemberId },
  ],
  reports: [
    { id: 'e4000000-0000-4000-8000-000000000001', reporter_id: memberId, post_id: 'e1000000-0000-4000-8000-000000000002', comment_id: null, project_id: null, reason: 'Demo moderation item: review this sample report, then resolve or dismiss it.', status: 'open', created_at: '2025-02-08T14:00:00.000Z' },
  ],
  audit_log: [
    { id: 1, action: 'offline_demo_started', target_type: 'workspace', target_id: 'local', created_at: '2025-02-01T12:00:00.000Z' },
  ],
};

const globalStore = globalThis as typeof globalThis & { __ntechOfflineTables?: OfflineTables };

export const offlineTables = (globalStore.__ntechOfflineTables ??= initialTables);
export const offlineDemoUserId = demoUserId;

export function resetOfflineTables(): void {
  globalStore.__ntechOfflineTables = structuredClone(initialTables);
}

export function addOfflineProfile(profile: OfflineRow): void {
  (offlineTables.profiles ??= []).push(profile);
}
