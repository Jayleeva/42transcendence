'use client';

import { useRef, useState } from 'react';
import { ImagePlus, CirclePlus, X } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Avatar from '@/components/ui/Avatar';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { UserSummary } from '@/utils/types/UserSummary';
import { useTranslations } from 'next-intl';
import { translateErrors } from '@/utils/functions/translateErrors';
import { useRouter, usePathname } from 'next/navigation';
import { validateImage } from '@/utils/functions/validateImage';
import { validatePost } from '@/utils/functions/validateField';


export default function CreatePostModal({me} : {me: UserSummary}) {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('Components.Ui.CreatePostModal');
  const tErrors = useTranslations('Errors');
  const formRef = useRef<HTMLFormElement>(null);

  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const error = validatePost(text);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearPhoto = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
  };

  const handleClose = () => {
    formRef.current?.reset(); // pour vider le textarea
    setText('');
    clearPhoto();
    setOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    const error = validateImage(selected);
    if (error) {
        alert(tErrors(error));
        e.target.value = '';
        return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    e.target.value = '';// permet de re-choisir le même fichier
  };

  const canSubmit = (text.trim() !== '' || file !== null) && !isSubmitting && !error;

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('content', text.trim());
    if (file) {
      formData.append('image', file);
    }

    const response = await callApiWithCookie("/api/posts", "POST", formData);
    if (!response.ok) {
      // 400 413 ne redirigent pas par choix
      alert(translateErrors(response.data?.errors, tErrors));
      setIsSubmitting(false);
      if (response.status === 401) {
        router.push('/login');
      }
      return;
    }

    setIsSubmitting(false);
    handleClose();

    if (pathname.endsWith('/feed')) {
      router.refresh();
    } else {
      router.push('/feed');
      router.refresh(); // Force l'actualisation du cache Next.js en arrivant sur la page
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('title')}
        className="cursor-pointer hover:opacity-70"
      >
        <CirclePlus className="h-6 w-6 sm:h-8 sm:w-8"/>
      </button>

      <Modal open={open} onClose={handleClose} title={t('title')}>
        <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Avatar size="sm" src={me.avatar} alt={me.username}>
              {me.username.charAt(0).toUpperCase()}
            </Avatar>
            <span className="truncate font-medium">{me.username}</span>
          </div>

          <Textarea
            name="text"
            lastValue={null}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('placeholder')}
            aria-label={t('postContent')}
          />

          {error && (
            <p className="text-sm text-red-500">
              {tErrors(error)}
            </p>
          )}

          {preview && (
            <div className="relative">
              <img
                src={preview}
                alt={t('photoPreview')}
                className="mx-auto max-h-80 w-full rounded-lg bg-gray-100 object-contain"
              />
              <button
                type="button"
                onClick={clearPhoto}
                aria-label={t('removePhoto')}
                className="absolute right-2 top-2 cursor-pointer rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
              >
                <X size={18} />
              </button>
            </div>
          )}

          <label className="flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">
            <ImagePlus size={18} />
            {file ? t('changePhoto') : t('addPhoto')}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/tiff,image/avif,image/gif"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <Button
            type="submit"
            disabled={!canSubmit}
            className="disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSubmitting ? t('publishing') : t('publish')}
          </Button>
        </form>
      </Modal>
    </>
  );
}