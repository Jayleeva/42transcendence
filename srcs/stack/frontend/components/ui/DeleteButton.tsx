'use client';

import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import MiniButton from "./MiniButton";
import { pathToFileURL } from "url";
import NotFound from "@/app/not-found";
//import { useRouter } from "next/router";
import { redirect } from "next/navigation";
import { useTranslations } from 'next-intl';
import { translateErrors } from '@/utils/functions/translateErrors';

interface DeleteProps {
  endpoint: string;
  url: string;
}

export default function DeleteButton( {endpoint, url } : DeleteProps) {
  const t = useTranslations('Components.Ui.DeleteButton');
  const tErrors = useTranslations('Errors');

  const handleDelete = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const response = await callApiWithCookie(endpoint, 'DELETE');

    console.log(response);
    if (response.ok) {
        alert(t('success'));
        redirect(url);
    }
    else {
      alert(translateErrors(response.data?.errors, tErrors));
      if (response.status === 401)
        redirect('/login');
      if (response.status === 404)
        return (NotFound());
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