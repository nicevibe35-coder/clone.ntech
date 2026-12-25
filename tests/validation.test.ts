import { describe, expect, it } from 'vitest';
import { avatarFileProblem, parseStackList, postSchema, resetPasswordSchema, signUpSchema, usernameSchema } from '@/lib/validation';

describe('usernameSchema', () => {
  it('lowercases and accepts valid usernames', () => {
    expect(usernameSchema.parse('Ada_99')).toBe('ada_99');
  });

  it('rejects short, long and symbol usernames', () => {
    expect(usernameSchema.safeParse('ab').success).toBe(false);
    expect(usernameSchema.safeParse('a'.repeat(31)).success).toBe(false);
    expect(usernameSchema.safeParse('ada!').success).toBe(false);
  });
});

describe('signUpSchema', () => {
  it('accepts a complete form', () => {
    const result = signUpSchema.safeParse({
      email: 'ada@example.com',
      password: 'longenough',
      username: 'ada',
      displayName: 'Ada',
    });
    expect(result.success).toBe(true);
  });

  it('rejects short passwords', () => {
    const result = signUpSchema.safeParse({
      email: 'ada@example.com',
      password: 'short',
      username: 'ada',
      displayName: 'Ada',
    });
    expect(result.success).toBe(false);
  });
});

describe('resetPasswordSchema', () => {
  it('requires matching passwords', () => {
    expect(resetPasswordSchema.safeParse({ password: 'abcdefgh', confirm: 'abcdefgi' }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: 'abcdefgh', confirm: 'abcdefgh' }).success).toBe(true);
  });
});

describe('postSchema', () => {
  it('requires a title and body and rejects oversized title or code', () => {
    expect(postSchema.safeParse({ title: '', body: 'hi', code: '' }).success).toBe(false);
    expect(postSchema.safeParse({ title: 'Title', body: '   ', code: '' }).success).toBe(false);
    expect(postSchema.safeParse({ title: 'x'.repeat(121), body: 'hi', code: '' }).success).toBe(false);
    expect(postSchema.safeParse({ title: 'Title', body: 'hi', code: 'x'.repeat(3001) }).success).toBe(false);
    expect(postSchema.safeParse({ title: ' Title ', body: 'hi', code: '' }).data).toEqual({ title: 'Title', body: 'hi', code: '' });
  });
});

describe('parseStackList', () => {
  it('splits, trims and drops empty items', () => {
    expect(parseStackList(' React, , Next.js ,')).toEqual(['React', 'Next.js']);
  });
});

describe('avatarFileProblem', () => {
  it('rejects wrong types and oversized files', () => {
    const gif = new File(['x'], 'a.gif', { type: 'image/gif' });
    const big = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'a.png', { type: 'image/png' });
    const ok = new File(['x'], 'a.png', { type: 'image/png' });
    expect(avatarFileProblem(gif)).not.toBeNull();
    expect(avatarFileProblem(big)).not.toBeNull();
    expect(avatarFileProblem(ok)).toBeNull();
  });
});
