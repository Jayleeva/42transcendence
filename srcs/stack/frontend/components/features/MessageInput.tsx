'use client';

import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { translateErrors } from '@/utils/functions/translateErrors';
import { useState } from 'react';
import { validateMessage } from '@/utils/functions/validateField';

export default function MessageInput( {convId, noMoreFriends}: {convId: string, noMoreFriends: boolean}) {
  const t = useTranslations('Components.Features.MessageInput');
  const tErrors = useTranslations('Errors');
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [disabled, setDisabled] = useState<boolean>(noMoreFriends);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const content = String(formData.get('content') ?? '');

    const validationError = validateMessage(content);
    setError(validationError);
    
    if (validationError || !content.trim()) {
      setDisabled(true);
      return;}

    const response = await callApiWithCookie(`/api/conversations/${convId}/messages`, "POST", {content: content});
    if (!response.ok) {
      // 400 ne redirige pas par choix
      alert(translateErrors(response.data?.errors, tErrors));
      if (response.status === 401) {
        router.push('/login');
      }
      if (response.status === 404) {
        router.push('/404');
      }
      return;
    }
    form.reset();
    setError(null);
  }


  return (
    <form onSubmit={handleSubmit} className="px-4 pb-4 pt-2">
      <label htmlFor="message" className="sr-only">
        {t('yourMessage')}
      </label>

      <div className="flex items-center rounded-full border-2 border-brand bg-white pr-2">
      <input
        id="message"
        name="content"
        type="text"
        placeholder={t('textMessage')}
        autoComplete="off"
        onChange={(e) => setError(validateMessage(e.target.value))}
        className="w-full bg-transparent px-5 py-3 focus:outline-none"
      />
        <button
          type="submit"
          disabled={disabled}
          aria-label={t('sendButton')}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white transition hover:opacity-80"
        >
          <Send size={20} />
        </button>

      </div>

      {error && (
        <p className="mt-1 text-sm text-red-500">
          {tErrors(error)}
        </p>
      )}
    </form>
  );
}
