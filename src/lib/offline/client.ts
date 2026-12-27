import 'server-only';
import { cookies } from 'next/headers';
import { addOfflineProfile, offlineDemoUserId, offlineTables, type OfflineRow } from './store';

type OfflineError = { message: string; code?: string };
type OfflineResult = { data: OfflineRow | OfflineRow[] | null; error: OfflineError | null };
type Filter = { column: string; values: unknown[]; operator: 'eq' | 'in' };

const cookieNames = {
  signedOut: 'ntech-offline-signed-out',
  userId: 'ntech-offline-user-id',
  email: 'ntech-offline-user-email',
} as const;

const fileStore = globalThis as typeof globalThis & { __ntechOfflineFiles?: Map<string, { type: string; data: string }> };
const offlineFiles = (fileStore.__ntechOfflineFiles ??= new Map());

function tableRows(name: string): OfflineRow[] {
  return (offlineTables[name] ??= []);
}

export async function createOfflineServerClient() {
  const cookieStore = await cookies();

  return {
    from(table: string) {
      return new OfflineQuery(table);
    },
    async rpc(name: string, args: OfflineRow) {
      if (name === 'set_member_role') {
        const profile = tableRows('profiles').find((row) => row.id === args.target_id);
        if (profile) {
          profile.role = args.new_role;
          tableRows('audit_log').push({
            id: Date.now(),
            action: 'member_role_changed',
            target_type: 'profile',
            target_id: String(args.target_id),
            created_at: new Date().toISOString(),
          });
        }
      }
      return { data: null, error: null };
    },
    auth: {
      async getUser() {
        if (cookieStore.get(cookieNames.signedOut)?.value === 'yes') {
          return { data: { user: null }, error: null };
        }
        const id = cookieStore.get(cookieNames.userId)?.value ?? offlineDemoUserId;
        return {
          data: {
            user: {
              id,
              email: cookieStore.get(cookieNames.email)?.value ?? 'demo@ntech.local',
            },
          },
          error: null,
        };
      },
      async signUp({
        email,
        options,
      }: {
        email: string;
        password: string;
        options?: { data?: OfflineRow; emailRedirectTo?: string };
      }): Promise<{ data: { user: { id: string; email: string }; session: { access_token: string } }; error: OfflineError | null }> {
        const id = crypto.randomUUID();
        const profile = {
          id,
          username: String(options?.data?.username ?? `learner_${id.slice(0, 8)}`),
          display_name: String(options?.data?.display_name ?? 'Offline Learner'),
          bio: '',
          website: null,
          avatar_path: null,
          role: 'member',
          email,
          created_at: new Date().toISOString(),
        };
        addOfflineProfile(profile);
        cookieStore.delete(cookieNames.signedOut);
        cookieStore.set(cookieNames.userId, id, { httpOnly: true, sameSite: 'lax', path: '/' });
        cookieStore.set(cookieNames.email, email, { httpOnly: true, sameSite: 'lax', path: '/' });
        return { data: { user: { id, email }, session: { access_token: 'offline-demo-session' } }, error: null };
      },
      async signInWithPassword({ email }: { email: string; password: string }): Promise<{ data: { user: { id: string; email: string } }; error: OfflineError | null }> {
        const profile = tableRows('profiles').find((row) => row.email === email);
        if (!profile) {
          return { data: { user: { id: '', email } }, error: { message: 'Email or password is incorrect.' } };
        }
        cookieStore.delete(cookieNames.signedOut);
        cookieStore.set(cookieNames.userId, String(profile.id), { httpOnly: true, sameSite: 'lax', path: '/' });
        cookieStore.set(cookieNames.email, email, { httpOnly: true, sameSite: 'lax', path: '/' });
        return { data: { user: { id: offlineDemoUserId, email } }, error: null };
      },
      async signOut(): Promise<{ error: OfflineError | null }> {
        cookieStore.set(cookieNames.signedOut, 'yes', { httpOnly: true, sameSite: 'lax', path: '/' });
        cookieStore.delete(cookieNames.userId);
        cookieStore.delete(cookieNames.email);
        return { error: null };
      },
      async resetPasswordForEmail(_email: string, _options?: { redirectTo?: string }): Promise<{ data: OfflineRow; error: OfflineError | null }> {
        void _email;
        void _options;
        return { data: {}, error: null };
      },
      async updateUser(_attributes: { password?: string }): Promise<{ data: OfflineRow; error: OfflineError | null }> {
        void _attributes;
        return { data: {}, error: null };
      },
      async exchangeCodeForSession(_code: string): Promise<{ data: OfflineRow; error: OfflineError | null }> {
        void _code;
        cookieStore.delete(cookieNames.signedOut);
        cookieStore.set(cookieNames.userId, offlineDemoUserId, { httpOnly: true, sameSite: 'lax', path: '/' });
        return { data: {}, error: null };
      },
    },
    storage: {
      from(bucket: string) {
        return {
          async upload(path: string, file: File, options?: { contentType?: string; upsert?: boolean }) {
            void options;
            offlineFiles.set(`${bucket}/${path}`, {
              type: file.type,
              data: Buffer.from(await file.arrayBuffer()).toString('base64'),
            });
            return { data: { path }, error: null };
          },
          async remove(paths: string[]) {
            for (const path of paths) offlineFiles.delete(`${bucket}/${path}`);
            return { data: paths.map((path) => ({ name: path })), error: null };
          },
          getPublicUrl(path: string) {
            const file = offlineFiles.get(`${bucket}/${path}`);
            return { data: { publicUrl: file ? `data:${file.type};base64,${file.data}` : '' } };
          },
        };
      },
    },
  };
}

