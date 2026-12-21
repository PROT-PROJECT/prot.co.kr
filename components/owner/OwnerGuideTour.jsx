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

const spotlightPadding = 8;
const popoverGap = 20;
const viewportMargin = 16;

const arrowSize = 12;
const arrowEdgeMargin = 24;

const targetWaitMs = 6000;

const arrowBorderClassNames = {
    bottom: 'border-t border-l',
    top: 'border-b border-r',
    right: 'border-b border-l',
    left: 'border-t border-r',
};

const buttonClassName = `flex h-[36px] flex-none cursor-pointer items-center justify-center rounded-[10px] font-semibold whitespace-nowrap ${labelSmallClassName}`;

const findGuideTargets = (target) => [...document.querySelectorAll(`[data-owner-guide="${target}"]`)].filter(element => element.getClientRects().length > 0);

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

const keepInGuideView = (rect) => {
    const viewTop = document.querySelector('[data-owner-top-bar]').getBoundingClientRect().bottom + viewportMargin;
    const viewBottom = window.innerHeight - viewportMargin;
    const viewHeight = viewBottom - viewTop;
    const isInView = rect.top >= viewTop && rect.top + rect.height <= viewBottom;

    let offset = 0;
    if (rect.height > viewHeight) offset = rect.top - viewTop;
    else if (!isInView) offset = rect.top + rect.height / 2 - (viewTop + viewHeight / 2);

    const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;
    const nextScrollY = clamp(window.scrollY + offset, 0, maxScrollY);
    if (Math.abs(nextScrollY - window.scrollY) < 1) return;

    window.scrollTo({top: nextScrollY, behavior: 'instant'});
};

const getPopoverPosition = (rect, panel, viewport, preferredPlacement) => {
    const bottom = rect.top + rect.height;
    const right = rect.left + rect.width;
    const spaces = {
        bottom: viewport.height - bottom - popoverGap - viewportMargin - panel.height,
        top: rect.top - popoverGap - viewportMargin - panel.height,
        right: viewport.width - right - popoverGap - viewportMargin - panel.width,
        left: rect.left - popoverGap - viewportMargin - panel.width,
    };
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

const getCenteredPosition = (panel, viewport) => ({
    placement: null,
    top: Math.max(viewportMargin, (viewport.height - panel.height) / 2),
    left: Math.max(viewportMargin, (viewport.width - panel.width) / 2),
});

const getArrowStyle = ({placement, arrowOffset}) => {
    const edgeOffset = -(arrowSize / 2) - 1;
    const sideOffset = arrowOffset - arrowSize / 2;
    if (placement === 'bottom') return {top: edgeOffset, left: sideOffset};
    if (placement === 'top') return {bottom: edgeOffset, left: sideOffset};
    if (placement === 'right') return {left: edgeOffset, top: sideOffset};
    return {right: edgeOffset, top: sideOffset};
};

const getMeasureKey = ({stepIndex, targetRect, isMissing, panel, viewport}) => [
    stepIndex,
    isMissing,
    ...(targetRect === null ? ['none'] : [targetRect.top, targetRect.left, targetRect.width, targetRect.height].map(Math.round)),
    panel.width,
    panel.height,
    viewport.width,
    viewport.height,
].join();

const isFocusInOtherDialog = (panel) => {
    const focusedDialog = document.activeElement.closest('[aria-modal="true"]');
    return focusedDialog !== null && focusedDialog !== panel;
};

export default function OwnerGuideTour({onClose}) {
    const router = useRouter();
    const pathname = usePathname();
    const titleId = useId();
    const descriptionId = useId();
    const panelRef = useRef(null);
    const nextButtonRef = useRef(null);
    const pushedStepIndexRef = useRef(null);
    const arrivedStepIndexRef = useRef(null);
    const measureKeyRef = useRef(null);
    const [stepIndex, setStepIndex] = useState(0);
    const [measured, setMeasured] = useState(null);
    const step = ownerGuideSteps[stepIndex];
    const isFirstStep = stepIndex === 0;
    const isLastStep = stepIndex === ownerGuideSteps.length - 1;

    useOverlayLock(true, panelRef, onClose);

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

    const isReady = measured !== null && measured.stepIndex === stepIndex && (measured.targetRect !== null || measured.isMissing);
    let position = null;
    if (isReady) {
        position = measured.targetRect === null
            ? getCenteredPosition(measured.panel, measured.viewport)
            : getPopoverPosition(measured.targetRect, measured.panel, measured.viewport, step.placement);
    }

    const spotlightRect = measured === null ? null : measured.targetRect;
    const spotlightRadius = measured === null ? 0 : ownerGuideSteps[measured.stepIndex].spotlightRadius;

    useEffect(() => {
        if (isReady) nextButtonRef.current.focus({preventScroll: true});
    }, [isReady, stepIndex]);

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
            <div className={`absolute inset-0 ${spotlightRect === null ? 'bg-[rgba(0,0,0,0.45)]' : ''}`}/>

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
