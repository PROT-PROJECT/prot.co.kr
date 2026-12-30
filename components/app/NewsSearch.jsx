'use client';

import {parseAsString, useQueryState} from "nuqs";
import ThemeImg from "@/components/ThemeImg";

// 두 앱 소식 머리줄의 검색 아이콘. 누르면 주소에 빈 검색어(?search_word=)를 두고, 소식 화면(NewsNoticeBoard)이 검색칸을 그린다
// 검색 중에는 시안대로 아이콘을 숨긴다
// 주소를 읽어서 쓰는 쪽은 Suspense 로 감싸고, 기다리는 동안에는 같은 아이콘(NewsSearchButton)을 그린다

// className: 아이콘 위 간격 (앱마다 머리줄 자리가 다르다)
export default function NewsSearch({className}) {
    const [searchWord, setSearchWord] = useQueryState('search_word', parseAsString);

    if (searchWord !== null) return null;

    return <NewsSearchButton className={className} onClick={() => setSearchWord('')}/>;
}

// Figma 검색 아이콘(회원앱 1:4886, 트레이너앱 1:9241)은 원과 손잡이 두 그림을 20px 상자 안에 겹쳐 그린다. 자리는 출력의 비율 자리(16.67%, 68.75% 에서 선 두께만큼 바깥)를 px 로 옮긴 값이다
// className: 아이콘 위 간격, onClick: 검색 열기 (주소를 읽기 전에는 없다)
export function NewsSearchButton({className, onClick}) {
    return (
        <button type="button" aria-label="검색" onClick={onClick} className={`relative size-[20px] flex-none cursor-pointer touch-target ${className}`}>
            <ThemeImg className="absolute top-[2.5px] left-[2.5px]" src="/images/user-news/icon_search_circle.svg" darkSrc="/images/user-news/icon_search_circle_dark.svg" width={13.3333} height={13.3333} alt=""/>
            <ThemeImg className="absolute top-[12.917px] left-[12.917px]" src="/images/user-news/icon_search_handle.svg" darkSrc="/images/user-news/icon_search_handle_dark.svg" width={4.58333} height={4.58333} alt=""/>
        </button>
    );
}
