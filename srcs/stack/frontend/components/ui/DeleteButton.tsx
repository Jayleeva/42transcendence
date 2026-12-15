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
      if (response.status === 401)
        router.push('/login');
      if (response.status === 404)
        window.location.href = '/404';
      // if 403 pas owner (du coup bouton n'est pas dispo. Nécessaire?) 
      //if (response.status === 409)
        // reprendre chaque erreur et afficher dans le front
    }
  }
    return (
        <div>
             <MiniButton onClick={handleDelete} type="button" variant="primary">{t('delete')}</MiniButton>
        </div>
    )
};