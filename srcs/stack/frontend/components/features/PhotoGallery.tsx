'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Plus, Trash2, PawPrint } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import MiniButton from '@/components/ui/MiniButton';
import { useTranslations } from "next-intl";
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { useRouter } from 'next/navigation';
import { translateErrors } from '@/utils/functions/translateErrors';


export type Photo = {
  id: string | number;
  src: string | undefined; 
  createdAt: Date;
  likeCount?: number;
  likedByMe?: boolean;
};

type PhotoGalleryProps = {
  petId: string;
  petName: string;
  isOwner: boolean;
  onDeletePhoto?: (photo: Photo) => void;
  onToggleLike?: (photo: Photo, isLiked: boolean) => void;
};

export default function PhotoGallery({petName, petId, isOwner = false, onDeletePhoto, onToggleLike, }: PhotoGalleryProps) {
    const t = useTranslations('Components.Features.PhotoGallery');
    const tErrors = useTranslations('Errors');

    const [selected, setSelected] = useState<Photo | null>(null);
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
    const [uploadOpen, setUploadOpen] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
    const [photoList, setPhotoList] = useState<Photo[]>([]);
    const router = useRouter();

    useEffect(() => {
    const getPhotoList = async () => {
      const photosData = await callApiWithCookie(`/api/pets/${petId}/photos`, "GET");
     if (!photosData.ok) {
        if (photosData.status === 401) {
          router.push('/login');
          return;
        }
        if (photosData.status === 404) {
          router.push('/404');
          return;
        }
        if (photosData.status === 400) {
          router.push('/400');
          return;
        }
        return;
      }

      const formattedPhotos = photosData.data.map((photo: any) => ({
      ...photo,
      src: photo.image,
      }));
      console.log("formattedPhotos = ", JSON.stringify(formattedPhotos));
      setPhotoList(formattedPhotos);
    }; getPhotoList();
  }, [petId, router]);

    // pour le compteru de like
    const [likeState, setLikeState] = useState<
      Record<string | number, { liked: boolean; count: number }>
    >({});

    // état courant d'une photo 
    const getLike = (photo: Photo) =>
      likeState[photo.id] ?? { liked: photo.likedByMe ?? false, count: photo.likeCount ?? 0 };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (previewUrl) URL.revokeObjectURL(previewUrl); // Libère la mémoire précédente

    if (file) {
        setSelectedFile(file);
        setSelectedFileName(file.name);
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        setSelectedFile(null);
        setSelectedFileName(null);
        setPreviewUrl(null);
    }
    };

    {/* (e: React.FormEvent<HTMLFormElement>) a tester si jamais pas ok*/}
  const handleUploadSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("photo", selectedFile);
    const response = await callApiWithCookie(`/api/pets/${petId}/photos/`, "POST", formData);

    if (!response.ok) {
      alert(translateErrors(response.data?.errors, tErrors));
      if (response.status === 401) {
        router.push('/login');
        return;
      }
      if (response.status === 404) {
        router.push('/404');
        return;
      }
      if (response.status === 400) {
        router.push('/400');
        return;
      }
      if (response.status === 413) {
        // format pas autorise
      }
      return;
    }

    console.log("response.data = ", response.data);
    const newPhoto: Photo = {
        id: response.data.id,
        src: response.data.image,
        createdAt: response.data.createdAt,
        likeCount: 0,
        likedByMe: false,
    };

    setPhotoList((prev) => [...prev, newPhoto]);
    handleCloseUpload();
  };

const handleCloseUpload = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setUploadOpen(false);
    setSelectedFileName(null);
    setPreviewUrl(null);
    setSelectedFile(null);
};

// fermeture de la modal de photo 
const handleCloseSelected = () => {
  setSelected(null);
  setIsConfirmingDelete(false);
};

