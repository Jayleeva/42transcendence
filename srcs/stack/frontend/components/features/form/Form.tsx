'use client';

import Input from "../../ui/Input";
import Button from '@/components/ui/Button';
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { FieldProps } from "@/utils/types/FieldProps";
import { useTranslations } from 'next-intl';
import { translateErrors } from '@/utils/functions/translateErrors';
import { useRouter } from "next/navigation";
import { useState } from 'react';
import {
    validateFirstname,
    validateLastname,
    validateUsername,
    validateEmail,
    validatePassword,
    validateLoginPassword,
    validatePetName,
    validateRace,
    validateBio,
    validateUserBirthDate,
    validatePetBirthDate,
    validateSpecies
} from '@/utils/functions/validateField';


type ButtonProps = {
    type: "submit" | "reset" | "button" | undefined;
    variant: 'primary' | 'outline';
    name: string;
    call: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    endpoint: string;
}

interface FormProps {
    fields: FieldProps[];
    conf: ButtonProps;
    url?: string;
    toSave: boolean;
}

export default function Form({fields, conf, url, toSave}: FormProps)
{
    const t = useTranslations('Components.Features.Form.Form');
    const tErrors = useTranslations('Errors');
    const router = useRouter();

    const [values, setValues] = useState<Record<string, string>>(
        Object.fromEntries(fields.map(field => [field.name, field.lastValue ?? '']))
    );
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    const validate = (field: FieldProps, value: string): string | null => {
        switch (field.name) {
            case 'firstname':
                return validateFirstname(value);
            case 'lastname':
                return validateLastname(value);
            case 'username':
                return validateUsername(value);
            case 'email':
                return validateEmail(value);
            case 'password':
                return conf.endpoint === '/api/auth/login'
                    ? validateLoginPassword(value)
                    : validatePassword(value);
            case 'birthDate':
                return conf.endpoint === '/api/pets'
                    ? validatePetBirthDate(value)
                    : validateUserBirthDate(value);
            case 'name':
                return validatePetName(value);
            case 'species':
                return validateSpecies(value, field.options?.map(option => option.value) ?? []);
            case 'race':
                return validateRace(value);
            case 'bio':
                return validateBio(value);
            default:
                return null;
        }
    };

    const handleChange = (name: string, value: string) => {
        setValues(prev => ({ ...prev, [name]: value }));
        setTouched(prev => ({ ...prev, [name]: true }));
    };

    const hasErrors = fields.some(field =>
        !!validate(field, values[field.name] ?? '')
    );

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault(); // empeche le reload

        const form = event.currentTarget;
        const formData = new FormData(form);

        if (fields.some(field =>
            !!validate(field, String(formData.get(field.name) ?? ''))
        )) return;

        const data = Object.fromEntries(
        [...formData.entries()].filter(([, value]) => value !== '')
        );

        const response = await callApiWithCookie(conf.endpoint, conf.call, JSON.stringify(data));
        if (response.ok) {
            if (toSave)
                alert(t('success'));
            if (url) {
                router.push(url);
            }
        }
        else {
            // 401 et 400 ne causent pas de redirections
            alert(translateErrors(response.data?.errors, tErrors));
            if (response.status === 404) {
                router.push('/404');
            }
            return;
        }
    };

    return (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-4">
                {fields.map((field:any) => {
                    const error = validate(field, values[field.name] ?? '');

                    return (
                        <div key={field.id}>
                        {field.as === 'select' ? (
                        <Select
                            id={field.id}
                            name={field.name}
                            label={field.label}
                            placeholder={field.placeholder ?? ''}
                            options={field.options}
                            onChange={(e) => handleChange(field.name, e.target.value)}
                        />
                        ) : field.as === 'textarea' ? (
                        <Textarea
                            id={field.id}
                            name={field.name}
                            placeholder={field.placeholder ?? ''}
                            lastValue={field.lastValue}
                            onChange={(e) => handleChange(field.name, e.target.value)}
                        />
                        ) : (
                        <Input
                            id={field.id}
                            name={field.name}
                            type={field.type}
                            label={field.label}
                            onChange={(e) => handleChange(field.name, e.target.value)}
                            onDateChange={(value) => handleChange(field.name, value)}
                        />
                        )}

                        {touched[field.name] && error && (
                            <p className="mt-1 text-sm text-red-500">
                                {tErrors(error)}
                            </p>
                        )}
                        </div>
                    );
                })}
            </div>
            <Button type={conf.type} variant={conf.variant} disabled={hasErrors}>
                {conf.name}
            </Button>
        </form>
    );
}