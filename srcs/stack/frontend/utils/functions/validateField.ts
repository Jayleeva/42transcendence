export function validateMessage(content: string): string | null {
    if (!content.trim())
        return 'MESSAGE_CONTENT_REQUIRED';
    if (content.trim().length > 2000)
        return 'MESSAGE_CONTENT_TOO_LONG';

    return null;
}

export function validateComment(content: string): string | null {
    if (content.length > 500)
        return 'CONTENT_TOO_LONG';

    return null;
}

export function validatePost(content: string): string | null {
    if (content.length > 2000)
        return 'CONTENT_TOO_LONG';

    return null;
}

export function validateSearch(search: string): string | null {
    if (search.trim().length > 50)
        return 'SEARCH_TOO_LONG';

    return null;
}

export function validatePassword(password: string): string | null {
    if (password.length < 8)
        return 'PASSWORD_TOO_SHORT';
    if (password.length > 128)
        return 'PASSWORD_TOO_LONG';

    return null;
}

export function validateFirstname(value: string): string | null {
    if (!value.trim())
        return 'FIRSTNAME_REQUIRED';
    if (value.length > 50)
        return 'FIRSTNAME_TOO_LONG';

    return null;
}

export function validateLastname(value: string): string | null {
    if (!value.trim())
        return 'LASTNAME_REQUIRED';
    if (value.length > 50)
        return 'LASTNAME_TOO_LONG';

    return null;
}

export function validateUsername(value: string): string | null {
    if (!value.trim())
        return 'USERNAME_REQUIRED';
    if (value.length < 3 || value.length > 20)
        return 'USERNAME_INVALID_LENGTH';
    if (!/^[a-zA-Z0-9_-]+$/.test(value))
        return 'USERNAME_INVALID_FORMAT';

    return null;
}

export function validateEmail(value: string): string | null {
    if (!value.trim())
        return 'EMAIL_REQUIRED';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        return 'EMAIL_INVALID_FORMAT';

    return null;
}

export function validateLoginPassword(value: string): string | null {
    if (!value)
        return 'PASSWORD_REQUIRED';

    return null;
}

export function validatePetName(value: string): string | null {
    if (!value.trim())
        return 'PET_NAME_REQUIRED';
    if (value.length > 30)
        return 'PET_NAME_TOO_LONG';

    return null;
}

export function validateRace(value: string): string | null {
    if (value.length > 50)
        return 'RACE_TOO_LONG';

    return null;
}

export function validateBio(value: string): string | null {
    if (value.length > 300)
        return 'BIO_TOO_LONG';

    return null;
}

export function isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
        return false;

    const date = new Date(value);

    return !isNaN(date.getTime())
        && date.toISOString().slice(0, 10) === value;
}

export function validateUserBirthDate(value: string): string | null {
    if (!value)
        return 'BIRTHDATE_REQUIRED';
    if (!isValidDate(value))
        return 'BIRTHDATE_INVALID';

    const today = new Date();
    const minimumDate = new Date(
        today.getFullYear() - 18,
        today.getMonth(),
        today.getDate()
    );

    const [year, month, day] = value.split('-').map(Number);
    const birthDate = new Date(year, month - 1, day);

    if (birthDate > minimumDate)
        return 'BIRTHDATE_TOO_YOUNG';

    return null;
}

export function validatePetBirthDate(value: string): string | null {
    if (!value)
        return null;
    if (!isValidDate(value))
        return 'BIRTHDATE_INVALID';

    const [year, month, day] = value.split('-').map(Number);
    const birthDate = new Date(year, month - 1, day);

    if (birthDate > new Date())
        return 'BIRTHDATE_IN_FUTURE';

    return null;
}

export function validateSpecies(value: string, options: string[]): string | null {
    if (!value)
        return 'SPECIES_REQUIRED';
    if (!options.includes(value))
        return 'SPECIES_INVALID';

    return null;
}