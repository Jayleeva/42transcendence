"use client"

import Input from "@/components/ui/Input";
import MiniButton from "@/components/ui/MiniButton";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { editPasswordFormConf, editPasswordFormFields } from "@/utils/types/editPasswordForm";
import { useTranslations } from 'next-intl';

export default function EditPasswordForm()
{
    const t = useTranslations('Components.Features.Form.EditPasswordForm');
    const tForm = useTranslations('Utils.Types.EditPasswordForm');
    const fields = editPasswordFormFields(tForm);
    const conf = editPasswordFormConf(tForm);

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault(); // empeche le reload

        const formData = new FormData(event.currentTarget);
        const data = Object.fromEntries(formData.entries());
        console.log("Donnees : ", JSON.stringify(data));

        if (data.confPassword === data.newPassword) {
            delete data.confPassword;
            const response = await callApiWithCookie(conf.endpoint, conf.call, JSON.stringify(data));

            console.log(response);
            if (response.ok) {
                alert(t('success'));
            } else {
            // Affiche les erreurs précises du backend NestJS ou un message par défaut
            alert(t('error'));
            }
        }
        else
            alert(t('passwordMismatch'));
    };
    return (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4">
            {fields.map((field:any) => (
                <div key={field.id}>
                <Input id={field.id} name={field.name} type={field.type} label={field.label}/>
                </div>
            ))}
        </div>
        <div className="flex flex-col items-start gap-4">
            <MiniButton type={conf.type} variant={conf.variant}>
                {conf.name}
            </MiniButton>
        </div>
        </form>
    );
}