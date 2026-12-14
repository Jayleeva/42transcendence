'use client';

import { useEffect, useState } from "react";
import PostCard, { Post } from "../features/PostCard/PostCard";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { redirect, useRouter } from "next/navigation";
import NotFound from "@/app/not-found";
import BadRequest from "@/app/bad-request";
import { useTranslations } from 'next-intl';
import { Router } from "next/router";

export default function PostList({endpoint, myId} : {endpoint:string, myId: string}) {
  const t = useTranslations('Components.Layout.PostList');
  const router = useRouter();
  const [postList, setPostList] = useState<Post[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  useEffect(() => {
    const getLastPosts = async () => {
      const lastPostsData = await callApiWithCookie(endpoint, 'GET');
      console.log("lastpostdata =", JSON.stringify(lastPostsData));
      if (!lastPostsData.ok) {
        if (lastPostsData.status === 401)
          router.push('/login');
        //if (lastPostsData.status === 400)
          // CURSOR_INVALID Bad request ? reload la page sans curseur?
        alert(JSON.stringify(lastPostsData.data.errors)); // ?
      }

      let posts = lastPostsData.data.posts;
      let cursor = lastPostsData;
      console.log("cursor.data = ", cursor.data);
      
      while (cursor.data.hasMore) {
        const endpointCursor = endpoint + `?cursor=${lastPostsData.data.nextCursor}`;
        cursor = await callApiWithCookie(endpointCursor, "GET");
        if (!cursor.ok) {
          if (cursor.status === 401)
            redirect('/login');
          if (cursor.status === 404)
            return (NotFound());
          if (cursor.status === 400)
            return (BadRequest());
        }
        const last20Posts = cursor.data.posts;
        console.log ("last 20 posts = ", last20Posts);
        posts = posts.concat(last20Posts);
      }
      setPostList(posts);
    };getLastPosts();
  }, [endpoint, router]);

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
      if (response.status === 404) {
        return (NotFound());
      }
      if (response.status === 400) {
        return (BadRequest()); //  "file required" ? 
      }   
      //if 403 not owner? (du coup bouton n'est pas dispo. Nécessaire?)
    }
    setPostList((prev) => prev.filter((p) => p.id !== postId));
    setDeletingId(null);
  };
  
    
    return (
    <main className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
      {postList && postList.length > 0 ? (
      <div className="flex flex-col gap-6 w-full">
        {postList.map((i:any) => (
          <div key={i.id}>
            <PostCard myId={myId} post={i} bordered={true} onDelete={() => handleDeleteClick(i.id)}/>
          </div>
        ))}
      </div>
      ) : (
        <p className="text-gray-500 italic">{t('noPosts')}</p>
      )}
    </main>
    );
}