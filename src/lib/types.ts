// Row shapes returned by queries. Kept in one place so features share one definition.

export type Role = 'member' | 'moderator' | 'admin';
export type ContentStatus = 'draft' | 'published' | 'archived';
export type ProjectStatus = 'open' | 'closed';
export type JoinStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';
export type ReportStatus = 'open' | 'resolved' | 'dismissed';
export type ReportKind = 'post' | 'comment' | 'project';
export type ExerciseLanguage = 'html' | 'css' | 'javascript';

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  website: string | null;
  avatar_path: string | null;
  role: Role;
  created_at: string;
}

export interface Track {
  id: string;
  slug: string;
  title: string;
  summary: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  position: number;
  status: ContentStatus;
}

export interface Lesson {
  id: string;
  track_id: string;
  slug: string;
  title: string;
  body_md: string;
  minutes: number;
  position: number;
  status: ContentStatus;
}

export type PracticeCheck =
  | { kind: 'html_contains'; selector: string; text?: string }
  | { kind: 'css_rule'; selector: string; property: string; value: string }
  | { kind: 'js_output'; expected: string }
  | Record<string, never>;

export interface Exercise {
  id: string;
  lesson_id: string;
  title: string;
  prompt_md: string;
  starter_code: string;
  language: ExerciseLanguage;
  position: number;
  practice_check: PracticeCheck;
}

export interface AuthorRef {
  id: string;
  username: string;
  display_name: string;
  avatar_path: string | null;
}

export interface Post {
  id: string;
  author_id: string;
  title: string;
  body: string;
  code: string | null;
  hidden: boolean;
  created_at: string;
  author: AuthorRef | null;
  like_count: number;
  liked_by_me: boolean;
}

export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  body: string;
  hidden: boolean;
  created_at: string;
  author: AuthorRef | null;
}

export interface Project {
  id: string;
  owner_id: string;
  title: string;
  summary: string;
  stack: string[];
  status: ProjectStatus;
  hidden: boolean;
  created_at: string;
  owner: AuthorRef | null;
}

export interface JoinRequest {
  id: string;
  project_id: string;
  user_id: string;
  message: string;
  status: JoinStatus;
  created_at: string;
  requester: AuthorRef | null;
}

export interface Report {
  id: string;
  reporter_id: string | null;
  post_id: string | null;
  comment_id: string | null;
  project_id: string | null;
  reason: string;
  status: ReportStatus;
  created_at: string;
}

export interface AuditEntry {
  id: number;
  actor_id: string | null;
  action: string;
  target_type: string;
  target_id: string;
  created_at: string;
}
