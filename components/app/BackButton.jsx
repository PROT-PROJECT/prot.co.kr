'use client';

import ThemeImg from "@/components/ThemeImg";
import useGoBack from "@/hooks/useGoBack";
import {confirmLeave} from "@/lib/util/overlayStack";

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
