// Feed page

import PostCard, { type Post } from "@/components/features/PostCard/PostCard";
import { requireCurrentUser } from "@/lib/getMe";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { redirect } from "next/navigation";
import { getTranslations } from 'next-intl/server';

export async function generateMetadata() {
    const t = await getTranslations('App.(App).Feed.Page');

    return {
        title: t('title'),
    };
}

export default async function FeedPage() {
  const t = await getTranslations('App.(App).Feed.Page');
  const lastPostsData = await callApiWithCookie("/api/posts", "GET");
  console.log("lastpostdata =", JSON.stringify(lastPostsData));
  if (!lastPostsData.ok) {
    if (lastPostsData.status === 401)
      redirect('/login');
    //if (lastPostsData.status === 400)
      // 
    alert(JSON.stringify(lastPostsData.data.errors)); // ?
  }
  const lastPosts = lastPostsData.data.posts;
  console.log("lasposts = ", lastPosts);

  const me = await requireCurrentUser();

    return (
        <main className="bg-slate-100">
        <div className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
            <h1 className="font-bold text-2xl">{t('recentPosts')}</h1>
            {lastPosts.length > 0 ? lastPosts.map((p: Post) => (
              <div key={p.id}>
                <PostCard post={p} myId={me.id} />
              </div>
            )) : (
              <h2>{t('noPosts')}</h2>
            )}
        </div>
        </main>
    );
}