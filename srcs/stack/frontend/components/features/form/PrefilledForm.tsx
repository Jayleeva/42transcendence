'use client';

import { useState, useEffect } from 'react';
import Avatar from "@/components/ui/Avatar";
import MiniButton from "@/components/ui/MiniButton";
import Select from "@/components/ui/Select";
import Modal from "@/components/ui/Modal";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { petTypes } from "@/lib/petTypes";
import { FieldProps } from '@/utils/types/FieldProps';
import Textarea from '@/components/ui/Textarea';
import { useTranslations } from 'next-intl';
import { redirect } from 'next/navigation';
import NotFound from '@/app/not-found';
import BadRequest from '@/app/bad-request';
import { getImageUrl } from '@/utils/functions/getImageUrl';
import Input from '@/components/ui/Input';
import { translateErrors } from '@/utils/functions/translateErrors';
//import { useRouter } from 'next/router';


type MiniButtonProps = {
    type: "submit" | "reset" | "button" | undefined;
    variant: 'primary' | 'outline';
    name: string;
    call: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
};

interface FormProps<T extends Record<string, any>> {
    fields: FieldProps[];
    miniconf: MiniButtonProps;
    endpoint: string;
    url?: string;
    initialData?: Partial<T> | null;
}

function buildState<T extends Record<string, any>>(
    fields: FieldProps[],
    initialData?: Partial<T> | null
): T {
    const state: Record<string, any> = {};
    fields.forEach((field) => {
        console.log("field name = ", field.name);
        const tmp = initialData?.[field.name] ?? undefined;
        if (field.type === "date") {
            state[field.name] = tmp?.split('T')[0];
        } else {
            state[field.name] = tmp;
        }
    });
    return state as T;
}

//const router = useRouter();

