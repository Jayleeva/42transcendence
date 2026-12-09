"use client"

import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import MiniButton from "./MiniButton";
import { redirect } from "next/navigation";
import { pathToFileURL } from "url";
import { useTranslations } from 'next-intl';
import NotFound from "@/app/not-found";

export default function DeleteButton({ path }: { path: string }) {
  const t = useTranslations('Components.Ui.DeleteButton');

interface DeleteProps {
  endpoint: string;
  url: string;
}

export default async function DeleteButton( {endpoint, url } : DeleteProps) {
  const handleDelete = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const response = await callApiWithCookie(endpoint, 'DELETE');

    console.log(response);
    if (response.ok) {
        alert("Suppression effectuée!");
        redirect(url);
    }
    else {
      alert(JSON.stringify(response.data.errors));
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