'use client';

import {useSyncExternalStore} from "react";

const listeners = new Set();

const subscribe = (listener) => {
    listeners.add(listener);
    window.addEventListener('storage', listener);
    return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', listener);
    };
};

const getServerValue = () => null;

export const saveLocalStorageValue = (key, value) => {
    localStorage.setItem(key, value);
    listeners.forEach(listener => listener());
};

export default function useLocalStorageValue(key) {
    return useSyncExternalStore(subscribe, () => (key === null ? null : localStorage.getItem(key)), getServerValue);
}
