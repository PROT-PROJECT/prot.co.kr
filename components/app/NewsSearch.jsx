'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import NewsSearchSheet from "@/components/app/NewsSearchSheet";
import useQueryForm from "@/hooks/useQueryForm";

// 두 앱 소식 머리줄의 검색 아이콘과 그 아이콘이 띄우는 소식 검색 바텀시트 (NewsSearchSheet)
// 주소에 검색어(?search_word=)가 있으면 시트가 열린 채 시작한다. 시트에서 게시글로 갔다가 뒤로 돌아온 때다
// 주소를 읽어서 쓰는 쪽은 Suspense 로 감싸고, 기다리는 동안에는 같은 아이콘(NewsSearchButton)을 그린다

// variant: 'user', 'trainer', className: 아이콘 위 간격 (앱마다 머리줄 자리가 다르다)
// enabled: 결과를 부를 수 있는지 (트레이너앱은 지금 센터를 서버 값으로 맞춘 뒤에 부른다)
export default function NewsSearch({variant, className, enabled = true}) {
    const {form, setForm} = useQueryForm({search_word: ''});
    const [isOpen, setIsOpen] = useState(form.search_word !== '');

    return (
        <>
            <NewsSearchButton className={className} isOpen={isOpen} onClick={() => setIsOpen(true)}/>
            <NewsSearchSheet variant={variant} isOpen={isOpen} onClose={() => setIsOpen(false)} form={form} setForm={setForm} enabled={enabled}/>
        </>
    );
}

// Figma 검색 아이콘(회원앱 1:4886, 트레이너앱 1:9241)은 원과 손잡이 두 그림을 20px 상자 안에 겹쳐 그린다. 자리는 출력의 비율 자리(16.67%, 68.75% 에서 선 두께만큼 바깥)를 px 로 옮긴 값이다
// 아이콘이 열 소식 검색 화면은 Figma 에 없어 트레이너 이름 검색 시트(1:8116)와 같은 모양의 제목 검색 시트를 띄운다 (사용자 지시 11-26, 정해야할것 확정된 것 회원-1 일부)
// className: 아이콘 위 간격, isOpen: 띄운 시트가 열려 있는지, onClick: 시트 열기 (주소를 읽기 전에는 없다)
export function NewsSearchButton({className, isOpen = false, onClick}) {
    return (
        <button type="button" aria-label="검색" aria-haspopup="dialog" aria-expanded={isOpen} onClick={onClick} className={`relative size-[20px] flex-none cursor-pointer touch-target ${className}`}>
            <ThemeImg className="absolute top-[2.5px] left-[2.5px]" src="/images/user-news/icon_search_circle.svg" darkSrc="/images/user-news/icon_search_circle_dark.svg" width={13.3333} height={13.3333} alt=""/>
            <ThemeImg className="absolute top-[12.917px] left-[12.917px]" src="/images/user-news/icon_search_handle.svg" darkSrc="/images/user-news/icon_search_handle_dark.svg" width={4.58333} height={4.58333} alt=""/>
        </button>
    );
}
