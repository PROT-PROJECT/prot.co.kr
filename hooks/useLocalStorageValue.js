'use client';

import {useSyncExternalStore} from "react";

// 기기(localStorage)에 남긴 글자 값을 읽는 훅과, 값을 남기면서 같은 키를 읽는 화면을 다시 그리는 함수
// 대표 웹 시작 가이드가 코치마크를 본 날, 카드를 닫은 날을 남기고 읽는다 (components/owner/ownerStartGuide.js 의 키)
// 다른 탭에서 남긴 값은 storage 이벤트로 받아 다시 그린다

const listeners = new Set();

const subscribe = (listener) => {
    listeners.add(listener);
    window.addEventListener('storage', listener);
    return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', listener);
    };
};

// 서버에는 기기 저장소가 없어 남긴 값이 없는 것으로 그리고, 브라우저에서 처음 그린 뒤 남긴 값으로 다시 그린다
const getServerValue = () => null;

// 값을 남기고 같은 키를 읽는 화면을 다시 그린다
export const saveLocalStorageValue = (key, value) => {
    localStorage.setItem(key, value);
    listeners.forEach(listener => listener());
};

// key: 읽을 키. 키를 만들 값(계정, 센터)을 아직 받지 못했으면 null 을 넘기고, 그때는 null 을 돌려준다
// 남긴 값이 없으면 null
export default function useLocalStorageValue(key) {
    return useSyncExternalStore(subscribe, () => (key === null ? null : localStorage.getItem(key)), getServerValue);
}
