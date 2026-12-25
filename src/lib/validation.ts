// Server-side validation. Every Server Action parses its input with one of these schemas.
import { z } from 'zod';
import { limits } from './config';

const uuid = z.string().uuid('Invalid id');

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,30}$/, 'Use 3 to 30 letters, numbers or underscores');

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Enter a valid email address')
  .max(254, 'Email is too long');

export const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(72, 'Use at most 72 characters');

export const displayNameSchema = z.string().trim().min(1, 'Enter a name').max(60, 'Use at most 60 characters');

export const websiteSchema = z
  .string()
  .trim()
  .max(300, 'Use at most 300 characters')
  .refine((value) => value === '' || /^https?:\/\/\S+$/.test(value), 'Start with http:// or https://');

export const signUpSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  username: usernameSchema,
  displayName: displayNameSchema,
});

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password').max(72),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((data) => data.password === data.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  });

export const profileSchema = z.object({
  displayName: displayNameSchema,
  bio: z.string().trim().max(500, 'Use at most 500 characters'),
  website: websiteSchema,
});

export const postSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title').max(limits.postTitle, `Use at most ${limits.postTitle} characters`),
  body: z.string().trim().min(1, 'Write something first').max(limits.postBody, `Use at most ${limits.postBody} characters`),
  code: z.string().max(limits.postCode, `Code must be at most ${limits.postCode} characters`),
});

export const commentSchema = z.object({
  postId: uuid,
  body: z.string().trim().min(1, 'Write something first').max(limits.commentBody, `Use at most ${limits.commentBody} characters`),
});

export const projectSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title').max(limits.projectTitle),
  summary: z.string().trim().min(1, 'Describe the project').max(limits.projectSummary),
  stack: z
    .array(z.string().trim().min(1).max(30))
    .max(limits.projectStackItems, `Use at most ${limits.projectStackItems} technologies`),
});

export const joinRequestSchema = z.object({
  projectId: uuid,
  message: z.string().trim().max(limits.joinMessage),
});

export const reportSchema = z.object({
  kind: z.enum(['post', 'comment', 'project']),
  targetId: uuid,
  reason: z.string().trim().min(1, 'Tell us why').max(limits.reportReason),
});

export const roleChangeSchema = z.object({
  memberId: uuid,
  role: z.enum(['member', 'moderator', 'admin']),
});

// Parse a comma-separated tech list from a text input.
export function parseStackList(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function avatarFileProblem(file: File): string | null {
  if (!(limits.avatarTypes as readonly string[]).includes(file.type)) {
    return 'Upload a PNG, JPEG or WebP image';
  }
  if (file.size > limits.avatarBytes) {
    return 'Images must be 2 MB or smaller';
  }
  return null;
}

export function flattenErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
