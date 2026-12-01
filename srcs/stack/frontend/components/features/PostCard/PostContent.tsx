// image, texte, ... 
import Image from 'next/image';
import type { Post } from './PostCard';


export default function PostContent({ post }: { post: Post }) {
  return (
    <div>
      {post.text && (
        <p className="whitespace-pre-line break-words px-4 pb-3">{post.text}</p>
      )}

      {post.imageUrl && post.imageWidth && post.imageHeight && (
        <div className="bg-slate-200">
          <Image
            src={post.imageUrl}
            alt={post.text?.slice(0, 80) || 'Photo du post'}
            width={post.imageWidth}
            height={post.imageHeight}
            sizes="(max-width: 640px) 100vw, 576px"
            className="mx-auto h-auto max-h-[600px] w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}

{/* 
    Pour accessibilite :
    On garde que les 80 premier char de la description du post
    sinon on met juste photo du post pour pas laisser vide     
*/}

{/* 
    Pour les images :
    object-contain pour que l'image s'adapte à son conteneur sans déformer.
    (donc elle va retrecir proportionnelement et ca va laisser le background)
    On limite la hauteur maximale à 600px.
    On centre l'image horizontalement avec mx-auto
    size : Si l'écran fait moins de 640px de large (un smartphone), 
    l'image prendra 100% de la largeur de l'écran (100vw = 100% viewport width).
    576px correspond a la largeur max sur les grands ecrans (taille max du post)
    max-h-[600px] : Limite la hauteur maximale à 600 pixels
*/}

