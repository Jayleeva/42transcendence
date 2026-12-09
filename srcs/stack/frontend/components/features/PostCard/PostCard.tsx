// Le composant global qui assemble tout
'use client';

import { useState } from 'react';
import PostHeader from './PostHeader';
import PostContent from './PostContent';
import PostActions from './PostActions';
import CommentSection, { type Comment } from './CommentSection';

export type Post = {
  id: string | number;
  author: { username: string; avatarUrl?: string | null };
  createdAt: string;
  text?: string;
  imageUrl?: string;
  imageWidth?: number;
  imageHeight?: number;
  likeCount: number;
  commentCount: number;
  comments: { id: string | number; username: string; text: string }[];
};

export default function PostCard({ post, bordered = false }: { post: Post; bordered?: boolean }) {

  const [showComments, setShowComments] = useState(false);

  return (
    <article 
    className={`w-full max-w-xl rounded-2xl bg-white text-black shadow-md ${bordered ? 'border border-slate-200' : ''}`}>
      <PostHeader author={post.author} createdAt={post.createdAt} />
      <PostContent post={post} />
      <PostActions
        likes={post.likeCount}
        commentsCount={post.commentCount}
        onToggleComments={() => setShowComments((v) => !v)}
      />

    </article>
  );
}

//      {showComments && <CommentSection comments={post.comments} />}