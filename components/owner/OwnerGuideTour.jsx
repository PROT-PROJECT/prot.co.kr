'use client';

import {useEffect, useId, useRef, useState} from "react";
import {usePathname, useRouter} from "next/navigation";
import {ownerGuideSteps} from "@/components/owner/ownerStartGuide";
import {
    bodySmallClassName,
    borderColorClassName,
    brandTextClassName,
    captionClassName,
    labelSmallClassName,
    primaryTextClassName,
    secondaryTextClassName,
    surfaceClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";
import useOverlayLock from "@/hooks/useOverlayLock";
import {clamp} from "@/lib/util/utils";

/*
 * 대표 웹 코치마크 (시작 가이드 안내, ownerStartGuide.js 의 단계). 화면에 딤을 깔고 단계마다 짚는 요소만 밝게 남긴 뒤, 옆 말풍선의 화살표로 가리킨다
 * Figma 에 시안이 없어 기존 대표 웹 부품(카드 모서리, 글자, 버튼 색)으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
 * 단계의 화면이 지금 화면과 다르면 그 화면으로 옮기고, 짚을 요소(data-owner-guide)가 그려질 때까지 기다린다
 *   6초 안에 그려지지 않으면(받기 실패로 카드를 그리지 않은 때 등) 짚지 않고 말풍선만 가운데에 띄워 다음 단계로 넘어갈 수 있게 한다
 *   단계 화면에 온 뒤 다른 화면으로 옮겨지면(브라우저 뒤로가기, 앞으로가기) 그 화면에는 짚을 요소가 없어서 건너뛰기처럼 닫는다
 * 짚는 자리는 매 프레임 다시 잰다. 받은 뒤 카드 높이가 바뀌거나 창 크기가 바뀌어도 밝게 남긴 자리와 말풍선이 따라가고, 짚는 요소가 머리줄(OwnerTopBar) 아래 보이는 곳을 벗어나면 다시 스크롤한다
 * 말풍선은 띄울 자리를 잴 때까지 보이지 않게(visibility hidden) 둬서, 화면을 옮기는 동안 키보드로 다음 단계를 눌러 단계를 건너뛰지 않게 한다
 * 열려 있는 동안 뒤 화면은 누를 수 없고 스크롤도 막는다 (useOverlayLock). 딤을 눌러도 닫히지 않고 건너뛰기, 완료, Esc 로 닫는다. Tab 은 말풍선 버튼 사이만 돈다
 * 말풍선은 단계에 정한 쪽(placement)에 두고, 그쪽 자리가 모자라면 아래, 위, 오른쪽, 왼쪽 순으로 들어가는 쪽에 둔다
 * 딤 색은 대표 웹 가운데 모달과 같은 rgba(0,0,0,0.45) 다. 공용 알림(DialogHost, z-50)이 코치마크 위에 뜨도록 z-40 에 둔다
 */

// 밝게 남기는 자리의 둘레 여백, 짚는 요소와 말풍선 사이, 말풍선과 창 끝 사이 (짚는 요소와 머리줄 사이도 이만큼 띄운다)
const spotlightPadding = 8;
const popoverGap = 20;
const viewportMargin = 16;

// 화살표(돌린 네모) 크기와, 화살표가 말풍선 모서리에 붙지 않게 둘 최소 거리
const arrowSize = 12;
const arrowEdgeMargin = 24;

// 짚을 요소를 기다리는 시간
const targetWaitMs = 6000;

// 화살표 테두리. 돌린 네모의 두 변만 그려 말풍선 테두리와 이어지게 한다 (키는 말풍선이 짚는 요소의 어느 쪽에 있는지)
const arrowBorderClassNames = {
    bottom: 'border-t border-l',
    top: 'border-b border-r',
    right: 'border-b border-l',
    left: 'border-t border-r',
};

const buttonClassName = `flex h-[36px] flex-none cursor-pointer items-center justify-center rounded-[10px] font-semibold whitespace-nowrap ${labelSmallClassName}`;

// 짚을 요소들. 화면에 그려지지 않은 요소는 뺀다
const findGuideTargets = (target) => [...document.querySelectorAll(`[data-owner-guide="${target}"]`)].filter(element => element.getClientRects().length > 0);

// 요소들을 모두 감싸는 자리 (창 기준)
const getUnionRect = (elements) => {
    const rects = elements.map(element => element.getBoundingClientRect());
    const top = Math.min(...rects.map(rect => rect.top));
    const left = Math.min(...rects.map(rect => rect.left));

    return {
        top,
        left,
        width: Math.max(...rects.map(rect => rect.right)) - left,
        height: Math.max(...rects.map(rect => rect.bottom)) - top,
    };
};

// 짚는 자리가 머리줄 아래 보이는 곳에 다 들어오지 않으면 스크롤한다. 들어가는 높이면 가운데에 두고, 더 크면 위 끝을 머리줄 아래에 맞춘다
// 머리줄은 sticky 라 아래 끝(data-owner-top-bar)을 재서 그 아래부터 보이는 곳으로 본다
// 매 프레임 부르므로 이미 그 자리이거나 더 스크롤할 수 없으면 아무것도 하지 않는다
// 밝게 남긴 자리가 스크롤을 늦게 따라가지 않게 바로 옮긴다 (단계를 넘길 때 밝은 자리가 옮겨가는 전환은 따로 있다)
const keepInGuideView = (rect) => {
    const viewTop = document.querySelector('[data-owner-top-bar]').getBoundingClientRect().bottom + viewportMargin;
    const viewBottom = window.innerHeight - viewportMargin;
    const viewHeight = viewBottom - viewTop;
    const isInView = rect.top >= viewTop && rect.top + rect.height <= viewBottom;

    let offset = 0;
    if (rect.height > viewHeight) offset = rect.top - viewTop;
    else if (!isInView) offset = rect.top + rect.height / 2 - (viewTop + viewHeight / 2);

    // 창이 대표 웹 최소 폭보다 좁으면 짚는 자리가 옆으로 벗어날 수 있어 가로도 맞춘다
    let offsetX = 0;
    const viewRight = window.innerWidth - viewportMargin;
    if (rect.left < viewportMargin) offsetX = rect.left - viewportMargin;
    else if (rect.left + rect.width > viewRight) offsetX = Math.min(rect.left + rect.width - viewRight, rect.left - viewportMargin);

    const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;
    const nextScrollY = clamp(window.scrollY + offset, 0, maxScrollY);
    const maxScrollX = document.documentElement.scrollWidth - window.innerWidth;
    const nextScrollX = clamp(window.scrollX + offsetX, 0, maxScrollX);
    if (Math.abs(nextScrollY - window.scrollY) < 1 && Math.abs(nextScrollX - window.scrollX) < 1) return;

    window.scrollTo({top: nextScrollY, left: nextScrollX, behavior: 'instant'});
};

// 말풍선 자리와 화살표 자리. rect: 짚는 자리, panel: 말풍선 크기, viewport: 창 크기, preferredPlacement: 단계에 정한 쪽
// 긴 카드는 일부만 보일 수 있어서 옆에 둘 때는 보이는 부분의 가운데에 맞춘다
// arrowOffset: 화살표 가운데가 말풍선 왼쪽 끝(위, 아래에 둘 때)이나 위 끝(옆에 둘 때)에서 떨어진 거리
const getPopoverPosition = (rect, panel, viewport, preferredPlacement) => {
    const bottom = rect.top + rect.height;
    const right = rect.left + rect.width;
    const spaces = {
        bottom: viewport.height - bottom - popoverGap - viewportMargin - panel.height,
        top: rect.top - popoverGap - viewportMargin - panel.height,
        right: viewport.width - right - popoverGap - viewportMargin - panel.width,
        left: rect.left - popoverGap - viewportMargin - panel.width,
    };
    // 어느 쪽에도 다 들어가지 않으면 가장 덜 모자란 쪽에 두고 창 안으로 당긴다. 말풍선이 창보다 크면 왼쪽 위 끝에 맞춘다
    const placement = [preferredPlacement, 'bottom', 'top', 'right', 'left'].find(side => spaces[side] >= 0)
        ?? Object.keys(spaces).reduce((best, side) => (spaces[side] > spaces[best] ? side : best));
    const maxLeft = Math.max(viewportMargin, viewport.width - viewportMargin - panel.width);
    const maxTop = Math.max(viewportMargin, viewport.height - viewportMargin - panel.height);

    if (placement === 'bottom' || placement === 'top') {
        const centerX = rect.left + rect.width / 2;
        const left = clamp(centerX - panel.width / 2, viewportMargin, maxLeft);
        const top = clamp(placement === 'bottom' ? bottom + popoverGap : rect.top - popoverGap - panel.height, viewportMargin, maxTop);
        return {placement, top, left, arrowOffset: clamp(centerX - left, arrowEdgeMargin, panel.width - arrowEdgeMargin)};
    }

    const visibleCenterY = (clamp(rect.top, 0, viewport.height) + clamp(bottom, 0, viewport.height)) / 2;
    const top = clamp(visibleCenterY - panel.height / 2, viewportMargin, maxTop);
    const left = clamp(placement === 'right' ? right + popoverGap : rect.left - popoverGap - panel.width, viewportMargin, maxLeft);
    return {placement, top, left, arrowOffset: clamp(visibleCenterY - top, arrowEdgeMargin, panel.height - arrowEdgeMargin)};
};

// 짚을 요소를 찾지 못했을 때 말풍선을 창 가운데에 둔다 (화살표 없음)
const getCenteredPosition = (panel, viewport) => ({
    placement: null,
    top: Math.max(viewportMargin, (viewport.height - panel.height) / 2),
    left: Math.max(viewportMargin, (viewport.width - panel.width) / 2),
});

// 화살표 자리. 가운데를 말풍선 바깥 테두리 선에 둔다
const getArrowStyle = ({placement, arrowOffset}) => {
    const edgeOffset = -(arrowSize / 2) - 1;
    const sideOffset = arrowOffset - arrowSize / 2;
    if (placement === 'bottom') return {top: edgeOffset, left: sideOffset};
    if (placement === 'top') return {bottom: edgeOffset, left: sideOffset};
    if (placement === 'right') return {left: edgeOffset, top: sideOffset};
    return {right: edgeOffset, top: sideOffset};
};

// 잰 값이 바뀌었는지 볼 글자. 소수점 아래 차이로 매 프레임 다시 그리지 않게 반올림한다
const getMeasureKey = ({stepIndex, targetRect, isMissing, panel, viewport}) => [
    stepIndex,
    isMissing,
    ...(targetRect === null ? ['none'] : [targetRect.top, targetRect.left, targetRect.width, targetRect.height].map(Math.round)),
    panel.width,
    panel.height,
    viewport.width,
    viewport.height,
].join();

// 초점이 코치마크 위에 뜬 다른 창(공용 알림 등)에 있는지. 그 창의 Tab, Esc 는 가로채지 않는다
const isFocusInOtherDialog = (panel) => {
    const focusedDialog = document.activeElement.closest('[aria-modal="true"]');
    return focusedDialog !== null && focusedDialog !== panel;
};

// onClose: 건너뛰기, 완료, Esc 를 누르거나 단계 화면을 벗어났을 때 부른다 (닫고 본 날을 남긴다, OwnerGuideProvider)
export default function OwnerGuideTour({onClose}) {
    const router = useRouter();
    const pathname = usePathname();
    const titleId = useId();
    const descriptionId = useId();
    const panelRef = useRef(null);
    const nextButtonRef = useRef(null);
    // 이 단계 화면으로 옮기라고 보낸 단계. 옮기는 동안 다시 보내지 않는다
    const pushedStepIndexRef = useRef(null);
    // 이 단계 화면에 온 단계. 온 뒤에 주소가 바뀌면 코치마크가 옮긴 것이 아니라서 닫는다
    const arrivedStepIndexRef = useRef(null);
    // 마지막으로 잰 값의 글자 (getMeasureKey). 같으면 다시 그리지 않는다
    const measureKeyRef = useRef(null);
    const [stepIndex, setStepIndex] = useState(0);
    // 마지막으로 잰 값. stepIndex: 잰 단계, targetRect: 짚는 자리 (찾지 못했으면 null), isMissing: 기다려도 찾지 못함, panel: 말풍선 크기, viewport: 창 크기
    const [measured, setMeasured] = useState(null);
    const step = ownerGuideSteps[stepIndex];
    const isFirstStep = stepIndex === 0;
    const isLastStep = stepIndex === ownerGuideSteps.length - 1;

    useOverlayLock(true, panelRef, onClose);

    // 단계의 화면으로 옮긴다. 스크롤은 짚을 요소를 찾은 뒤 직접 한다
    useEffect(() => {
        if (pathname === step.path) {
            arrivedStepIndexRef.current = stepIndex;
            return;
        }
        if (arrivedStepIndexRef.current === stepIndex) {
            onClose();
            return;
        }
        if (pushedStepIndexRef.current === stepIndex) return;

        pushedStepIndexRef.current = stepIndex;
        router.push(step.path, {scroll: false});
    }, [pathname, router, step.path, stepIndex, onClose]);

    // 짚을 요소를 찾고 매 프레임 자리를 잰다
    useEffect(() => {
        const startedAt = performance.now();
        let frameId;

        const measure = () => {
            const elements = pathname === step.path ? findGuideTargets(step.target) : [];
            if (elements.length > 0) keepInGuideView(getUnionRect(elements));

            const targetRect = elements.length > 0 ? getUnionRect(elements) : null;
            const nextMeasured = {
                stepIndex,
                targetRect,
                isMissing: targetRect === null && performance.now() - startedAt > targetWaitMs,
                panel: {width: panelRef.current.offsetWidth, height: panelRef.current.offsetHeight},
                viewport: {width: window.innerWidth, height: window.innerHeight},
            };
            const measureKey = getMeasureKey(nextMeasured);
            if (measureKey !== measureKeyRef.current) {
                measureKeyRef.current = measureKey;
                setMeasured(nextMeasured);
            }
            frameId = requestAnimationFrame(measure);
        };

        frameId = requestAnimationFrame(measure);
        return () => cancelAnimationFrame(frameId);
    }, [pathname, step.path, step.target, stepIndex]);

    // 이 단계 말풍선을 띄울 수 있는지. 짚을 요소를 찾았거나 기다려도 찾지 못했으면 띄운다
    const isReady = measured !== null && measured.stepIndex === stepIndex && (measured.targetRect !== null || measured.isMissing);
    let position = null;
    if (isReady) {
        position = measured.targetRect === null
            ? getCenteredPosition(measured.panel, measured.viewport)
            : getPopoverPosition(measured.targetRect, measured.panel, measured.viewport, step.placement);
    }

    // 밝게 남긴 자리는 앞 단계 자리를 새 단계 자리를 잴 때까지 둬서, 같은 화면의 다음 단계로 넘길 때 옮겨가는 전환이 보이게 한다
    const spotlightRect = measured === null ? null : measured.targetRect;
    const spotlightRadius = measured === null ? 0 : ownerGuideSteps[measured.stepIndex].spotlightRadius;

    // 말풍선이 뜨면 다음(완료) 버튼에 초점을 둔다
    useEffect(() => {
        if (isReady) nextButtonRef.current.focus({preventScroll: true});
    }, [isReady, stepIndex]);

    // Esc 로 닫고, Tab 은 말풍선 버튼 사이만 돈다 (화면을 옮기며 초점이 말풍선 밖에 있어도 말풍선 버튼으로 들어온다)
    useEffect(() => {
        const handleKeyDown = (event) => {
            if ((event.key !== 'Escape' && event.key !== 'Tab') || isFocusInOtherDialog(panelRef.current)) return;

            event.preventDefault();
            if (event.key === 'Escape') {
                onClose();
                return;
            }

            const buttons = [...panelRef.current.querySelectorAll('button')];
            const currentIndex = buttons.indexOf(document.activeElement);
            const nextIndex = currentIndex === -1 ? 0 : (currentIndex + (event.shiftKey ? buttons.length - 1 : 1)) % buttons.length;
            buttons[nextIndex].focus({preventScroll: true});
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-40">
            {/* 뒤 화면 누르기를 막는 막. 짚을 요소를 기다리는 동안과 찾지 못한 단계는 이 막이 딤이다 */}
            <div className={`absolute inset-0 ${spotlightRect === null ? 'bg-[rgba(0,0,0,0.45)]' : ''}`}/>

            {/* 짚는 요소만 밝게 남기고 둘레를 딤으로 덮는다 (넓은 그림자). 누르기는 위 막이 받는다 */}
            {spotlightRect !== null && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] transition-[top,left,width,height,border-radius] duration-300 ease-out motion-reduce:transition-none"
                    style={{
                        top: spotlightRect.top - spotlightPadding,
                        left: spotlightRect.left - spotlightPadding,
                        width: spotlightRect.width + spotlightPadding * 2,
                        height: spotlightRect.height + spotlightPadding * 2,
                        borderRadius: spotlightRadius,
                    }}
                />
            )}

            {/* 말풍선. 크기를 재야 해서 띄우기 전에도 그려 두고 visibility 로 숨긴다 (display 로 숨기면 크기를 잴 수 없다)
                숨긴 동안은 inert 로 버튼에 초점이 가거나 눌리지 않게 한다. 다음을 누른 버튼에 초점이 남아 있어도 풀린다 */}
            <div
                ref={panelRef}
                inert={!isReady}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
                tabIndex={-1}
                className={`absolute w-[340px] max-w-[calc(100vw-32px)] rounded-[var(--prot-shared-cornerradius-18,18px)] border p-[20px] shadow-[0px_24px_60px_0px_rgba(23,23,23,0.28)] outline-none dark:shadow-none ${borderColorClassName} ${surfaceClassName} ${isReady ? 'visible opacity-100 transition-opacity duration-150 motion-reduce:transition-none' : 'invisible opacity-0'}`}
                style={position === null ? {top: 0, left: 0} : {top: position.top, left: position.left}}
            >
                {position !== null && position.placement !== null && (
                    <span
                        aria-hidden="true"
                        className={`absolute size-[12px] rotate-45 ${arrowBorderClassNames[position.placement]} ${borderColorClassName} ${surfaceClassName}`}
                        style={getArrowStyle(position)}
                    />
                )}

                <p className={`relative font-bold ${captionClassName} ${brandTextClassName}`}>
                    {stepIndex + 1} / {ownerGuideSteps.length}
                </p>
                <h2 id={titleId} className={`relative mt-[4px] font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{step.title}</h2>
                <p id={descriptionId} className={`relative mt-[6px] font-normal break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>{step.body}</p>

                <div className="relative mt-[18px] flex items-center gap-[8px]">
                    {!isLastStep && (
                        <button type="button" onClick={onClose} className={`${buttonClassName} -ml-[4px] px-[4px] ${tertiaryTextClassName}`}>건너뛰기</button>
                    )}
                    <div className="ml-auto flex gap-[8px]">
                        {!isFirstStep && (
                            <button type="button" onClick={() => setStepIndex(index => index - 1)} className={`${buttonClassName} border px-[14px] ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}>
                                이전
                            </button>
                        )}
                        <button
                            ref={nextButtonRef}
                            type="button"
                            onClick={isLastStep ? onClose : () => setStepIndex(index => index + 1)}
                            className={`${buttonClassName} bg-[var(--prot-color-brand-primary)] px-[16px] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`}
                        >
                            {isLastStep ? '완료' : '다음'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
