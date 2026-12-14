// // Liste de commentaire + chamos de saisi
// // avatr small, nom et text du comment
// // mettre un bouton delete pour enlever le commentaire si c'est l'utilisateur ?? 

// 'use client';

// import { useEffect, useState } from 'react';
// import { Send } from 'lucide-react';
// import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
// import NotFound from '@/app/not-found';
// import { redirect } from 'next/navigation';
// import CommentItem, { CommentItemProps } from './CommentItem';
// import BadRequest from '@/app/bad-request';
// import { useTranslations } from 'next-intl';
// import LoadMoreButton from '@/components/ui/LoadMoreButton';

// export type CommentSectionProps = {
//   postId: string;
//   myId: string;
//   onAdd?: (text: string) => void;
// };

// export default function CommentSection({ postId, myId, onAdd }: CommentSectionProps) {
//   const t = useTranslations('Components.Features.PostCard.CommentSection');
//   const [text, setText] = useState('');
//   const [comments, setComments] = useState<CommentItemProps[]>([]);
//   const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
//   const [deletingId, setDeletingId] = useState<string | null>(null);

//   const [cursor, setCursor] = useState<string | null>(null);
//   const [hasMore, setHasMore] = useState<boolean>(false);
//   const [isLoading, setIsLoading] = useState<boolean>(false);

//   useEffect(() => {
//     const getComments = async () => {
//       const commentsData = await callApiWithCookie(`/api/posts/${postId}/comments`, "GET"); 
//       if (!commentsData.ok) {
//         if (commentsData.status === 401)
//           redirect('/login');
//         if (commentsData.status === 404)
//           return (NotFound());
//       }
//       let coms = commentsData.data.comments;
//       let cursor = commentsData;
//       console.log("cursor.data = ", cursor.data);
      
//       while (cursor.data.hasMore) {
//         cursor = await callApiWithCookie(`/api/posts/${postId}/comments?cursor=${cursor.data.nextCursor}`, "GET");
//         if (!cursor.ok) {
//           if (cursor.status === 401)
//             redirect('/login');
//           if (cursor.status === 404)
//             return (NotFound());
//           if (cursor.status === 400)
//             return (BadRequest());
//         }
//         const last20Coms = cursor.data.comments;
//         console.log ("last 20 coms = ", last20Coms);
//         coms = coms.concat(last20Coms);
//       }
//       const normalized = coms.map((c:CommentItemProps) => ({
//       ...c,
//       isOwner: c.isOwner ?? c.author?.id === myId,
//       }));
//       setComments(normalized);
//     }; getComments();

//     if (!confirmDeleteId) return;
//     const timer = setTimeout(() => setConfirmDeleteId(null), 3000);
//     return () => clearTimeout(timer);
//   }, [postId, myId, confirmDeleteId]);
  
//   console.log("comments = ", comments);
  
//   const handleDeleteClick = async (commentId: string) => {
//     if (deletingId) return;
    
//     if (confirmDeleteId !== commentId) {
//       setConfirmDeleteId(commentId);
//       return;
//     }
    
//     setConfirmDeleteId(null);
//     setDeletingId(commentId);

//     const response = await callApiWithCookie(`/api/posts/${postId}/comments/${commentId}`, "DELETE");
//     if (!response.ok) {
//       alert(JSON.stringify(response.data.errors));
//       if (response.status === 404) {
//         return (NotFound());
//       }
//       if (response.status === 400) {
//         return (BadRequest()); //  "file required" ? 
//       }   
//       //if 403 not owner? (du coup bouton n'est pas dispo. Nécessaire?)
//     }
//     setComments((prev) => prev.filter((c) => c.id !== commentId));
//     setDeletingId(null);
//   };

//   const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
//     e.preventDefault();
    
//     const clean = text.trim();
//     if (!clean) return;

//     const response = await callApiWithCookie(`/api/posts/${postId}/comments`, "POST", {content: clean});
//     if (!response.ok) {
//         alert(JSON.stringify(response.data.errors));
//         if (response.status === 401) {
//             redirect('/login');
//         }
//         if (response.status === 404) {
//             return (NotFound());
//         }
//         if (response.status === 400) {
//             return (BadRequest());
//         }
//         return;
//     }

//     console.log("response.data = ", response.data);
//     const newComment: CommentItemProps = {
//         id: response.data.id,
//         createdAt: response.data.createdAt,
//         author: response.data.author,
//         content: response.data.content,
//         isOwner: true,
//         confirmingDelete: false,
//         deleting: false,
//     };

//     setComments((prev:any) => [...prev, newComment]);
    
//     onAdd?.(clean);
//     setText('');
//   };

//   return (
//     <section aria-label="Commentaires" className="border-t border-slate-100 p-4">
//       {comments && comments.length > 0 ? (
//         <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto">
//           {comments.map((c: CommentItemProps) => (
//             <div key={c.id}>
//               <CommentItem
//                 id={c.id}
//                 createdAt={c.createdAt}
//                 author={c.author}
//                 content={c.content}
//                 isOwner={c.isOwner}
//                 confirmingDelete={c.confirmingDelete}
//                 deleting={c.deleting}
//                 onDelete={() => {void handleDeleteClick(c.id);}}         
//               />
//             </div>
//           ))}
//           <LoadMoreButton
//             hasMore={hasMore}
//             isLoading={isLoading}
//             onLoadMore={handleLoadMore}
//           />