class OfflineQuery implements PromiseLike<OfflineResult> {
  private operation: 'select' | 'insert' | 'update' | 'delete' | 'upsert' = 'select';
  private selection = '*';
  private payload: OfflineRow[] = [];
  private filters: Filter[] = [];
  private sort: { column: string; ascending: boolean }[] = [];
  private maxRows: number | undefined;
  private rowRange: [number, number] | undefined;
  private oneRow = false;
  private conflicts: string[] = [];
  private result: OfflineResult | undefined;

  constructor(private readonly table: string) {}

  select(columns = '*'): this {
    this.selection = columns;
    return this;
  }

  insert(values: OfflineRow | OfflineRow[]): this {
    this.operation = 'insert';
    this.payload = Array.isArray(values) ? values : [values];
    return this;
  }

  update(values: OfflineRow): this {
    this.operation = 'update';
    this.payload = [values];
    return this;
  }

  delete(): this {
    this.operation = 'delete';
    return this;
  }

  upsert(values: OfflineRow | OfflineRow[], options?: { onConflict?: string; ignoreDuplicates?: boolean }): this {
    this.operation = 'upsert';
    this.payload = Array.isArray(values) ? values : [values];
    this.conflicts = options?.onConflict?.split(',').map((field) => field.trim()) ?? ['id'];
    return this;
  }

  eq(column: string, value: unknown): this {
    this.filters.push({ column, values: [value], operator: 'eq' });
    return this;
  }

  in(column: string, values: unknown[]): this {
    this.filters.push({ column, values, operator: 'in' });
    return this;
  }

  order(column: string, options?: { ascending?: boolean }): this {
    this.sort.push({ column, ascending: options?.ascending ?? true });
    return this;
  }

  limit(count: number): this {
    this.maxRows = count;
    return this;
  }

  range(from: number, to: number): this {
    this.rowRange = [from, to];
    return this;
  }

  maybeSingle(): this {
    this.oneRow = true;
    return this;
  }

  single(): this {
    this.oneRow = true;
    return this;
  }

  then<TResult1 = OfflineResult, TResult2 = never>(
    onfulfilled?: ((value: OfflineResult) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return Promise.resolve(this.execute()).then(onfulfilled, onrejected);
  }

  private execute(): OfflineResult {
    if (this.result) return this.result;
    const rows = tableRows(this.table);
    const matches = (row: OfflineRow) =>
      this.filters.every(({ column, values, operator }) =>
        operator === 'eq' ? row[column] === values[0] : values.includes(row[column]),
      );

    if (this.operation === 'insert' || this.operation === 'upsert') {
      const changed: OfflineRow[] = [];
      for (const value of this.payload) {
        const existing = this.operation === 'upsert'
          ? rows.find((row) => this.conflicts.every((column) => row[column] === value[column]))
          : undefined;
        if (existing) {
          Object.assign(existing, value);
          changed.push(existing);
        } else {
          const row = {
            id: value.id ?? crypto.randomUUID(),
            created_at: value.created_at ?? new Date().toISOString(),
            ...value,
          };
          rows.push(row);
          changed.push(row);
        }
      }
      const result: OfflineResult = {
        data: this.oneRow ? (this.project(changed[0] ?? null) as OfflineRow | null) : changed,
        error: null,
      };
      this.result = result;
      return result;
    }

    const matched = rows.filter(matches);
    if (this.operation === 'update') {
      for (const row of matched) Object.assign(row, this.payload[0]);
      const result: OfflineResult = {
        data: this.oneRow ? (this.project(matched[0] ?? null) as OfflineRow | null) : matched,
        error: null,
      };
      this.result = result;
      return result;
    }
    if (this.operation === 'delete') {
      const selected = new Set(matched);
      offlineTables[this.table] = rows.filter((row) => !selected.has(row));
      this.result = { data: null, error: null };
      return this.result;
    }

    let visible = matched;
    if (['posts', 'projects', 'comments'].includes(this.table)) {
      visible = visible.filter((row) => row.hidden !== true);
    }
    for (const { column, ascending } of this.sort) {
      visible = [...visible].sort((left, right) => {
        const a = left[column];
        const b = right[column];
        const comparison = a === b ? 0 : a == null ? -1 : b == null ? 1 : a < b ? -1 : 1;
        return ascending ? comparison : -comparison;
      });
    }
    if (this.rowRange) visible = visible.slice(this.rowRange[0], this.rowRange[1] + 1);
    if (this.maxRows !== undefined) visible = visible.slice(0, this.maxRows);
    const data = visible.map((row) => this.project(row)).filter((row): row is OfflineRow => row !== null);
    const result: OfflineResult = { data: this.oneRow ? data[0] ?? null : data, error: null };
    this.result = result;
    return result;
  }

  private project(row: OfflineRow | null): OfflineRow | null {
    if (!row || this.selection === '*') return row;
    const result: OfflineRow = {};
    const fields = this.selection.split(/,(?![^()]*\))/).map((field) => field.trim());
    for (const field of fields) {
      const relation = /^(\w+):profiles![^(]+\(([^)]+)\)$/.exec(field);
      if (relation) {
        const alias = relation[1];
        const columns = relation[2];
        if (!alias || !columns) continue;
        const foreignKey = this.table === 'projects'
          ? 'owner_id'
          : this.table === 'join_requests'
            ? 'user_id'
            : this.table === 'posts' || this.table === 'comments'
              ? 'author_id'
              : '';
        const profile = tableRows('profiles').find((item) => item.id === row[foreignKey]);
        result[alias] = profile
          ? Object.fromEntries(columns.split(',').map((column) => column.trim()).filter((column) => column in profile).map((column) => [column, profile[column]]))
          : null;
      } else if (field in row) {
        result[field] = row[field];
      }
    }
    return result;
  }
}
