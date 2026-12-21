'use client';

import {useEffect, useId} from "react";
import Link from "next/link";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {useOwnerGuide} from "@/components/owner/OwnerGuideProvider";
import {
    bodySmallClassName,
    borderColorClassName,
    brandTextClassName,
    captionClassName,
    cardClassName,
    labelSmallClassName,
    primaryTextClassName,
    secondaryTextClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";
import {
    getGuideSeenStorageKey,
    getStartGuideHiddenStorageKey,
    getTaskDoneMap,
    shouldAutoStartGuide,
    startGuideShownCookieName,
    startGuideTasks,
} from "@/components/owner/ownerStartGuide";
import useLocalStorageValue, {saveLocalStorageValue} from "@/hooks/useLocalStorageValue";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useOwnerMembershipProductsQuery from "@/hooks/useOwnerMembershipProductsQuery";
import {removeCookie, setPermanentCookie} from "@/lib/util/cookieHelper";
import {showConfirm} from "@/lib/util/dialog";
import {hasOpenOverlay} from "@/lib/util/overlayStack";
import {formatDate} from "@/lib/util/utils";

const taskListClassName = 'mt-[14px] grid grid-cols-3 gap-[10px]';

const taskTileClassName = `flex h-full items-center gap-[12px] rounded-[14px] border px-[14px] py-[12px] ${borderColorClassName}`;

const taskTitleClassName = `block truncate font-bold ${labelSmallClassName} ${primaryTextClassName}`;

export default function DashboardStartGuideCard({wasShown}) {
    const titleId = useId();
    const {ownerId, isGuideOpen, openGuide} = useOwnerGuide();
    const centerQuery = useOwnerCenterQuery();
    const membershipQuery = useOwnerMembershipProductsQuery();
    const centerId = centerQuery.isSuccess ? centerQuery.data.id : null;
    const hiddenDate = useLocalStorageValue(centerId === null ? null : getStartGuideHiddenStorageKey(centerId));

    const isDataReady = centerQuery.isSuccess && membershipQuery.isSuccess;
    const taskDoneMap = isDataReady ? getTaskDoneMap(centerQuery.data, membershipQuery.data) : null;
    const doneCount = isDataReady ? startGuideTasks.filter(task => taskDoneMap[task.key]).length : 0;
    const isCardVisible = isDataReady && hiddenDate === null && doneCount < startGuideTasks.length;
    const isAutoStartCenter = isCardVisible && shouldAutoStartGuide(taskDoneMap);

    useEffect(() => {
        if (!isDataReady) return;

        if (isCardVisible) setPermanentCookie(startGuideShownCookieName, '1');
        else removeCookie(startGuideShownCookieName);
    }, [isDataReady, isCardVisible]);

    useEffect(() => {
        if (!isAutoStartCenter || ownerId === undefined || isGuideOpen) return;
        if (localStorage.getItem(getGuideSeenStorageKey(ownerId)) !== null) return;

        const frameId = requestAnimationFrame(() => {
            if (!hasOpenOverlay()) openGuide();
        });

        return () => cancelAnimationFrame(frameId);
    }, [isAutoStartCenter, ownerId, isGuideOpen, openGuide]);

    if (centerQuery.isError || membershipQuery.isError) return null;
    if (!isDataReady) return wasShown ? <StartGuideCardSkeleton titleId={titleId} onOpenGuide={openGuide}/> : null;
    if (!isCardVisible) return null;

    const hideCard = async () => {
        const isConfirmed = await showConfirm({
            title: '시작 가이드를 숨길까요?',
            description: '숨기면 이 브라우저에서는 이 센터의 시작 가이드가 다시 표시되지 않아요.',
            confirmLabel: '숨기기',
        });

        if (isConfirmed) saveLocalStorageValue(getStartGuideHiddenStorageKey(centerId), formatDate(new Date()));
    };

    return (
        <StartGuideCardFrame
            titleId={titleId}
            progress={<p className={`font-bold ${captionClassName} ${brandTextClassName}`}>{doneCount}/{startGuideTasks.length} 완료</p>}
            onOpenGuide={openGuide}
            onHide={hideCard}
        >
            <ol className={taskListClassName}>
                {startGuideTasks.map((task, index) => {
                    const isDone = taskDoneMap[task.key];

                    return (
                        <li key={task.key} className="min-w-0">
                            <Link href={task.href} className={`${taskTileClassName} transition-colors hover:bg-[var(--prot-color-text-primary-alpha-7)] dark:hover:bg-[var(--prot-dark-surface-selected)]`}>
                                {isDone ? (
                                    <span className="flex size-[28px] flex-none items-center justify-center rounded-full bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]">
                                        <Img className="size-[16px]" src="/images/app-common/icon_check_circle.svg" width={16} height={16} alt=""/>
                                    </span>
                                ) : (
                                    <span className={`flex size-[28px] flex-none items-center justify-center rounded-full border font-bold ${captionClassName} ${borderColorClassName} ${secondaryTextClassName}`}>
                                        {index + 1}
                                    </span>
                                )}
                                <span className="min-w-0 flex-1">
                                    <span className={taskTitleClassName}>{task.title}</span>
                                    <span className={`mt-[2px] block truncate font-normal ${captionClassName} ${isDone ? brandTextClassName : tertiaryTextClassName}`}>
                                        {isDone ? '완료' : task.description}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ol>
        </StartGuideCardFrame>
    );
}

function StartGuideCardFrame({titleId, progress, onOpenGuide, onHide, children}) {
    return (
        <section data-owner-guide="start-guide" aria-labelledby={titleId} className={`mx-[28px] mb-[24px] px-[19.67px] pt-[16.67px] pb-[19.66px] ${cardClassName}`}>
            <div className="flex items-start gap-[16px]">
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-[8px]">
                        <h2 id={titleId} className={`text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold ${primaryTextClassName}`}>시작 가이드</h2>
                        {progress}
                    </div>
                    <p className={`mt-[3px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>센터 운영 전에 해야 할 설정이에요</p>
                </div>
                <button type="button" aria-haspopup="dialog" onClick={onOpenGuide} className={`mt-[10px] flex-none cursor-pointer font-bold whitespace-nowrap ${bodySmallClassName} ${brandTextClassName}`}>
                    가이드 다시 보기
                </button>
                <button type="button" aria-label="시작 가이드 숨기기" aria-haspopup="dialog" onClick={onHide} disabled={onHide === undefined} className="mt-[4px] -mr-[6px] flex size-[32px] flex-none cursor-pointer items-center justify-center rounded-[8px] disabled:cursor-default">
                    <ThemeImg className="size-[18px]" src="/images/app-common/icon_close.svg" darkSrc="/images/app-common/icon_close_dark.svg" width={18} height={18} alt=""/>
                </button>
            </div>

            {children}
        </section>
    );
}

function StartGuideCardSkeleton({titleId, onOpenGuide}) {
    return (
        <StartGuideCardFrame titleId={titleId} progress={<Skeleton className="h-[12px] w-[44px] rounded-[4px]"/>} onOpenGuide={onOpenGuide}>
            <ol aria-busy="true" className={taskListClassName}>
                {startGuideTasks.map(task => (
                    <li key={task.key} className="min-w-0">
                        <div className={taskTileClassName}>
                            <Skeleton className="size-[28px] flex-none rounded-full"/>
                            <span className="min-w-0 flex-1">
                                <span className={taskTitleClassName}>{task.title}</span>
                                <Skeleton as="span" className="mt-[5px] mb-[3px] block h-[12px] w-[70%] rounded-[4px]"/>
                            </span>
                        </div>
                    </li>
                ))}
            </ol>
        </StartGuideCardFrame>
    );
}
