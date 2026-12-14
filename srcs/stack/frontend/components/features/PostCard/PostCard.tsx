// Le composant global qui assemble tout
'use client';

import { useEffect, useState } from 'react';
import PostHeader from './PostHeader';
import PostContent from './PostContent';
import PostActions from './PostActions';
import CommentSection, { CommentSectionProps } from './CommentSection';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import NotFound from '@/app/not-found';
import BadRequest from '@/app/bad-request';

export type Post = {
  id: string;
  author: { id: string; username: string; avatar?: string | null };
  createdAt: string;
  content?: string;
  image?: string;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
};


export default function PostCard({ myId, post, onDelete, bordered = false }: { myId:string; post: Post; onDelete: any, bordered?: boolean }) {
  const [showComments, setShowComments] = useState(false);
  const isOwner = post.author.id === myId ? true: false;

  return (
    <article 
    className={`w-full max-w-xl rounded-2xl bg-white text-black shadow-md ${bordered ? 'border border-slate-200' : ''}`}>
      <PostHeader author={post.author} isOwner={isOwner} createdAt={post.createdAt} onDelete={onDelete} />
      <PostContent post={post} />
      <PostActions
        postId={post.id}
        likedByMe={post.likedByMe}
        likeCount={post.likeCount}
        commentsCount={post.commentCount}
        onToggleComments={() => setShowComments((v) => !v)
        }
      />
        {showComments && <CommentSection postId={post.id} myId={myId} />}
    </article>
  );
}