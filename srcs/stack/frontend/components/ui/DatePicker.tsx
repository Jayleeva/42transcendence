'use client';

import { useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { fr, enGB, de } from 'date-fns/locale';
import { format, parseISO } from 'date-fns';
import { useLocale, useTranslations } from 'next-intl';
import { CalendarDays } from 'lucide-react';
import 'react-day-picker/style.css';

type DatePickerProps = {
    id: string;
    name: string;
    value?: string;
    onChange?: (value: string) => void;
    disabled?: boolean;
};

export default function DatePicker({
    id,
    name,
    value,
    onChange,
    disabled = false,
}: DatePickerProps) {
    const t = useTranslations('Components.Ui.DatePicker');
    const locale = useLocale();

    const [isOpen, setIsOpen] = useState(false);
    const [localValue, setLocalValue] = useState('');

    const dateValue = value ?? localValue;
    const selected = dateValue ? parseISO(dateValue) : undefined;

    const calendarLocale =
        locale === 'de' ? de :
        locale === 'en' ? enGB :
        fr;

    const updateDate = (date: Date | undefined) => {
        const newValue = date ? format(date, 'yyyy-MM-dd') : '';

        setLocalValue(newValue);
        onChange?.(newValue);
        setIsOpen(false);
    };

    return (
        <div className="relative w-full">
            <input
                type="hidden"
                name={name}
                value={dateValue}
                disabled={disabled}
            />

            <button
                id={id}
                type="button"
                disabled={disabled}
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between rounded-lg border border-slate-300 px-4 py-2"
            >
                <span>
                    {selected
                        ? format(selected, 'P', { locale: calendarLocale })
                        : t('selectDate')}
                </span>

                <CalendarDays size={20} />
            </button>

            {isOpen && !disabled && (
                <div className="absolute z-50 mt-2 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
                    <DayPicker
                        mode="single"
                        selected={selected}
                        onSelect={updateDate}
                        locale={calendarLocale}
                        defaultMonth={selected}
                        captionLayout="dropdown"
                        startMonth={new Date(1900, 0)}
                        endMonth={new Date()}
                        disabled={{ after: new Date() }}
                    />

                    <div className="flex justify-between pt-2">
                        <button
                            type="button"
                            onClick={() => updateDate(undefined)}
                            className="text-sm text-brand"
                        >
                            {t('clear')}
                        </button>

                        <button
                            type="button"
                            onClick={() => updateDate(new Date())}
                            className="text-sm text-brand"
                        >
                            {t('today')}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}