'use client';

import {useEffect} from "react";

/*
 * 상태바 자리를 앱 바탕색으로 덮어, 스크롤한 내용이 시계와 겹치지 않게 한다.
 * iOS 는 키보드가 올라오면 화면이 줄지 않고 보이는 영역만 밀려서 고정 요소가 화면 밖이나 키보드 뒤로 간다.
 * 밀린 만큼을 --vv-top(위), --vv-bottom(아래)에 담고 덮개와 대화 화면의 머리줄, 입력 줄이 따라간다.
 * 키보드가 떠 있으면 --vv-safe-bottom 을 0 으로 두어 입력 줄의 홈바 여백을 없앤다.
 * 안드로이드 앱(웹뷰)은 화면이 줄어서 두 값이 0 이다.
 */
export default function StatusBarCover() {
    useEffect(() => {
        const viewport = window.visualViewport;
        if (!viewport) return;

        const rootStyle = document.documentElement.style;
        const update = () => {
            const isZoomed = viewport.scale !== 1;
            const top = isZoomed ? 0 : viewport.offsetTop;
            const bottom = isZoomed ? 0 : Math.max(0, document.documentElement.clientHeight - viewport.height - viewport.offsetTop);

            rootStyle.setProperty('--vv-top', `${top}px`);
            rootStyle.setProperty('--vv-bottom', `${bottom}px`);

            // 150px 넘게 가려지면 화면 키보드다 (외장 키보드의 보조 막대는 그보다 낮다)
            if (!isZoomed && document.documentElement.clientHeight - viewport.height > 150) rootStyle.setProperty('--vv-safe-bottom', '0px');
            else rootStyle.removeProperty('--vv-safe-bottom');
        };

        viewport.addEventListener('resize', update);
        viewport.addEventListener('scroll', update);
        update();

        return () => {
            viewport.removeEventListener('resize', update);
            viewport.removeEventListener('scroll', update);
            rootStyle.removeProperty('--vv-top');
            rootStyle.removeProperty('--vv-bottom');
            rootStyle.removeProperty('--vv-safe-bottom');
        };
    }, []);

    return <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-[var(--vv-top,0px)] z-[15] mx-auto h-[env(safe-area-inset-top)] max-w-[var(--app-max-width)] bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]"/>;
}
