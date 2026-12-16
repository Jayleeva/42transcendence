// avatar 

import Image from 'next/image';

const AVATAR_SIZES = {
  sm: { box: 'size-10', px: 40, text: 'text-base' },
  md: { box: 'size-20', px: 80, text: 'text-3xl' },
  lg: { box: 'size-30', px: 120, text: 'text-5xl' },
};

type AvatarProps = {
  src?: string | null;
  alt?: string;
  size?: keyof typeof AVATAR_SIZES;
  children?: React.ReactNode;
};

export default function Avatar({ src, alt, size = 'lg', children }: AvatarProps) {
  const s = AVATAR_SIZES[size];
  const Initial = alt?.trim().charAt(0).toUpperCase();

  return (
    <div className={`relative ${s.box} shrink-0 overflow-hidden rounded-full bg-gray-200`}>
      {src ? (
        <Image
          src={src}
          alt={alt || 'Avatar'}
          fill
          sizes={`${s.px}px`}
          className="object-cover"
          unoptimized
          loading="eager" 
        />
      ) : (
        <div className={`flex h-full w-full items-center justify-center text-gray-500 ${s.text}`}>
          {children || Initial || '?'}
        </div>
      )}
    </div>
  );
}
