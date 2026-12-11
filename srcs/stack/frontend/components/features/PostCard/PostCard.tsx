// Le composant global qui assemble tout
'use client';

import { useEffect, useState } from 'react';
import PostHeader from './PostHeader';
import PostContent from './PostContent';
import PostActions from './PostActions';
import CommentSection, { CommentSectionProps } from './CommentSection';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import NotFound from '@/app/not-found';
import { redirect } from 'next/navigation';
import { CommentItemProps } from './CommentItem';

export type Post = {
  id: string;
  author: { username: string; avatarUrl?: string | null };
  createdAt: string;
  content?: string;
  image?: string;
  //imageWidth?: number;
  //imageHeight?: number;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
};


export default function PostCard({ myId, post, bordered = false }: { myId:string; post: Post; bordered?: boolean }) {

  const [showComments, setShowComments] = useState(false);

  return (
    <article 
    className={`w-full max-w-xl rounded-2xl bg-white text-black shadow-md ${bordered ? 'border border-slate-200' : ''}`}>
      <PostHeader author={post.author} createdAt={post.createdAt} />
      <PostContent post={post} />
      <PostActions
        postId={post.id}
        likedByMe={post.likedByMe}
        likeCount={post.likeCount}
        commentsCount={post.commentCount}
        onToggleComments={() => setShowComments((v) => !v)
        }
      />
        {showComments && <CommentSection postId={post.id} myId={myId} isOpen={showComments}/>}
    </article>
  );
}