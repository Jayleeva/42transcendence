// Pet Card 

import Link from 'next/link';
import Avatar from '@/components/ui/Avatar';
import { useLocale, useTranslations } from 'next-intl';

type PetCardProps = {
  id: string | number;
  type: string;
  race?: string | null;
  birthDate?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  isOwner: boolean;
  ownerID: string | null;
  ownerUsername: string | null;
};

export default function PetCard({
  id,
  type,
  race,
  birthDate,
  avatarUrl,
  bio,
  isOwner,
  ownerID,
  ownerUsername,
}: PetCardProps) {
  const t = useTranslations('Components.Features.PetCard');
  const tPetTypes = useTranslations('Lib.PetTypes');
  const locale = useLocale();

  const typeLabel = tPetTypes.has(type) ? tPetTypes(type) : type;
  const date = birthDate
    ? new Date(birthDate.split('T')[0]).toLocaleDateString(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : null;
  const ownerProfileLink = `/users/${ownerID}`;

  return (
 <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-4 sm:gap-6 w-full max-w-2xl bg-white border-brand border-3 rounded-2xl p-4 sm:p-6 shadow-sm">
  <div className="flex justify-center shrink-0">
        <Avatar src={avatarUrl} alt={typeLabel} />
      </div>

      <div className="flex flex-1 flex-col items-center sm:items-start gap-2 text-sm text-slate-600 w-full min-w-0">
        <p className="font-semibold text-black">{typeLabel}</p>
        {race && <p><span className="font-bold text-black">{t('race')}</span> {race}</p>}
        {birthDate && <p><span className="font-bold text-black">{t('birthDate')}</span> {date}</p>}
        {bio && <p className="w-full break-words"><span className="font-bold text-black">{t('bio')}</span> {bio}</p>}
        {ownerID && <p><span className="font-bold text-black">{t('ownerProfile')} </span>
          <Link href={ownerProfileLink} className="underline">
            {ownerUsername}
          </Link>
        </p>}
        {isOwner && (
          <Link
            href={`/pet/${id}/edit`}
            className="w-max rounded-xl px-4 py-1 font-normal text-xs transition-colors bg-brand text-white mt-2">
            {t('editProfile')}
          </Link>
        )}
      </div>
    </div>
  );
}
