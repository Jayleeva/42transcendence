// New component 
// THIS IS THE NEW POST LIST !!!
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import PostCard, { type Post } from '@/components/features/PostCard/PostCard';
import LoadMoreButton from '@/components/ui/LoadMoreButton';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';

type PostListProps = {
  myId: string;
  initialPosts: Post[]; // les 20 posts
  initialCursor: string | null; // repere de pagination
  initialHasMore: boolean; 
  noPostsText: string;
};

export default function PostList({
  myId,
  initialPosts,
  initialCursor,
  initialHasMore,
  noPostsText,
}: PostListProps) {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>(initialPosts); // liste des post affiches
  const [cursor, setCursor] = useState<string | null>(initialCursor); // repere de pagination
  const [hasMore, setHasMore] = useState<boolean>(initialHasMore); 
  const [isLoading, setIsLoading] = useState<boolean>(false);

    useEffect(() => {
    setPosts(initialPosts);
    setCursor(initialCursor);
    setHasMore(initialHasMore);
  }, [initialPosts, initialCursor, initialHasMore]);

  async function handleLoadMore() {
    if (!hasMore || isLoading || !cursor) return;

    setIsLoading(true);
    const res = await callApiWithCookie(`/api/posts?cursor=${cursor}`, 'GET');

    // check si erreur supplemetaires a mettre ?
    if (!res.ok) {
      if (res.status === 401) router.push('/login');
      setIsLoading(false);
      return;
    }

    setPosts((prev) => [...prev, ...res.data.posts]);
    setCursor(res.data.nextCursor);
    setHasMore(res.data.hasMore);
    setIsLoading(false);
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      {posts.length > 0 ? (
        posts.map((p: Post) => (
          <div key={p.id}>
            <PostCard post={p} myId={myId} />
          </div>
        ))
      ) : (
        <h2>{noPostsText}</h2>
      )}

      <LoadMoreButton
        hasMore={hasMore}
        isLoading={isLoading}
        onLoadMore={handleLoadMore}
      />
    </div>
  );
}
