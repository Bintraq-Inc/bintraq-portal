import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/States';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function NotFoundPage(): ReactElement {
  useDocumentTitle('Page not found');
  const navigate = useNavigate();
  return (
    <div className="rounded-[10px] border border-line-200 bg-surface">
      <EmptyState
        title="Page not found"
        description="This address does not match a page in the staff portal."
        action={
          <Button variant="primary" onClick={() => navigate('/admin/dashboard')}>
            Go to dashboard
          </Button>
        }
      />
    </div>
  );
}
