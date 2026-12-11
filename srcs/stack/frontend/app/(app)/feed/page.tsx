// Feed page

import PostCard, { type Post } from "@/components/features/PostCard/PostCard";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { redirect } from "next/navigation";

export const metadata={
    title:'Fil d’actualité',
};


export default async function FeedPage() {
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

  const meData = await callApiWithCookie("/api/users/me", "GET");
  if (!meData.ok) {
    if (meData.status === 401)
      redirect('/login');
  }

    return (
        <main className="bg-slate-100">
        <div className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
            <h1 className="font-bold text-2xl">Récemment posté par vous et vous amis : </h1>
            {lastPosts.length > 0 ? lastPosts.map((p: Post) => (
              <div key={p.id}>
                <PostCard post={p} myId={meData.data.id} />
              </div>
            )) : (
              <h2>Rien de neuf!</h2>
            )}
        </div>
        </main>
    );
}



