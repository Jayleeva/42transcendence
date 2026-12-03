"use client"

import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import MiniButton from "./MiniButton";
import { redirect } from "next/navigation";
import { pathToFileURL } from "url";
import NotFound from "@/app/not-found";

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
      if (response.status === 401)
        redirect('/login');
      if (response.status === 404)
        return (NotFound());
      // if 403 pas owner (du coup bouton n'est pas dispo. Nécessaire?) 
      //if (response.status === 409)
        // reprendre chaque erreur et afficher dans le front
      alert(JSON.stringify(response.data.errors));
    }
  }
    return (
        <div>
            <MiniButton onClick={handleDelete} type="button" variant="primary">Supprimer</MiniButton>
        </div>
    )
};