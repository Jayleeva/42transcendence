"use client"

import Input from "@/components/ui/Input";
import MiniButton from "@/components/ui/MiniButton";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { useTranslations } from 'next-intl';
import { editPasswordFormFields } from "@/utils/types/editPasswordForm";
import { translateErrors } from '@/utils/functions/translateErrors';
import { useRouter } from "next/navigation";
import { useState } from 'react';
import { validatePassword } from '@/utils/functions/validateField';

export default function EditPasswordForm({ disabled = false }: { disabled?: boolean })
{
    const t = useTranslations('Components.Features.Form.EditPasswordForm');
    const tForm = useTranslations('Utils.Types.EditPasswordForm');
    const tErrors = useTranslations('Errors');
    const router = useRouter();
    const fields = editPasswordFormFields(tForm);

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confPassword, setConfPassword] = useState('');

    const [touched, setTouched] = useState<Record<string, boolean>>({});

    const currentError = !currentPassword
        ? 'CURRENT_PASSWORD_REQUIRED'
        : null;

    const newError = validatePassword(newPassword);
    const confError = confPassword !== newPassword;

    const errors: Record<string, string | null> = {
        currentPassword: currentError ? tErrors(currentError) : null,
        newPassword: newError ? tErrors(newError) : null,
        confPassword: confError ? t('passwordMismatch') : null,
    };

    const hasErrors = !!currentError || !!newError || confError;

    const handleChange = (name: string, value: string) => {
        setTouched((prev) => ({ ...prev, [name]: true }));

        if (name === 'currentPassword')
            setCurrentPassword(value);
        else if (name === 'newPassword')
            setNewPassword(value);
        else if (name === 'confPassword')
            setConfPassword(value);
    };

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault(); // empeche le reload
        if (disabled || hasErrors) return;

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
                setCurrentPassword('');
                setNewPassword('');
                setConfPassword('');
                setTouched({});
            }
            else {
                // 401 et 400 ne causent pas de redirections
                alert(translateErrors(response.data?.errors, tErrors));
                if (response.status === 404) {
                    router.push('/404');
                }
                return;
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
                        <Input
                            id={field.id}
                            name={field.name}
                            type={field.type}
                            label={field.label}
                            disabled={disabled}
                            onChange={(e) => handleChange(field.name, e.target.value)}
                        />
                        {touched[field.name] && errors[field.name] && (
                            <p className="mt-1 text-sm text-red-500">
                                {errors[field.name]}
                            </p>
                        )}
                    </div>
                ))}
            </div>
            <div className="flex flex-col items-start gap-4">
                <MiniButton type="submit" variant="outline" disabled={disabled || hasErrors}>
                    {tForm('saveChanges')}
                </MiniButton>
            </div>
        </form>
    );
}