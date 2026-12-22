import {useEffect, useMemo, useState} from "react";
import {parseAsArrayOf, parseAsInteger, parseAsString, useQueryStates} from "nuqs";
import {closeKeyboard} from "@/lib/util/utils";

// initialForm(값 타입) → nuqs 파서 맵. number=정수, 배열=문자열 배열, 그 외=문자열(각각 기본값 부여).
// word 는 initialForm 에 없는 페이지에서도 검색이 동작해야 하므로 항상 고정 파서로 포함. (구 DYNAMIC_KEYS 대체)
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

// closeKeyboardOnSearch: 검색하면 휴대폰 키보드를 내린다. 앱 화면에서 키보드의 검색(엔터)으로 검색한 뒤 결과 목록이 키보드에 가리지 않게 준다 (PC 화면은 이어서 검색어를 고칠 수 있게 주지 않는다)
export default function useQueryForm(initialForm = {}, {syncUrl = true, closeKeyboardOnSearch = false} = {}) {
    // 파서는 키/타입이 페이지마다 고정 — 매 렌더 새 리터럴이라 memo 로 참조 고정(첫 렌더 기준).
    // syncUrl 이 false 면 nuqs 에 키를 넘기지 않아 URL 을 읽지도 쓰지도 않는다.
    // 같은 URL 키를 쓰는 훅끼리는 값을 공유하므로(word 는 항상 포함) 한 페이지에 목록이 여럿이면 하나만 URL 에 두고 나머지는 syncUrl: false 로 쓴다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const parsers = useMemo(() => (syncUrl ? buildParsers(initialForm) : {}), []);

    // nuqs 가 URL↔form 양방향 동기화를 전담(기존 수동 useEffect/parseForm/isSameForm/stale-guard 제거).
    // history:'replace' = 필터 변경마다 히스토리 안 쌓음(기존 replaceState 와 동일), shallow(기본) = 서버 리렌더 없음.
    // 비어있지 않은 기본값을 ''로 비우면 기본값과 달라 URL 에 보존됨 → "필터 해제" 자동 처리.
    const [urlForm, setUrlForm] = useQueryStates(parsers, {history: 'replace'});
    const [localForm, setLocalForm] = useState(initialForm);

    const form = syncUrl ? urlForm : localForm;
    const setForm = syncUrl ? setUrlForm : setLocalForm;

    // 검색어는 '검색' 제출 전까지 URL 에 반영하지 않음 → 로컬 상태로 분리(타이핑마다 refetch 방지).
    const [searchTerm, setSearchTerm] = useState(form.word ?? '');

    // 외부 네비게이션(사이드바/뒤로가기)으로 word 가 바뀌면 입력창도 맞춘다.
    // 타이핑은 searchTerm 만 바꾸고 form.word 는 제출 때만 바뀌므로 이 effect 는 그때만 발화 → 루프 없음.
    useEffect(() => {
        setSearchTerm(form.word ?? '');
    }, [form.word]);

    const clearForm = () => {
        // nuqs 는 null 을 넘기면 관리 중인 모든 파라미터를 기본값으로 리셋(URL 정리). 로컬 상태는 initialForm 으로 되돌린다
        setForm(syncUrl ? null : initialForm);
        setSearchTerm('');
    };

    const search = (e) => {
        e?.preventDefault();
        // 로컬 상태(useState)는 넘긴 객체로 통째로 바뀌므로 이전 값을 펼쳐서 넘긴다
        setForm((prev) => {
            const nextForm = {...prev, word: searchTerm};
            // 페이지가 있는 목록이면 첫 페이지로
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