// Suppression en deux clics
const handleDeleteClick = async () => {
  if (!selected) return;

  if (!isConfirmingDelete) {
    setIsConfirmingDelete(true);
    return;
  }

  const response = await callApiWithCookie(`/api/pets/${petId}/photos/${selected.id}`, "DELETE");
    if (!response.ok) {
      alert(translateErrors(response.data?.errors, tErrors));
      if (response.status === 401) {
        router.push('/login');
        return;
      }
      if (response.status === 404) {
        router.push('/404');
        return;
      }
      if (response.status === 400) {
        router.push('/400');
        return;
      }
      return; 
    }
  setPhotoList((prev) => prev.filter((p) => p.id !== selected.id));
  onDeletePhoto?.(selected);
  handleCloseSelected();
};

  // NOUVELLE VERSION POUR CONPTEUR DE LIKE
  const handleToggleLike = async () => {
    if (!selected) return;

    const { liked, count } = getLike(selected);

    setLikeState((prev) => ({
      ...prev,
      [selected.id]: { liked: !liked, count: count + (liked ? -1 : 1) },
    }));

    const method = liked ? "DELETE" : "POST"; 
    const response = await callApiWithCookie(`/api/pets/${petId}/photos/${selected.id}/like`, method);
    if (!response.ok) {
      if (response.status === 401) {
        router.push('/login');
        return;
      }
      if (response.status === 404) {
        router.push('/404');
        return;
      }
      if (response.status === 400) {
        router.push('/400');
        return;
      }
      return;
    }
    onToggleLike?.(selected, !liked); 
  };

  const { liked: isSelectedLiked, count: likeCount } = selected
    ? getLike(selected)
    : { liked: false, count: 0 };

  return (
  <>
        {/* Si pas proprio et aucune photo */}
        {!isOwner && photoList.length === 0 ? (
          <p className="py-8 text-sm italic text-slate-500">
            {t('noPhoto')}
          </p>
        ) : (

          <>
            {/* 2 colonnes sur mobile, 4 sur écran */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

              {/* Chaque photo est dans un bouton carré */}
              {photoList.map((photo, i) => {
                if (!photo.src) return null;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setSelected(photo)}
                    aria-label={t('enlargePhoto', { index: i + 1 })}
                    className="relative aspect-square cursor-pointer overflow-hidden rounded-lg bg-slate-200 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-brand"
                  >
                    <Image
                      src={photo.src}
                      alt={t('photoAlt', { index: i + 1, petName })}
                      fill
                      sizes="(min-width: 640px) 160px, 50vw"
                      className="object-cover"
                      unoptimized
                      loading="eager"
                    />
                  </button>
                );
              })}

              {/* Bouton de add pic pour proprio JUSQUA 28 pic */}
              {isOwner && photoList.length < 28 && (
                <button
                  type="button"
                  onClick={() => setUploadOpen(true)}
                  aria-label={t('addPhoto')}
                  className="flex aspect-square cursor-pointer items-center justify-center rounded-lg bg-slate-200 text-slate-500 transition-colors hover:bg-slate-300 focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <Plus size={32} aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Mess pour proprio si limite atteinte*/}
            {isOwner && photoList.length >= 28 && (
              <p className="mt-3 text-center text-xs font-medium text-slate-500">
                {t('photoLimitReached')}
              </p>
            )}
          </>
        )}

        {/* photo agrandie */}
        <Modal
          open={selected !== null}
          onClose={handleCloseSelected}
          title={t('photoTitle', { petName })}
          size="lg"
        >
          {selected && (
            <div className="flex flex-col gap-4">
              <div className="relative h-[60vh] w-full">
                { selected.src && (
                <Image
                  src={selected.src}
                  alt={t('photoTitle', { petName })}
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 800px, 100vw"
                  className="object-contain"
                />
                )}
              </div>

              <div className="flex flex-col items-center justify-center gap-3">
                {/* modif like visible pour tout le monde, propriétaire also */}
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleLike}
                    aria-label={isSelectedLiked ? t('unlike') : t('like')}
                    aria-pressed={isSelectedLiked}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-medium text-white transition-all ${
                      isSelectedLiked ? 'bg-pink-500 hover:bg-pink-600' : 'bg-brand hover:opacity-90'
                    }`}
                  >
                    <PawPrint className={`h-4 w-4 ${isSelectedLiked ? 'fill-current' : ''}`} />
                    {!isSelectedLiked && <span>{t('like')}</span>}
                  </button>

                  <span className="text-sm text-slate-600" aria-label={t('likeCount', { count: likeCount })}>
                    {likeCount}
                  </span>
                </div>

                {/* Supprimer : uniquement pour le propriétaire */}
                {isOwner && (
                  <button
                    type="button"
                    onClick={handleDeleteClick}
                    onMouseLeave={() => setIsConfirmingDelete(false)}
                    onBlur={() => setIsConfirmingDelete(false)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs transition-colors ${
                      isConfirmingDelete
                        ? 'bg-red-800 font-semibold text-white'
                        : 'bg-red-700 font-normal text-white hover:bg-red-800'
                    }`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{isConfirmingDelete ? t('confirmDelete') : t('deletePhoto')}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </Modal>

        {/* upload d'une nouvelle photo */}
        <Modal open={uploadOpen} onClose={handleCloseUpload} title={t('addPhoto')}>
            <form className="flex items-center flex-col gap-4" onSubmit={handleUploadSubmit}>
                {/* Miniature affichée uniquement quand une image est choisie */}
                {previewUrl && (
                <div className="flex justify-center">
                    <img
                    src={previewUrl}
                    alt={t('photoPreview')}
                    className="h-32 w-32 rounded-xl border border-slate-200 object-cover shadow-sm"
                    />
                </div>
                )}

                 {/* Bouton et nom du fichier l'un en dessous de l'autre */}
                <div className="flex w-full flex-col items-center gap-2">
                <label
                    htmlFor="photo-upload"
                    className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-slate-50"
                >
                    {t('chooseFile')}
                </label>

                <input
                    id="photo-upload"
                    name="photo"
                    type="file"
                    accept="image/*"
                    required
                    onChange={handleFileChange}
                    className="sr-only"
                />

                {/* truncate évite que les noms de fichiers très longs ne cassent la mise en page */}
                <span className="truncate text-sm italic text-slate-500">
                    {selectedFileName || t('noFileChosen')}
                </span>
                </div>

                <div>
                <MiniButton type="submit" variant="outline">
                    {t('add')}
                </MiniButton>
                </div>
            </form>
        </Modal>
    </>
  );
}