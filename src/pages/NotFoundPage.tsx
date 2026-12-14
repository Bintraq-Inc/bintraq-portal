import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/States';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { getRoleHomePage } from '@/utils/roleRouting';

export function NotFoundPage(): ReactElement {
  useDocumentTitle('Page not found');
  const navigate = useNavigate();
  const { user } = useAuth();
  return (
    <div className="rounded-[10px] border border-line-200 bg-surface">
      <EmptyState
        title="Page not found"
        description="This address does not match a page in the staff portal."
        action={
          <Button variant="primary" onClick={() => navigate(user ? getRoleHomePage(user.role) : '/login')}>
            Go to my home page
          </Button>
        }
      />
    </div>
  );
}
