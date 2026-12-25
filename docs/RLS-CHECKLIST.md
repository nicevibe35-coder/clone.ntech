# Manual RLS and security checklist

The automated tests cover pure logic (validation, practice checks, consent parsing). Row Level Security
needs a real Postgres/Supabase database, so run these checks by hand in a **development** Supabase project
after running `database/supabase-schema-and-rls.sql`.

Use two test accounts (A and B) and one moderator and one admin account.

## Anonymous visitor
- [ ] `select * from profiles` returns rows only with public columns in the app (no email anywhere in the UI).
- [ ] Inserting into `posts`, `projects`, `comments`, `reports` fails.
- [ ] Reading `exercise_checks` returns nothing (no policies, privileges revoked).
- [ ] Reading an unpublished lesson returns nothing.

## Member A
- [ ] Can insert a post as self; cannot insert a post with `author_id` = B's id.
- [ ] Can edit and delete own post; cannot edit B's post.
- [ ] Cannot change `hidden` on own post (trigger should refuse).
- [ ] Cannot change `role` on own profile with a direct update (trigger should refuse).
- [ ] Cannot call `set_member_role` (returns not-admin error).
- [ ] Hidden posts by others do not appear in `posts` results.
- [ ] Can create a join request on an open project not owned by A; cannot create one for own project.
- [ ] Cannot accept own join request; project owner B can accept it.
- [ ] Can upload an avatar only into folder named with A's user id; upload into B's folder fails.

## Moderator
- [ ] Can see and hide any post; cannot delete other people's posts (unless policy allows, confirm).
- [ ] Can update report status; cannot read `audit_log`.

## Admin
- [ ] Can change another member's role through `set_member_role`.
- [ ] Cannot demote the last admin (expect error).
- [ ] Role change writes a row to `audit_log`.
- [ ] Can read `audit_log`.

## Auth
- [ ] Sign-up sends an email (or auto-confirms if you turned confirmation off; record which).
- [ ] Wrong password and unknown email give the same message.
- [ ] `/profile`, `/projects/new`, `/admin` redirect to `/sign-in?next=...` when signed out.
- [ ] `next=https://evil.example` and `next=//evil.example` are not followed after sign-in.
