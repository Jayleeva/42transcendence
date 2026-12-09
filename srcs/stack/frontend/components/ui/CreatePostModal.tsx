'use client';

import { useEffect, useRef, useState } from 'react';
import { ImagePlus, CirclePlus, X } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Avatar from '@/components/ui/Avatar';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { redirect } from 'next/navigation';
import { UserSummary } from './NotifModal';
import BadRequest from '@/app/bad-request';

// code en dur ici pour test 
//const FAKE_AUTHOR = { username: 'Melody', avatarUrl: null };

export default function CreatePostModal({author} : {author: UserSummary}) {
  //const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearPhoto = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
  };

  const handleClose = () => {
    formRef.current?.reset(); // pour vide le textarea
    setText('');
    clearPhoto();
    setOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (preview) URL.revokeObjectURL(preview);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    e.target.value = ''; // permet de re-choisir le même fichier ?
  };

  const canSubmit = (text.trim() !== '' || file !== null) && !isSubmitting;

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);

    // back ici ?? envoyer tous les elements/ Appel API ? 
    console.log('Post à créer :', { text: text.trim(), file });
    //await new Promise((r) => setTimeout(r, 800)); // juste pour simuler l'envoi
 // , file: file
    const response = await callApiWithCookie("/api/posts", "POST", {content: text.trim()});
    console.log("response post =", JSON.stringify(response));
    if (!response.ok) {
      if (response.status === 401)
        redirect('/login');
      if (response.status === 400)
        alert(response.data.errors); // invalid file?
    }

    setIsSubmitting(false);
    handleClose();
    redirect('/feed');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Créer un post"
        className="cursor-pointer hover:opacity-70"
      >
        <CirclePlus size={32} />
      </button>

      <Modal open={open} onClose={handleClose} title="Créer un post">
        <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Avatar size="sm" src={author.avatar} alt={author.username}>
              {author.username.charAt(0).toUpperCase()}
            </Avatar>
            <span className="truncate font-medium">{author.username}</span>
          </div>

          <Textarea
            name="text"
            lastValue={null}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ecrivez quelque chose..."
            aria-label="Contenu du post"
          />

          {preview && (
            <div className="relative">
              <img
                src={preview}
                alt="Aperçu de la photo"
                className="mx-auto max-h-80 w-full rounded-lg bg-gray-100 object-contain"
              />
              <button
                type="button"
                onClick={clearPhoto}
                aria-label="Retirer la photo"
                className="absolute right-2 top-2 cursor-pointer rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
              >
                <X size={18} />
              </button>
            </div>
          )}

          <label className="flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">
            <ImagePlus size={18} />
            {file ? 'Changer la photo' : 'Ajouter une photo'}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <Button
            type="submit"
            disabled={!canSubmit}
            className="disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSubmitting ? 'Publication...' : 'Publier'}
          </Button>
        </form>
      </Modal>
    </>
  );
}