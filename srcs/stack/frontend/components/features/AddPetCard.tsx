import Link from 'next/link';
import Avatar from '@/components/ui/Avatar';
import { useTranslations } from 'next-intl';

export default function AddPetCard() {
  const t = useTranslations('Components.Features.AddPetCard');

  return (
    <Link
      href="/pet/create"
      className="flex aspect-[2/3] w-40 flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-brand p-4 text-brand text-sm transition hover:-translate-y-1 hover:bg-brand/10"
    >
      <Avatar src={undefined}></Avatar>
      <span className="text-center font-semibold">{t('addPet')}</span>
    </Link>
  );
}