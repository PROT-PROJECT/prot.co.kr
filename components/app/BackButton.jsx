'use client';

import ThemeImg from "@/components/ThemeImg";
import useGoBack from "@/hooks/useGoBack";
import {confirmLeave} from "@/lib/util/overlayStack";

// 앱 화면 왼쪽 위 뒤로가기. 이전 화면으로 돌아간다
// 돌아가는 동작은 useGoBack 이 맡는다. 이 화면을 바로 열어 돌아갈 기록이 없으면 fallbackHref 로 간다
// 저장하지 않은 수정이 있는 화면이면 돌아가기 전에 나갈지 묻는다 (useLeaveConfirm)
// onBack: 이전 화면으로 돌아가는 대신 부를 함수 (화면을 옮기지 않고 겹쳐 띄운 약관 글의 닫기, PolicyOverlay)
// icon: back(왼쪽 화살표), close(X). 진행 화면처럼 Figma 가 X 로 그린 닫기도 같은 동작이라 아이콘만 바꾼다
const icons = {
    back: {src: '/images/app-common/icon_chevron_left.svg', darkSrc: '/images/app-common/icon_chevron_left_dark.svg', alt: '뒤로가기'},
    close: {src: '/images/app-common/icon_close.svg', darkSrc: '/images/app-common/icon_close_dark.svg', alt: '닫기'},
};

export default function BackButton({fallbackHref, onBack = null, className = '', icon = 'back'}) {
    const iconImage = icons[icon];
    const goBack = useGoBack(fallbackHref);

    const handleClick = () => {
        if (onBack !== null) {
            onBack();
            return;
        }
        confirmLeave().then(isConfirmed => {
            if (isConfirmed) goBack();
        });
    };

    return (
        <button type="button" onClick={handleClick} className={`relative block size-[22px] cursor-pointer touch-target ${className}`}>
            <ThemeImg src={iconImage.src} darkSrc={iconImage.darkSrc} width={22} height={22} alt={iconImage.alt}/>
        </button>
    );
}