export default function PrefilledForm<T extends Record<string, any>>({
    fields,
    miniconf,
    endpoint,
    url,
    initialData,
}: FormProps<T>) {
    const t = useTranslations('Components.Features.Form.PrefilledForm');
    const tErrors = useTranslations('Errors');

    // --- États du formulaire ---
    const [formData, setFormData] = useState<T>(() =>
        buildState<T>(fields, initialData)
    );
    
    const [savedData, setSavedData] = useState<Partial<T> | null | undefined>(initialData);

    // --- États de la modale & avatar (déplacés ici) ---
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [avatarUrl, setAvatarUrl] = useState<string | undefined >(() => getImageUrl(initialData?.avatar));
    const [avatarFile, setAvatarFile] = useState<File | null >(null);
    const [tempFile, setTempFile] = useState<File | null>(null);
    // un etat en plus pour check si avatar supp ou pas ?? check avec le back
    const [tempPreview, setTempPreview] = useState<string | undefined>(undefined);const [isAvatarRemoved, setIsAvatarRemoved] = useState(false);
    const [isConfirmingRemove, setIsConfirmingRemove] = useState(false);
    const avatarEndpoint = endpoint + "/avatar";

    useEffect(() => {
        if (initialData != null) {
            setSavedData(initialData);
            setFormData(buildState<T>(fields, initialData));
            console.log("formdata = ", JSON.stringify(formData));
            if (initialData.avatar) setAvatarUrl(getImageUrl(initialData.avatar));
        }
    }, [initialData, fields]);

    // --- Gestion de la photo ---
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (tempPreview) URL.revokeObjectURL(tempPreview);

        if (file) {
            setTempFile(file);
            setTempPreview(URL.createObjectURL(file));
        } else {
            setTempFile(null);
            setTempPreview(undefined);
        }
    };

    // TEST AVEC SUPP OK works
    const handleConfirmPhoto = async () => {
    if (tempPreview && tempFile) {
        if (avatarUrl && avatarUrl.startsWith('blob:')) URL.revokeObjectURL(avatarUrl);
        setAvatarUrl(tempPreview);
        setAvatarFile(tempFile);
        setIsAvatarRemoved(false); // On annule la suppression si une nouvelle photo est choisie
        const formData = new FormData();
        formData.append("avatar", tempFile);
        const response = await callApiWithCookie(avatarEndpoint, "POST", formData);
        if (!response.ok) {
            alert(translateErrors(response.data?.errors, tErrors));
            if (response.status === 401) {
                redirect('/login');
            }
            if (response.status === 400) {
                return (BadRequest()); // remplacer par Bad request ? "file required" ? 
            }   
            if (response.status === 413) {
                // format pas autorise
            }   
            if (response.status === 415) {
                // 415 n'est pas dans le catalogue
            }
        }
        const serverAvatarPath = response.data?.avatar || response.data?.url;
        if (serverAvatarPath) {
            if (avatarUrl && avatarUrl.startsWith('blob:')) URL.revokeObjectURL(avatarUrl);
            URL.revokeObjectURL(tempPreview);
            setAvatarUrl(getImageUrl(serverAvatarPath));
        } else {
            // Sinon on garde la prévisualisation locale (sans la révoquer tout de suite !)
            if (avatarUrl && avatarUrl.startsWith('blob:')) URL.revokeObjectURL(avatarUrl);
            setAvatarUrl(tempPreview);
        }
    }
    setIsModalOpen(false);
    setTempFile(null);
    setTempPreview(undefined);
    };

    {/* 
        Explication :
        Qd on selectionne une photo, pas encore envoyee sur le serveur
        pour la previsualiser, on cree un URL temporaire avec URL.createObjectURL(file)
        c'est une adresse locale temporaire
        ex : blob:http://localhost:8000/1a2b3c4d-5e6f-7g8h-9i0j-k1l2m3n4o5p6
        verifie start with blob (blob = Binary Large Object)
        on utilise URL.revokeObjectURL(url) pour liberer la memoire quand on change de photo ou ferme la modal
        Si l'utilisateur change 10 fois de photo de profil d'affilée, le navigateur garderait les 10 images en mémoire    
    */}

    // NEW VERSION avec confirmation de supp OK works
    const handleRemoveAvatar = async () => {
        if (!isConfirmingRemove) {
            setIsConfirmingRemove(true);
            return;
        }

        if (avatarUrl && avatarUrl.startsWith('blob:')) {
            URL.revokeObjectURL(avatarUrl);
            setAvatarUrl(undefined);
            setAvatarFile(null);
            setIsAvatarRemoved(false);
            setIsConfirmingRemove(false);
            return;
        }

        if (avatarUrl) {
            const formData = new FormData();
            formData.append("avatar", avatarUrl);
            const response = await callApiWithCookie(avatarEndpoint, "DELETE", formData);
            if (!response.ok) {
                if (response.status === 401) {
                    redirect('/login');
                }
                if (response.status === 404) { // comment ca?
                    return (NotFound());
                }
                alert(translateErrors(response.data?.errors, tErrors));
                setIsConfirmingRemove(false);
                return;
            }
        }
        setAvatarUrl(undefined);
        setAvatarFile(null);
        setIsAvatarRemoved(false);
        setIsConfirmingRemove(false);
    };
    
    const handleCloseModal = () => {
        if (tempPreview) URL.revokeObjectURL(tempPreview);
        setIsModalOpen(false);
        setTempFile(null);
        setTempPreview(undefined);
    };

    // --- Gestion des champs ---
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // --- Soumission ---
    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        const submittedFormData = new FormData(event.currentTarget);
        const data: Record<string, any> = {};
        submittedFormData.forEach((value, key) => {
            data[key] = value === '' ? null : value;
        });

        // Indique au back que la photo a été supprimée
        if (isAvatarRemoved && avatarUrl) {
            data.avatar = null;
        }

        // Note : Si votre API attend du JSON, avatarFile ne peut pas être envoyé tel quel.
        // Si votre API attend un FormData (multipart), passez `submittedFormData` au lieu de `JSON.stringify(data)`.
        const response = await callApiWithCookie(
            endpoint,
            miniconf.call,
            data
        );

        if (response.ok) {
            setSavedData(response.data);
            setFormData(buildState<T>(fields, response.data));
            alert(t('success'));
            if (url) {
                redirect(url);
            }
        }
        else {
            alert(translateErrors(response.data?.errors, tErrors));
            if (response.status === 401)
                redirect('/login');
            /*if (response.status === 400 || response.status === 409) {
                reprendre chaque erreur et afficher dans le front
            }*/
            
        }
    }
    const bioField = fields.find((field) => field.id === "bio");
    const bioPlaceholder = bioField?.placeholder;

    return (
        <>
            <form onSubmit={handleSubmit} className="flex flex-col gap-8">
                <section className="flex flex-col items-start gap-4">
                    <h2 className="font-bold">{t('profilePhoto')}</h2>
                    <Avatar src={avatarUrl} />
                    <div className="flex flex-col items-start gap-2">
                        <MiniButton
                            type="button"
                            variant="outline"
                            onClick={() => setIsModalOpen(true)}
                        >
                            {t('addOrEdit')}
                        </MiniButton>

                {avatarUrl && (
                    <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        onMouseLeave={() => setIsConfirmingRemove(false)}
                        onBlur={() => setIsConfirmingRemove(false)}
                        className={`cursor-pointer rounded-xl px-4 py-1 text-xs transition-colors ${
                            isConfirmingRemove
                                ? 'bg-red-800 font-semibold text-white'
                                : 'bg-red-700 font-normal text-white hover:bg-red-800'
                        }`}
                    >
                        {isConfirmingRemove ? t('confirmDelete') : t('delete')}
                    </button>
                )}
                    </div>
                </section>

                <h2 className="font-bold">{t('bio')}</h2>
                <Textarea
                    id="bio"
                    name="bio"
                    placeholder={bioPlaceholder}
                    lastValue={savedData?.bio ?? initialData?.bio ?? null}
                />

                <h2 className="font-bold">{t('generalInformation')}</h2>
                <div className="flex flex-col gap-4">
                    {fields
                        .filter((field) => field.name !== 'bio')
                        .map((field) => (
                            <div key={field.id}>
                                {field.as === 'select' ? (
                                    <Select
                                        id={field.id}
                                        name={field.name}
                                        label={field.label}
                                        placeholder={field.placeholder ?? ''}
                                        value={formData[field.name] ?? ''}
                                        onChange={handleChange}
                                        options={field.options ?? petTypes}
                                    />
                                ) : field.as === 'textarea' ? (
                                    <Textarea
                                        id={field.id}
                                        name={field.name}
                                        placeholder={field.placeholder ?? ''}
                                        lastValue={formData[field.name] ?? ''}
                                    />
                                ) : (
                                    <Input
                                        id={field.id}
                                        name={field.name}
                                        type={field.type}
                                        label={field.label}
                                        value={formData[field.name] ?? ''}
                                        disabled={field.disabled}
                                        onChange={handleChange}
                                        onDateChange={(value) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                [field.name]: value,
                                            }))
                                        }
                                    />
                                )}
                            </div>
                        ))}
                </div>

                <section className="flex flex-col items-start gap-4">
                    <MiniButton type={miniconf.type} variant={miniconf.variant}>
                        {miniconf.name}
                    </MiniButton>
                </section>
            </form>

            {/* Modale placée en dehors du <form> */}
            <Modal
                open={isModalOpen}
                onClose={handleCloseModal}
                title={t('editProfilePhoto')}
                size="md"
            >
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-4">
                        <Avatar src={tempPreview || avatarUrl} />

                        <label className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">
                            {t('chooseFile')}
                            <input
                                id="user-photo-upload"
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </label>
                        <span className="truncate text-sm italic text-slate-500">
                            {tempFile ? tempFile.name : t('noFileChosen')}
                        </span>
                    </div>

                    <div className="flex items-center justify-center gap-3">
                        <MiniButton
                            type="button"
                            onClick={handleConfirmPhoto}
                            variant="outline"
                            disabled={!tempFile}
                        >
                            {t('applyPhoto')}
                        </MiniButton>
                    </div>
                </div>
            </Modal>
        </>
    );
}