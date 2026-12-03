// contact page

import StudentCard from '@/components/features/StudentCard';
import PetCard from '@/components/features/PetCard';
import Avatar from '@/components/ui/Avatar';
import MiniButton from '@/components/ui/MiniButton';
import ChatBubble from '@/components/features/ChatBubble';
import MessageInput from '@/components/features/MessageInput';
import SearchBar from '@/components/ui/SearchBar';
import BackButton from '@/components/ui/BackButton';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const t = await getTranslations('App.Contact.Page');
  return {
    title: t('title'),
  };
}

export default function Page() {
  const t = useTranslations('App.Contact.Page');
  return (
    <main className="min-h-screen px-6 py-12 md:px-8 max-w-7xl mx-auto">
      <BackButton />
      <h1 className="font-display text-8xl font-bold text-brand text-center">
        {t('title')}
      </h1>
                <h1>
                    <Image
                        src="/contact_bird.webp"
                        alt="404 Error"
                        width={200}
                        height={100}
                        priority
                        className="items-center justify-center mx-auto"
                    />
                </h1>
      <br />
      <div className="text-center text-lg"> 
        <p>{t('description')}</p>
        <p className="font-bold">info@lauzanimo.com</p>
        <br />
        <p className="font-bold text-brand">42 Lausanne</p>
        <p>Rue de Lausanne 64</p>
        <p>1020 Renens</p>
        <p>{t('country')}</p>
        <br />
        <br />
        <div className="mx-auto w-full md:w-1/2 rounded-[20px] overflow-hidden shadow-[10px_10px_0_0_#3e7d9e]">          
          <iframe 
            src={t('src')}
            className="w-full h-96 border-0 map-iframe" 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade" 
            title={t('mapTitle')}
          ></iframe>
        </div>
      </div>
    </main>
  );
}

{/* 
    <iframe> = in line frame
    integre une page internet externe dans la page actuelle
    utile pour integrer map, youtube, spotify etc ... 
*/}
