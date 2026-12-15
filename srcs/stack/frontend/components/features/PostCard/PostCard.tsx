// Le composant global qui assemble tout
'use client';

import { useEffect, useState } from 'react';
import PostHeader from './PostHeader';
import PostContent from './PostContent';
import PostActions from './PostActions';
import CommentSection, { CommentSectionProps } from './CommentSection';

export type Post = {
  id: string;
  author: { id: string, username: string; avatar?: string | null };
  createdAt: string;
  content?: string;
  image?: string;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
};


export default function PostCard({ myId, post, onDelete, bordered = false }: { myId:string; post: Post; onDelete:any, bordered?: boolean }) {

  const [showComments, setShowComments] = useState(false);
  const isOwner = post.author.id === myId ? true: false;
  const [commentCount, setCommentCount] = useState(post.commentCount);


  return (
    <article 
    className={`w-full rounded-2xl bg-white text-black shadow-md ${bordered ? 'border border-slate-200' : ''}`}>
      <PostHeader author={post.author} isOwner={isOwner} createdAt={post.createdAt} onDelete={onDelete} />
      <PostContent post={post} />
      <PostActions
        postId={post.id}
        likedByMe={post.likedByMe}
        likeCount={post.likeCount}
        commentsCount={commentCount}
        onToggleComments={() => setShowComments((v) => !v)
        }
      />
        {showComments && <CommentSection postId={post.id} myId={myId} onCommentCountChange={setCommentCount}/>}
    </article>
  );
}