'use client';

import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { translateErrors } from '@/utils/functions/translateErrors';

export default function MessageInput( {convId}: {convId: string}) {
  const t = useTranslations('Components.Features.MessageInput');
  const tErrors = useTranslations('Errors');
  const router = useRouter();

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const content = formData.get('content');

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
        className="w-full bg-transparent px-5 py-3 focus:outline-none"
      />
        <button
          type="submit"
          aria-label={t('sendButton')}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white transition hover:opacity-80"
        >
          <Send size={20} />
        </button>

      </div>
    </form>
  );
}
