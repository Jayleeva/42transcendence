// New component 
// THIS IS THE NEW POST LIST !!!
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import PostCard, { type Post } from '@/components/features/PostCard/PostCard';
import LoadMoreButton from '@/components/ui/LoadMoreButton';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import NotFound from '@/app/not-found';
import BadRequest from '@/app/bad-request';

type PostListProps = {
  endpoint: string;
  myId: string;
  initialPosts: Post[]; // les 20 posts
  initialCursor: string | null; // repere de pagination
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
  const [posts, setPosts] = useState<Post[]>(initialPosts); // liste des post affiches
  const [cursor, setCursor] = useState<string | null>(initialCursor); // repere de pagination
  const [hasMore, setHasMore] = useState<boolean>(initialHasMore); 
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);

    useEffect(() => {
    setPosts(initialPosts);
    setCursor(initialCursor);
    setHasMore(initialHasMore);
  }, [initialPosts, initialCursor, initialHasMore]);

  async function handleLoadMore() {
    if (!hasMore || isLoading || !cursor) return;

    setIsLoading(true);
    const res = await callApiWithCookie(`${endpoint}?cursor=${cursor}`, 'GET');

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

  const handleDeleteClick = async (postId: string) => {
    console.log("delete postId = ", postId);
    if (deletingId) return;
    
    if (confirmDeleteId !== postId) {
      setConfirmDeleteId(postId);
      return;
    }
    
    setConfirmDeleteId(null);
    setDeletingId(postId);

    const response = await callApiWithCookie(`/api/posts/${postId}`, "DELETE");
    if (!response.ok) {
      alert(JSON.stringify(response.data.errors));
      if (response.status === 404) setErrorStatus(404);
      if (response.status === 400) setErrorStatus(400);
      //if 403 not owner? (du coup bouton n'est pas dispo. Nécessaire?)
    }
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setDeletingId(null);
  };

  if (errorStatus === 404) return <NotFound />;
  if (errorStatus === 400) return <BadRequest />; 


  return (
    <div className="flex flex-col gap-6 w-full">
      {posts.length > 0 ? (
        posts.map((p: Post) => (
          <div key={p.id}>
            <PostCard post={p} myId={myId} onDelete={() => handleDeleteClick(p.id)} />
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
