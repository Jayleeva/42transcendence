"use client"

import Input from "@/components/ui/Input";
import MiniButton from "@/components/ui/MiniButton";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { useTranslations } from 'next-intl';
import { editPasswordFormFields } from "@/utils/types/editPasswordForm";
import { redirect } from "next/navigation";
import { translateErrors } from '@/utils/functions/translateErrors';
import { useRouter } from "next/navigation";

export default function EditPasswordForm({ disabled = false }: { disabled?: boolean })
{
    const t = useTranslations('Components.Features.Form.EditPasswordForm');
    const tForm = useTranslations('Utils.Types.EditPasswordForm');
    const tErrors = useTranslations('Errors');
    const router = useRouter();
    const fields = editPasswordFormFields(tForm);

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault(); // empeche le reload
        if (disabled) return;

        const form = event.currentTarget;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        if (data.confPassword === data.newPassword) {
            const currentP = formData.get('currentPassword');
            const newP = formData.get('newPassword');
            const response = await callApiWithCookie("/api/auth/password", "PATCH", {currentPassword : currentP, newPassword: newP});

            if (response.ok) {
                alert(t('success'));
                form.reset(); 
            }
else {
                alert(translateErrors(response.data?.errors, tErrors));
                if (response.status === 401) {
                    router.push('/login'); // 🔧 Remplacé redirect('/login')
                    return;
                }
                if (response.status === 404) { // 🔧 Ajout du cas 404 par sécurité
                    router.push('/404');
                    return;
                }
                if (response.status === 400) {
                    router.push('/400'); // 🔧 Remplacé return (BadRequest())
                    return;
                }
            }
        }
        else
            alert(t('passwordMismatch'));
    };
    return (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {disabled && (
                <p className="text-sm text-gray-500">
                    {t('passwordChangeUnavailable')}
                </p>
            )}
            <div className="flex flex-col gap-4">
                {fields.map((field:any) => (
                    <div key={field.id}>
                        <Input id={field.id} name={field.name} type={field.type} label={field.label} disabled={disabled}/>
                    </div>
                ))}
            </div>
            <div className="flex flex-col items-start gap-4">
                <MiniButton type="submit" variant="outline" disabled={disabled}>
                    {tForm('saveChanges')}
                </MiniButton>
            </div>
        </form>
    );
}