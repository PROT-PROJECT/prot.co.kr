import {useEffect, useMemo, useState} from "react";
import {parseAsArrayOf, parseAsInteger, parseAsString, useQueryStates} from "nuqs";
import {closeKeyboard} from "@/lib/util/utils";

const buildParsers = (initialForm) => {
    const derived = {};
    for (const [key, value] of Object.entries(initialForm)) {
        if (Array.isArray(value)) {
            derived[key] = parseAsArrayOf(parseAsString).withDefault(value);
        } else if (typeof value === 'number') {
            derived[key] = parseAsInteger.withDefault(value);
        } else {
            derived[key] = parseAsString.withDefault(value ?? '');
        }
    }
    return {
        word: parseAsString.withDefault(''),
        ...derived,
    };
};

export default function useQueryForm(initialForm = {}, {syncUrl = true, closeKeyboardOnSearch = false} = {}) {
    const parsers = useMemo(() => (syncUrl ? buildParsers(initialForm) : {}), []);

    const [urlForm, setUrlForm] = useQueryStates(parsers, {history: 'replace'});
    const [localForm, setLocalForm] = useState(initialForm);

    const form = syncUrl ? urlForm : localForm;
    const setForm = syncUrl ? setUrlForm : setLocalForm;

    const [searchTerm, setSearchTerm] = useState(form.word ?? '');

    useEffect(() => {
        setSearchTerm(form.word ?? '');
    }, [form.word]);

    const clearForm = () => {
        setForm(syncUrl ? null : initialForm);
        setSearchTerm('');
    };

    const search = (e) => {
        e?.preventDefault();
        setForm((prev) => {
            const nextForm = {...prev, word: searchTerm};
            if (prev.page !== undefined) {
                nextForm.page = 1;
            }
            return nextForm;
        });
        if (closeKeyboardOnSearch) closeKeyboard();
    };

    const onWordChange = (e) => {
        setSearchTerm(e.target.value);
    };

    return {
        form,
        setForm,
        clearForm,
        search,
        onWordChange,
        searchTerm,
    };
}
