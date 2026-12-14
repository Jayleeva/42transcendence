'use client';

import Button from '@/components/ui/Button';
import { useTranslations } from 'next-intl';

type LoadMoreProps = {
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
};

export default function LoadMore({
  hasMore,
  isLoading,
  onLoadMore,
}: LoadMoreProps) {
  const t = useTranslations('Components.Ui.LoadMore');

  if (!hasMore) return null;

  return (
    <div className="flex justify-center py-2">
      <Button
        variant="outline"
        onClick={onLoadMore}
        disabled={isLoading}
      >
        {isLoading ? t('Loading') : t('showMore')}
      </Button>
    </div>
  );
}
