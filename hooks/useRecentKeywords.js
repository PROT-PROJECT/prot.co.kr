import {useEffect, useState} from "react";

// 기기(localStorage)에 남기는 최근 검색어 (06 화면별 API 22, 정해야할것 06-4). 트레이너 이름 검색(TrainerSearchSheet)과 두 앱의 소식 검색(NewsSearchSheet)이 저장 키만 달리 쓴다
// 검색한 말을 맨 앞에 두고, 같은 말이 있으면 그 자리에서 뺀다
// storageKey: 저장 키, limit: 남겨 두는 수

// 저장된 최근 검색어. 저장소를 막은 브라우저(사생활 보호 모드 등)이거나 저장된 값이 깨졌으면 최근 검색 없이 시작한다 (06 프론트 연동 5)
const readRecentKeywords = (storageKey) => {
    try {
        return JSON.parse(localStorage.getItem(storageKey)) ?? [];
    } catch {
        return [];
    }
};

// 저장소를 막았거나 가득 찼으면 남기지 못하고 이 화면에서만 보여 준다 (06 프론트 연동 5)
const saveRecentKeywords = (storageKey, keywords) => {
    try {
        localStorage.setItem(storageKey, JSON.stringify(keywords));
    } catch {
        // 남기지 못해도 검색은 그대로 된다
    }
};

export default function useRecentKeywords(storageKey, limit) {
    const [recentKeywords, setRecentKeywords] = useState([]);

    // 최근 검색어는 브라우저에만 있어서 서버에서 그린 화면과 어긋나지 않게 그린 뒤에 읽는다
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
