import { Suspense } from 'react';
import { AccountSpinner } from '@/components/account/AccountParts';
import SavedItemsClient from './SavedItemsClient';

export default function SavedItemsPage() {
  return (
    <Suspense fallback={<AccountSpinner />}>
      <SavedItemsClient />
    </Suspense>
  );
}
