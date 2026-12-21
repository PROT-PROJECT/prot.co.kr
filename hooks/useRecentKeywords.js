import {useEffect, useState} from "react";

const readRecentKeywords = (storageKey) => {
    try {
        return JSON.parse(localStorage.getItem(storageKey)) ?? [];
    } catch {
        return [];
    }
};

const saveRecentKeywords = (storageKey, keywords) => {
    try {
        localStorage.setItem(storageKey, JSON.stringify(keywords));
    } catch {
    }
};

export default function useRecentKeywords(storageKey, limit) {
    const [recentKeywords, setRecentKeywords] = useState([]);

    useEffect(() => {
        setRecentKeywords(readRecentKeywords(storageKey));
    }, [storageKey]);

    const changeRecentKeywords = (nextKeywords) => {
        setRecentKeywords(nextKeywords);
        saveRecentKeywords(storageKey, nextKeywords);
    };

    const addRecentKeyword = (addedKeyword) => changeRecentKeywords([addedKeyword, ...recentKeywords.filter(recentKeyword => recentKeyword !== addedKeyword)].slice(0, limit));

    const removeRecentKeyword = (removedKeyword) => changeRecentKeywords(recentKeywords.filter(recentKeyword => recentKeyword !== removedKeyword));

    const clearRecentKeywords = () => changeRecentKeywords([]);

    return {recentKeywords, addRecentKeyword, removeRecentKeyword, clearRecentKeywords};
}
