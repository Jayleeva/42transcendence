// Feed page

import PostCard, { type Post } from "@/components/features/PostCard/PostCard";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { redirect } from "next/navigation";

export const metadata={
    title:'Fil d’actualité',
};

const MOCK_POSTS: Post[] = [
  {
    id: 1,
    author: { username: 'Marjo' },
    createdAt: '2026-11-20',
    text: 'Texte seul, sans image.',
    likes: 3,
    comments: [],
  },
  {
    id: 2,
    author: { username: 'Melo' },
    createdAt: '2026-11-22',
    text: 'Image horizontale',
    imageUrl: '/images-test/milo-horizontal.jpg',
    imageWidth: 1600,
    imageHeight: 900,
    likes: 12,
    comments: [
      { id: 1, username: 'user1', text: 'Trop mignon' },
      { id: 2, username: 'user2', text: '😍' },
    ],
  },
  {
    id: 3,
    author: { username: 'Lisa' },
    createdAt: '2026-11-25',
    text: 'Image verticale, avec une légende beaucoup plus longue pour voir comment le texte se comporte quand il passe sur plusieurs lignes.',
    imageUrl: '/images-test/milo-couch.jpg',
    imageWidth: 900,
    imageHeight: 1600,
    likes: 0,
    comments: [{ id: 1, username: 'user3', text: 'choupichou' }],
  },
];

export default async function FeedPage() {
  const lastPostsData = await callApiWithCookie("/api/posts", "GET");
  if (!lastPostsData.ok) {
    if (lastPostsData.status === 401) {
      redirect('/login');}
    //if (lastPostsData.status === 400)
      // 
    //alert(JSON.stringify(lastPostsData.data.errors)); // ?
  }
  const lastPosts = lastPostsData.data;
  console.log("lasposts = ", lastPosts);
    return (
        <main className="bg-slate-100">
        <div className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
            <h1 className="font-bold text-2xl">Récemment posté par vous et vous amis : </h1>
            {lastPosts ? lastPosts.map((p: Post) => (
              <PostCard post={p} />
            )) : (
              <h2>Rien de neuf!</h2>
            )}
        </div>
        </main>
    );
}



