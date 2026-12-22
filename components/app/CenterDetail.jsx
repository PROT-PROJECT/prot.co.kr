'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import CenterDetailSheet from "@/components/app/CenterDetailSheet";

// 화살표 그림(icon_chevron.svg)은 같고 화면마다 돌린 방향만 다르다
// right: 회원앱 홈_회원(1:5768), 소식. down: 회원앱 마이 센터 줄(헬스장변경 시트를 띄운다, MypageProfileCard)
const chevronClassNames = {
    right: 'rotate-180 -scale-y-100',
    down: '-rotate-90 -scale-y-100',
};

const centerNameClassName = 'flex max-w-full min-w-0 items-center gap-[2px]';

function LocationIcon() {
    return <ThemeImg className="flex-none" src="/images/user-home/icon_location.svg" darkSrc="/images/user-home/icon_location_dark.svg" width={10} height={14} alt=""/>;
}

// 센터명 옆 화살표. 회원앱 마이 센터 줄도 아래 방향으로 쓴다
export function CenterChevronIcon({chevronDirection}) {
    return <ThemeImg className={`flex-none ${chevronClassNames[chevronDirection]}`} src="/images/user-home/icon_chevron.svg" darkSrc="/images/user-home/icon_chevron_dark.svg" width={14} height={14} alt=""/>;
}

// 홈 인사말 아래 센터명 버튼과 그 버튼이 띄우는 센터 자세히보기 바텀시트
// Figma 홈_회원(1:5768) 의 센터명(1:5773) 이 자세히보기(1:4387) 를 띄운다
// 트레이너앱 홈의 센터명(1:10663)도 같은 자세히보기(12:20448)를 띄웠지만, 수정본(12-04 반영)에서 센터명 줄이 근무 센터 선택으로 바뀌어 회원앱 홈과 소식만 쓴다
// chevronDirection: 센터명 옆 화살표 방향 (right, down)
// centerId, centerName: 지금 센터의 id 와 이름. 시트를 열 때 그 센터의 자세히보기(GET /api/centers/{center})를 부른다
// 회원앱 홈과 소식은 저장된 내 정보(useAuth 의 user)의 지금 센터를 넘긴다
export default function CenterDetail({chevronDirection = 'right', centerId, centerName}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setIsOpen(true)} className={`relative ${centerNameClassName} cursor-pointer before:absolute before:inset-x-0 before:-top-[8px] before:bottom-0`}>
                <LocationIcon/>
                {/* 센터명은 API 값이라 길면 한 줄로 말줄임한다 */}
                <span className="min-w-0 truncate font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{centerName}</span>
                <CenterChevronIcon chevronDirection={chevronDirection}/>
            </button>
            <CenterDetailSheet isOpen={isOpen} onClose={() => setIsOpen(false)} centerId={centerId}/>
        </>
    );
}
