// // Feed page

// import BadRequest from "@/app/bad-request";
// import NotFound from "@/app/not-found";
// import PostCard, { type Post } from "@/components/features/PostCard/PostCard";
// import { requireCurrentUser } from "@/lib/getMe";
// import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
// import { redirect } from "next/navigation";
// import { getTranslations } from 'next-intl/server';

// export async function generateMetadata() {
//     const t = await getTranslations('App.(App).Feed.Page');

//     return {
//         title: t('title'),
//     };
// }

// export default async function FeedPage() {
//   const t = await getTranslations('App.(App).Feed.Page');
//   const me = await requireCurrentUser();
//   const lastPostsData = await callApiWithCookie("/api/posts", "GET");
//   console.log("lastpostdata =", JSON.stringify(lastPostsData));
//   if (!lastPostsData.ok) {
//     if (lastPostsData.status === 401)
//       redirect('/login');
//     //if (lastPostsData.status === 400)
//       // CURSOR_INVALID Bad request ? reload la page sans curseur?
//     alert(JSON.stringify(lastPostsData.data.errors)); // ?
//   }

//   let posts = lastPostsData.data.posts;
//   let cursor = lastPostsData;
//   console.log("cursor.data = ", cursor.data);
  
//   while (cursor.data.hasMore) {
//     cursor = await callApiWithCookie(`/api/posts?cursor=${lastPostsData.data.nextCursor}`, "GET");
//     if (!cursor.ok) {
//       if (cursor.status === 401)
//         redirect('/login');
//       if (cursor.status === 404)
//         return (NotFound());
//       if (cursor.status === 400)
//         return (BadRequest());
//     }
//     const last20Posts = cursor.data.posts;
//     console.log ("last 20 posts = ", last20Posts);
//     posts = posts.concat(last20Posts);
//   }

//     return (
//         <main className="bg-slate-100">
//         <div className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
//             <h1 className="font-bold text-2xl">{t('recentPosts')}</h1>
//             <div className="flex flex-col gap-6 w-full">
//             {posts.length > 0 ? posts.map((p: Post) => (
//               <div key={p.id}>
//                 <PostCard post={p} myId={me.id} />
//               </div>
//             )) : (
//               <h2>{t('noPosts')}</h2>
//             )}
//         </div>
//         </div>
//         </main>
//     );
// }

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
      <div className="flex flex-col items-start justify-center gap-6 px-6 pt-12 pb-20 md:pb-12  min-h-screen max-w-2xl mx-auto">
        <h1 className="w-full text-center font-bold text-2xl">{t('recentPosts')}</h1>
        <PostList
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
