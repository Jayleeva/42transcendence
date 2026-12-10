// Feed page

import PostCard, { type Post } from "@/components/features/PostCard/PostCard";
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata() {
    const t = await getTranslations('App.(App).Feed.Page');

    return {
        title: t('title'),
    };
}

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

export default function FeedPage() {
     const t = useTranslations('App.(App).Feed.Page');
    return (
        <main className="bg-slate-100">
        <div className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
            <h1 className="font-bold text-2xl">{t('title')}</h1>
            {/* code en dur ici pour le test des posts */}
                <PostCard post={MOCK_POSTS[0]} />
                <PostCard post={MOCK_POSTS[1]} />
                <PostCard post={MOCK_POSTS[2]} />
        </div>
        </main>
    );
}