//         </ul>
//       ) : (
//         <p className="text-sm text-slate-500">{t('noComments')}</p>
//       )}

//       <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2">
//         <input
//           type="text"
//           value={text}
//           onChange={(e) => setText(e.target.value)}
//           placeholder={t('writeComment')}
//           aria-label="Écrire un commentaire"
//           className="flex-1 rounded-full bg-slate-100 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-200"
//         />
//         <button
//           type="submit"
//           aria-label={t('sendComment')}
//           disabled={!text.trim()}
//           className="cursor-pointer rounded-full p-2 text-white bg-brand hover:bg-brand/80 disabled:cursor-not-allowed disabled:opacity-40"
//         >
//           <Send size={20} />
//         </button>

//       </form>
//     </section>
//   );
// }


// NEW VERSION MELO

'use client';

import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import NotFound from '@/app/not-found';
import { redirect } from 'next/navigation';
import { useRouter } from 'next/navigation';
import BadRequest from '@/app/bad-request';
import CommentItem, { CommentItemProps } from './CommentItem';
import LoadMoreButton from '@/components/ui/LoadMoreButton'; 
import { useTranslations } from 'next-intl';

export type CommentSectionProps = {
  postId: string;
  myId: string;
  onAdd?: (text: string) => void;
};

export default function CommentSection({ postId, myId, onAdd }: CommentSectionProps) {
  const t = useTranslations('Components.Features.PostCard.CommentSection');
  const router = useRouter();

  const [text, setText] = useState('');
  const [comments, setComments] = useState<CommentItemProps[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Pour utilisation de loading more
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    const getComments = async () => {
      const commentsData = await callApiWithCookie(`/api/posts/${postId}/comments`, 'GET');
      if (!commentsData.ok) {
        if (commentsData.status === 401) router.push('/login');
        return;
      }

      const normalized = commentsData.data.comments.map((c: CommentItemProps) => ({
        ...c,
        isOwner: c.isOwner ?? c.author?.id === myId,
      }));

      setComments(normalized);
      setCursor(commentsData.data.nextCursor);
      setHasMore(commentsData.data.hasMore);
    };

    getComments();
  }, [postId, myId, router]);

  useEffect(() => {
    if (!confirmDeleteId) return;
    const timer = setTimeout(() => setConfirmDeleteId(null), 3000);
    return () => clearTimeout(timer);
  }, [confirmDeleteId]);

  const handleLoadMore = async () => {
    if (!hasMore || isLoading || !cursor) return;

    setIsLoading(true);
    const res = await callApiWithCookie(`/api/posts/${postId}/comments?cursor=${cursor}`, 'GET');

    if (!res.ok) {
      if (res.status === 401) router.push('/login');
      setIsLoading(false);
      return;
    }

    const normalized = res.data.comments.map((c: CommentItemProps) => ({
      ...c,
      isOwner: c.isOwner ?? c.author?.id === myId,
    }));

    setComments((prev) => [...prev, ...normalized]);
    setCursor(res.data.nextCursor);
    setHasMore(res.data.hasMore);
    setIsLoading(false);
  };

  const handleDeleteClick = async (commentId: string) => {
    if (deletingId) return;

    if (confirmDeleteId !== commentId) {
      setConfirmDeleteId(commentId);
      return;
    }

    setConfirmDeleteId(null);
    setDeletingId(commentId);

    const response = await callApiWithCookie(`/api/posts/${postId}/comments/${commentId}`, 'DELETE');
    if (!response.ok) {
      alert(JSON.stringify(response.data.errors));
      setDeletingId(null);
      return;
    }
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    setDeletingId(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const clean = text.trim();
    if (!clean) return;

    const response = await callApiWithCookie(`/api/posts/${postId}/comments`, 'POST', { content: clean });
    if (!response.ok) {
      alert(JSON.stringify(response.data.errors));
      if (response.status === 401) router.push('/login');
      return;
    }

    const newComment: CommentItemProps = {
      id: response.data.id,
      createdAt: response.data.createdAt,
      author: response.data.author,
      content: response.data.content,
      isOwner: true,
      confirmingDelete: false,
      deleting: false,
    };

    setComments((prev) => [...prev, newComment]);

    onAdd?.(clean);
    setText('');
  };

  return (
    <section aria-label="Commentaires" className="border-t border-slate-100 p-4">
      {comments && comments.length > 0 ? (
        <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto">
          {comments.map((c: CommentItemProps) => (
            <li key={c.id}>
              <CommentItem
                id={c.id}
                createdAt={c.createdAt}
                author={c.author}
                content={c.content}
                isOwner={c.isOwner}
                confirmingDelete={confirmDeleteId === c.id}
                deleting={deletingId === c.id}
                onDelete={() => {
                  void handleDeleteClick(c.id);
                }}
              />
            </li>
          ))}

          <LoadMoreButton
            hasMore={hasMore}
            isLoading={isLoading}
            onLoadMore={handleLoadMore}
          />
        </ul>
      ) : (
        <p className="text-sm text-slate-500">{t('noComments')}</p>
      )}

      <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('writeComment')}
          aria-label="Écrire un commentaire"
          className="flex-1 rounded-full bg-slate-100 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-200"
        />
        <button
          type="submit"
          aria-label={t('sendComment')}
          disabled={!text.trim()}
          className="cursor-pointer rounded-full p-2 text-white bg-brand hover:bg-brand/80 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send size={20} />
        </button>
      </form>
    </section>
  );
}
