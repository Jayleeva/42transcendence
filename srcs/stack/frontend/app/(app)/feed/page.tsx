// // Feed page

import PostList from "@/components/features/PostList";
import { requireCurrentUser } from "@/lib/getMe";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { redirect } from "next/navigation";
import { getTranslations } from 'next-intl/server';
import { translateErrors } from '@/utils/functions/translateErrors';

export async function generateMetadata() {
  const t = await getTranslations('App.(App).Feed.Page');

  return {
    title: t('title'),
  };
}

export default async function FeedPage() {
  const t = await getTranslations('App.(App).Feed.Page');
  const tErrors = await getTranslations('Errors');
  const me = await requireCurrentUser();
  const lastPostsData = await callApiWithCookie("/api/posts", "GET");

  if (!lastPostsData.ok) {
    if (lastPostsData.status === 401)
      redirect('/login');
      return (
      <p>{translateErrors(lastPostsData.data?.errors, tErrors)}</p>
    );
  }
  
  return (
    <main className="bg-slate-100">
      <div className="flex flex-col items-start justify-center gap-6 px-6 pt-12 pb-20 md:pb-12 min-h-screen max-w-2xl mx-auto">
        <h1 className="w-full text-center font-bold text-2xl">{t('recentPosts')}</h1>
        <PostList
          endpoint={"/api/posts"}
          myId={me.id}
          initialPosts={lastPostsData.data.posts}
          initialCursor={lastPostsData.data.nextCursor}
          initialHasMore={lastPostsData.data.hasMore}
          noPostsText={t('noPosts')}
        />
      </div>
    </main>
  );
}
