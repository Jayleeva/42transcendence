'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import PostCard, { type Post } from '@/components/features/PostCard/PostCard';
import LoadMoreButton from '@/components/ui/LoadMoreButton';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { translateErrors } from '@/utils/functions/translateErrors';
import { useTranslations } from "next-intl";

type PostListProps = {
  endpoint: string;
  myId: string;
  initialPosts: Post[];
  initialCursor: string | null;
  initialHasMore: boolean;
  noPostsText: string;
};

export default function PostList({
  endpoint,
  myId,
  initialPosts,
  initialCursor,
  initialHasMore,
  noPostsText,
}: PostListProps) {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [hasMore, setHasMore] = useState<boolean>(initialHasMore);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const t = useTranslations('Components.Features.PhotoGallery');
  const tErrors = useTranslations('Errors');

  useEffect(() => {
    setPosts(initialPosts);
    setCursor(initialCursor);
    setHasMore(initialHasMore);
  }, [initialPosts, initialCursor, initialHasMore]);

  async function handleLoadMore() {
    if (!hasMore || isLoading || !cursor) return;

    setIsLoading(true);
    const res = await callApiWithCookie(`${endpoint}?cursor=${cursor}`, 'GET')
    if (!res.ok) {
      alert(translateErrors(res.data.errors, tErrors));
      setIsLoading(false);
      if (res.status === 401) router.push('/login');
      if (res.status === 400) router.push('/400');
      return;
    }

    setPosts((prev) => [...prev, ...res.data.posts]);
    setCursor(res.data.nextCursor);
    setHasMore(res.data.hasMore);
    setIsLoading(false);
  }

  const handleDeleteClick = async (postId: string) => {
    if (deletingId) return;

    if (confirmDeleteId !== postId) {
      setConfirmDeleteId(postId);
      return;
    }

    setConfirmDeleteId(null);
    setDeletingId(postId);

    const response = await callApiWithCookie(`/api/posts/${postId}`, 'DELETE');
    if (!response.ok) {
      // 403 ne redirige pas par choix
      alert(JSON.stringify(response.data.errors));
      if (response.status === 401) {
        router.push('/login');
        return;
      }
      if (response.status === 404) {
        router.push('/404');
        return;
      }
      if (response.status === 400) {
        router.push('/400');
        return;
      }
      setDeletingId(null);
      return;
    }

    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setDeletingId(null);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {posts.length > 0 ? (
        posts.map((p: Post) => (
          <div key={p.id}>
            <PostCard post={p} myId={myId} onDelete={() => handleDeleteClick(p.id)} />
          </div>
        ))
      ) : (
        <h2 className="text-gray-500 italic" >{noPostsText}</h2>
      )}

      <LoadMoreButton
        hasMore={hasMore}
        isLoading={isLoading}
        onLoadMore={handleLoadMore}
      />
    </div>
  );
}

