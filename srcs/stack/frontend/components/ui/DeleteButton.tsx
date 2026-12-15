'use client';

import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import MiniButton from "./MiniButton";
import { useRouter } from "next/navigation";
import { useTranslations } from 'next-intl';
import { translateErrors } from '@/utils/functions/translateErrors';

interface DeleteProps {
  endpoint: string;
  url: string;
}

export default function DeleteButton( {endpoint, url } : DeleteProps) {
  const t = useTranslations('Components.Ui.DeleteButton');
  const tErrors = useTranslations('Errors');
  const router = useRouter(); 

  const handleDelete = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const response = await callApiWithCookie(endpoint, 'DELETE');

    console.log(response);
    if (response.ok) {
        alert(t('success'));
        router.push(url); // modif ici
    }
    else {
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
        }
      };
    return (
        <div>
             <MiniButton onClick={handleDelete} type="button" variant="primary">{t('delete')}</MiniButton>
        </div>
    )
};