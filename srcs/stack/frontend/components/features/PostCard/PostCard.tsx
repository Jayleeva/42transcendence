// Le composant global qui assemble tout
'use client';

import { useState } from 'react';
import PostHeader from './PostHeader';
import PostContent from './PostContent';
import PostActions from './PostActions';
import CommentSection, { CommentSectionProps, type Comment } from './CommentSection';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import NotFound from '@/app/not-found';
import { redirect } from 'next/navigation';

export type Post = {
  id: string;
  author: { username: string; avatarUrl?: string | null };
  createdAt: string;
  content?: string;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  likeCount: number;
  likedByme: boolean;
  commentCount: number;
  comments?: Comment[];
};

export default function PostCard({ post, bordered = false }: { post: Post; bordered?: boolean }) {

  const [showComments, setShowComments] = useState(false);

  async function getComments() {
    const commentsData = await callApiWithCookie(`/api/posts/${post.id}`, "GET"); 
    if (!commentsData.ok) {
      if (commentsData.status === 401) {
        redirect('/login');
      }
      if (commentsData.status === 404)
        return (NotFound());
    }
    return commentsData.data.comments;
  }

  return (
    <article 
    className={`w-full max-w-xl rounded-2xl bg-white text-black shadow-md ${bordered ? 'border border-slate-200' : ''}`}>
      <PostHeader author={post.author} createdAt={post.createdAt} />
      <PostContent post={post} />
      <PostActions
        postId={post.id}
        likedByMe={post.likedByme}
        likeCount={post.likeCount}
        commentsCount={post.commentCount}
        
        onToggleComments={() => setShowComments((v) => !v)
        }
      />
        {showComments && <CommentSection comments={post.comments ?? undefined} />}
    </article>
  );
}
//comments={() => getComments()}