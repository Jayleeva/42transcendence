'use client';

import Input from "../../ui/Input";
import Button from '@/components/ui/Button';
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { FieldProps } from "@/utils/types/FieldProps";
import { redirect } from "next/navigation";
import { useTranslations } from 'next-intl';
import { translateErrors } from '@/utils/functions/translateErrors';
//import { useRouter } from "next/router";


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
    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        //const router = useRouter();

        event.preventDefault(); // empeche le reload

        const formData = new FormData(event.currentTarget);

        const data = Object.fromEntries(formData.entries());
        console.log("Donnees : ", JSON.stringify(data));

        const response = await callApiWithCookie(conf.endpoint, conf.call, JSON.stringify(data));

        console.log(response);
        if (response.ok) {
            if (toSave)
                alert(t('success'));
            if (url) {
                redirect(url);
            }
        }
        else {
            alert(translateErrors(response.data?.errors, tErrors));
            if (!toSave && response.status === 401) // besoin de préciser !toSave?
                redirect('/login');
            /*if (response.status === 400 || response.status === 409) {
                reprendre chaque erreur et afficher dans le front
            }*/
        }
    };

    return (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-4">
                {fields.map((field:any) => (
                    <div key={field.id}>
                    {field.as === 'select' ? (
                    <Select id={field.id} name={field.name} label={field.label} placeholder={field.placeholder ?? ''} options={field.options}/>
                    ) : field.as === 'textarea' ? (
                    <Textarea id={field.id} name={field.name} placeholder={field.placeholder ?? ''} lastValue={field.lastValue}/>
                    ) : (
                    <Input id={field.id} name={field.name} type={field.type} label={field.label}/>
                    )}
                    </div>
                ))}
            </div>
            <Button type={conf.type} variant={conf.variant}>
                {conf.name}
            </Button>
        </form>
    );
}