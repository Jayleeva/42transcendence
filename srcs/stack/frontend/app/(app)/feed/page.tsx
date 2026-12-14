// Feed page

import { requireCurrentUser } from "@/lib/getMe";
import { getTranslations } from 'next-intl/server';
import PostList from "@/components/layout/PostList";

export async function generateMetadata() {
    const t = await getTranslations('App.(App).Feed.Page');

    return {
        title: t('title'),
    };
}

export default async function FeedPage() {
  const t = await getTranslations('App.(App).Feed.Page');
  const me = await requireCurrentUser();

    return (
        <main className="bg-slate-100">
        <div className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
            <h1 className="font-bold text-2xl">{t('recentPosts')}</h1>
            <div className="flex flex-col gap-6 w-full">
              <PostList endpoint={"/api/posts"} myId={me.id}/>
            </div>
        </div>
        </main>
    );
}

/*            {postList && postList.length > 0 ? postList.map((p: Post) => (
              <div key={p.id}>
                <PostCard post={p} myId={me.id} onDelete={handleDeleteClick}/>
              </div>
            )) : (
              <h2>{t('noPosts')}</h2>
            )}*/