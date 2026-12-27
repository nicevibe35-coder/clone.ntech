import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { requireRole } from '@/lib/auth';
import { createOfflineServerClient } from '@/lib/offline/client';
import { setMemberRoleAction } from '@/features/admin/actions';

export const metadata: Metadata = { title: 'Members' };

export default async function MembersPage() {
  await requireRole(['admin'], '/admin/members');
  const supabase = await createOfflineServerClient();
  const { data: members, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, role')
    .order('username', { ascending: true })
    .limit(100);
  if (error) throw new Error(`members: ${error.message}`);

  return (
    <Container>
      <Link href="/admin" className="text-sm underline">← Moderation</Link>
      <h1 className="mt-4 text-3xl font-bold">Members</h1>
      <p className="mt-2 max-w-2xl text-neutral-700">Changing a role takes effect immediately and is recorded in the audit log. The last admin cannot be demoted.</p>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-black">
              <th scope="col" className="py-2 pr-4">Member</th>
              <th scope="col" className="py-2 pr-4">Role</th>
              <th scope="col" className="py-2">Change role</th>
            </tr>
          </thead>
          <tbody>
            {((members ?? []) as { id: string; username: string; display_name: string; role: string }[]).map((member) => (
              <tr key={member.id} className="border-b border-neutral-200 align-middle">
                <td className="py-3 pr-4">
                  <span className="font-semibold">{member.display_name}</span>{' '}
                  <span className="text-neutral-600">@{member.username}</span>
                </td>
                <td className="py-3 pr-4 capitalize">{member.role}</td>
                <td className="py-3">
                  <form action={setMemberRoleAction} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="memberId" value={member.id} />
                    <label htmlFor={`role-${member.id}`} className="sr-only">Role for {member.username}</label>
                    <select id={`role-${member.id}`} name="role" defaultValue={member.role} className="min-h-11 rounded-md border border-neutral-400 bg-white px-3">
                      <option value="member">Member</option>
                      <option value="moderator">Moderator</option>
                      <option value="admin">Admin</option>
                    </select>
                    <Button type="submit" variant="secondary">Save</Button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Container>
  );
}
