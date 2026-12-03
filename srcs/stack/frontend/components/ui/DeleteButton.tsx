"use client"

import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import MiniButton from "./MiniButton";
import { redirect } from "next/navigation";
import { pathToFileURL } from "url";


export default async function DeleteButton({ path }: { path: string }) {
  const handleDelete = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const response = await callApiWithCookie(path, 'DELETE');

    console.log(response);
    if (response.ok) {
        alert("Suppression effectuée!");
        redirect('/login');
    }
    else {
      alert(JSON.stringify(response.data.errors));
    }
  }
    return (
        <div>
            <MiniButton onClick={handleDelete} type="button" variant="primary">Supprimer</MiniButton>
        </div>
    )
};