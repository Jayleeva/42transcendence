"use client"

import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import MiniButton from "./MiniButton";
import { redirect } from "next/navigation";
import { pathToFileURL } from "url";
import { useTranslations } from 'next-intl';


export default function DeleteButton({ path }: { path: string }) {
  const t = useTranslations('Components.Ui.DeleteButton');

  const handleDelete = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const response = await callApiWithCookie(path, 'DELETE');

    console.log(response);
    if (response.ok) {
        alert(t('success'));
        redirect('/login');
    } else {
        alert("Erreur");
    }
  }
    return (
        <div>
             <MiniButton onClick={handleDelete} type="button" variant="primary">{t('delete')}</MiniButton>
        </div>
    )
};