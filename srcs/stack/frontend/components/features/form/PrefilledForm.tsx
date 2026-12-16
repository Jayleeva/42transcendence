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
import { getImageUrl } from '@/utils/functions/getImageUrl';
import Input from '@/components/ui/Input';
import { translateErrors } from '@/utils/functions/translateErrors';
import { useRouter } from 'next/navigation';
import { validateImage } from '@/utils/functions/validateImage';
import {
    validateFirstname,
    validateLastname,
    validateUsername,
    validatePetName,
    validateRace,
    validateBio,
    validateUserBirthDate,
    validatePetBirthDate,
    validateSpecies
} from '@/utils/functions/validateField';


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
        const tmp = initialData?.[field.name] ?? undefined;
        if (field.type === "date") {
            state[field.name] = tmp?.split('T')[0];
        } else {
            state[field.name] = tmp;
        }
    });
    return state as T;
}


export default function PrefilledForm<T extends Record<string, any>>({
    fields,
    miniconf,
    endpoint,
    url,
    initialData,
}: FormProps<T>) {
    const t = useTranslations('Components.Features.Form.PrefilledForm');
    const tErrors = useTranslations('Errors');
    const router = useRouter();

    // --- États du formulaire ---
    const [formData, setFormData] = useState<T>(() =>
        buildState<T>(fields, initialData)
    );
    const [savedData, setSavedData] = useState<Partial<T> | null | undefined>(initialData);

    const validate = (field: FieldProps, value: string): string | null => {
        if (field.disabled)
            return null;

        switch (field.name) {
            case 'firstname':
                return validateFirstname(value);
            case 'lastname':
                return validateLastname(value);
            case 'username':
                return validateUsername(value);
            case 'name':
                return validatePetName(value);
            case 'species':
                return validateSpecies(value, (field.options ?? petTypes).map(option => option.value));
            case 'race':
                return validateRace(value);
            case 'bio':
                return validateBio(value);
            case 'birthDate':
                return endpoint === '/api/users/me'
                    ? validateUserBirthDate(value)
                    : validatePetBirthDate(value);
            default:
                return null;
        }
    };

    const errors = Object.fromEntries(
        fields.map(field => [
            field.name,
            validate(field, String(formData[field.name] ?? ''))
        ])
    );

    const hasErrors = Object.values(errors).some(error => !!error);

    // --- États de la modale & avatar ---
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [avatarUrl, setAvatarUrl] = useState<string | undefined>(() => getImageUrl(initialData?.avatar));
    const [tempFile, setTempFile] = useState<File | null>(null);
    const [tempPreview, setTempPreview] = useState<string | undefined>(undefined);
    const [isAvatarRemoved, setIsAvatarRemoved] = useState(false);
    const [isConfirmingRemove, setIsConfirmingRemove] = useState(false);
    const avatarEndpoint = endpoint + "/avatar";

    useEffect(() => {
        if (initialData != null) {
            setSavedData(initialData);
            setFormData(buildState<T>(fields, initialData));
            if (initialData.avatar) setAvatarUrl(getImageUrl(initialData.avatar));
        }
    }, [initialData, fields]);

    // --- Gestion de la photo ---
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (tempPreview) URL.revokeObjectURL(tempPreview);
        setTempFile(null);
        setTempPreview(undefined);
        if (!file) return;
        const error = validateImage(file);
        if (error) {
            alert(tErrors(error));
            e.target.value = '';
            return;
        }
        setTempFile(file);
        setTempPreview(URL.createObjectURL(file));
    };

    const handleConfirmPhoto = async () => {
        if (tempPreview && tempFile) {
            const formData = new FormData();
            formData.append("avatar", tempFile);

            const response = await callApiWithCookie(avatarEndpoint, "POST", formData);

            if (!response.ok) {
                alert(translateErrors(response.data?.errors, tErrors));

                URL.revokeObjectURL(tempPreview);
                setTempFile(null);
                setTempPreview(undefined);

                if (response.status === 401) {
                    router.push('/login');
                    return;
                }
                if (response.status === 404) {
                    router.push('/404');
                    return;
                }
                return;
            }

            const serverAvatarPath = response.data?.avatar || response.data?.url;

            if (avatarUrl && avatarUrl.startsWith('blob:'))
                URL.revokeObjectURL(avatarUrl);

            if (serverAvatarPath) {
                URL.revokeObjectURL(tempPreview);
                setAvatarUrl(getImageUrl(serverAvatarPath));
            } else {
                setAvatarUrl(tempPreview);
            }

            setIsAvatarRemoved(false);
        }

        setIsModalOpen(false);
        setTempFile(null);
        setTempPreview(undefined);
    };

    const handleRemoveAvatar = async () => {
        if (!isConfirmingRemove) {
            setIsConfirmingRemove(true);
            return;
        }

        if (avatarUrl && avatarUrl.startsWith('blob:')) {
            URL.revokeObjectURL(avatarUrl);
            setAvatarUrl(undefined);
            setIsAvatarRemoved(false);
            setIsConfirmingRemove(false);
            return;
        }

        if (avatarUrl) {
            const formData = new FormData();
            formData.append("avatar", avatarUrl);
            const response = await callApiWithCookie(avatarEndpoint, "DELETE", formData);
            if (!response.ok) {
                alert(translateErrors(response.data?.errors, tErrors));
                if (response.status === 401) {
                    router.push('/login');
                    return;
                }
                if (response.status === 404) {
                    router.push('/404');
                    return;
                }
                if (response.status === 400) {
                    router.push('/400');
                    return;
                }
                setIsConfirmingRemove(false);
                return;
            }
        }

        setAvatarUrl(undefined);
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
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // --- Soumission ---
    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (hasErrors) return;

        const submittedFormData = new FormData(event.currentTarget);

        if (fields.some(field =>
            !!validate(field, String(submittedFormData.get(field.name) ?? ''))
        )) return;

        const data: Record<string, any> = {};
        submittedFormData.forEach((value, key) => {
            data[key] = value === '' ? null : value;
        });

        if (isAvatarRemoved && avatarUrl) {
            data.avatar = null;
        }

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
                router.push(url);
            }
        }
        else {
            // 401 ne cause pas de redirections
            alert(translateErrors(response.data?.errors, tErrors));
            if (response.status === 404) {
                router.push('/404');
            }
            return;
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
                    lastValue={savedData?.bio ?? null}
                    onChange={handleChange}
                />

                {errors.bio && (
                    <p className="mt-1 text-sm text-red-500">
                        {tErrors(errors.bio)}
                    </p>
                )}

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
                                        disabled={field.disabled}
                                    />
                                ) : field.as === 'textarea' ? (
                                    <Textarea
                                        id={field.id}
                                        name={field.name}
                                        placeholder={field.placeholder ?? ''}
                                        lastValue={savedData?.[field.name] ?? ''}
                                        onChange={handleChange}
                                        disabled={field.disabled}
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

                                {errors[field.name] && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {tErrors(errors[field.name]!)}
                                    </p>
                                )}
                            </div>
                        ))}
                </div>

                <section className="flex flex-col items-start gap-4">
                    <MiniButton
                        type={miniconf.type}
                        variant={miniconf.variant}
                        disabled={hasErrors}
                    >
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
                                accept="image/jpeg,image/png,image/webp,image/tiff,image/avif,image/gif"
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