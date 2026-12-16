'use client';

import React, { useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import SearchBar from '@/components/ui/SearchBar';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { useTranslations } from 'next-intl';
import { redirect } from 'next/navigation';
import { getImageUrl } from '@/utils/functions/getImageUrl';
import { validateSearch } from '@/utils/functions/validateField';

export default function SearchModal() {
  const t = useTranslations('Components.Ui.SearchModal');
  const tErrors = useTranslations('Errors');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const error = validateSearch(query);
  const [results, setResults] = useState<any[]>([]);
  const [isPending, startTransition] = useTransition();

  const open = () => dialogRef.current?.showModal();
  const close = () => {
    dialogRef.current?.close();
    setQuery('');
    setResults([]);
  };

  const search = query.trim().toLowerCase();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    const cleanSearch = value.trim().toLowerCase();

    if (!cleanSearch || validateSearch(value)) {
      setResults([]);
      return;
    }

    startTransition(async () => {
      try {
        const data = await callApiWithCookie('/api/users', 'GET');
        if (!data.ok) {
          if (data.status === 401)
              redirect('/login');
        }
        // 3. On vérifie que "data" est bien un tableau avant de faire .filter()
        if (Array.isArray(data.data)) {
          const filtered = data.data.filter((r: any) =>
            r.username?.toLowerCase().includes(cleanSearch)
          );
          setResults(filtered);
        } else {
          setResults([]);
        }
      } catch (error) {
        setResults([]);
      }
    });
  };

  return (
    <>
      {/* Bouton déclencheur */}
      <button
        type="button"
        onClick={open}
        aria-label={t('search')}
        className="cursor-pointer hover:opacity-70"
      >
        <Search className="h-6 w-6 sm:h-8 sm:w-8" />
      </button>

      {/* Fenêtre modal pop-up */}
      <dialog
        ref={dialogRef}
        aria-label={t('searchTitle')}
        onClose={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="mx-auto mt-24 w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white text-black shadow-xl backdrop:bg-black/50"
      >
        <div className="p-4">
          <SearchBar
            value={query}
            onChange={handleSearch}
            placeholder={t('searchUser')}
            aria-label={t('searchUser')}
          />

          {error && (
            <p className="mt-2 px-3 text-sm text-red-500">
              {tErrors(error)}
            </p>
          )}

          {isPending && !error && (
            <p className="mt-2 px-3 text-sm text-slate-500">{t('loading')}</p>
          )}

          {search && !isPending && !error && (
            <ul className="mt-4 max-h-80 overflow-y-auto">
              {results.length > 0 ? (
                results.map((r) => {
                  const displayName = r.username || t('user');
                  const userHref = r.href || `/users/${r.id}`;

                  return (
                    <li key={r.id}>
                      <Link
                        href={userHref}
                        onClick={close}
                        className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-brand/10"
                      >
                        <Avatar size="sm" src={getImageUrl(r.avatar)} alt={displayName}>
                          {displayName.charAt(0).toUpperCase()}
                        </Avatar>
                        <span className="flex-1 truncate font-medium">
                          {displayName}
                        </span>
                        <span className="shrink-0 text-xs text-slate-500">
                          {r.kind === 'pet' ? t('pet') : t('user')}
                        </span>
                      </Link>
                    </li>
                  );
                })
              ) : (
                <li className="px-3 py-2 text-sm text-slate-500">
                  {t('noResults')}
                </li>
              )}
            </ul>
          )}
        </div>
      </dialog>
    </>
  );
}