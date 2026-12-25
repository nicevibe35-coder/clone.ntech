import { Notice } from '@/components/ui/Alert';

// Every legal page carries this. The text is a starting draft, not legal advice or a certified policy.
export function DraftNotice() {
  return (
    <Notice tone="strong">
      <strong>Draft.</strong> This page is a starting draft and has not been reviewed by a qualified legal professional. It must be reviewed and adapted before the site is used with real members.
    </Notice>
  );
}
