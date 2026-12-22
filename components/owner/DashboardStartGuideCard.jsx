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

// 대시보드 위쪽 시작 가이드 카드 (사용자 지시 12-11, 정해야할것 대표-17). 새 센터 대표가 운영 전에 해야 할 설정 6가지를 칸으로 보여주고, 칸을 누르면 그 설정 화면으로 간다
// Figma 에 시안이 없어 기존 대표 웹 부품(대시보드 카드 모양과 제목 줄)으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
// 마친 설정은 받은 센터 정보와 회원권 상품으로 체크한다 (ownerStartGuide.js 의 getTaskDoneMap). 모두 마치면 카드를 그리지 않는다
// 기본 설정(헬스장 정보, 회원권, 트레이너, 회원)이 남은 센터에서 이 기기로 코치마크를 본 적 없는 대표에게는 카드가 뜰 때 코치마크를 띄운다 (OwnerGuideTour). 가이드 다시 보기로 다시 띄운다
// 숨기기(X)를 누르면 이 기기에서 지금 센터의 카드를 다시 그리지 않는다. 체크인 비콘이나 토스페이먼츠 결제를 쓰지 않는 센터는 할 일이 끝나지 않아 카드를 직접 숨긴다
// 받는 동안은 지난번에 카드가 보였던 브라우저(쿠키 startGuideShownCookieName)에서만 같은 배치와 크기의 스켈레톤을 그린다
//   카드가 보이던 대표는 아래 카드가 밀리지 않고, 설정을 마친 대표는 대시보드를 열 때마다 스켈레톤이 보였다가 사라지지 않는다
//   받지 못하면 그리지 않는다 (오류는 axiosInstance 가 공용 알림으로 띄운다)

const taskListClassName = 'mt-[14px] grid grid-cols-3 gap-[10px]';

// 할 일 칸. 받은 뒤의 칸(링크)과 스켈레톤 칸이 같은 크기로 그려지게 같이 쓴다
const taskTileClassName = `flex h-full items-center gap-[12px] rounded-[14px] border px-[14px] py-[12px] ${borderColorClassName}`;

const taskTitleClassName = `block truncate font-bold ${labelSmallClassName} ${primaryTextClassName}`;

// wasShown: 지난번에 이 브라우저에서 카드가 보였는지 (대시보드 페이지가 쿠키로 읽어 넘긴다)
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

    // 카드가 보였는지 쿠키에 남긴다. 다음에 대시보드를 열면 페이지가 읽어서 받기 전부터 스켈레톤을 그린다
    useEffect(() => {
        if (!isDataReady) return;

        if (isCardVisible) setPermanentCookie(startGuideShownCookieName, '1');
        else removeCookie(startGuideShownCookieName);
    }, [isDataReady, isCardVisible]);

    // 이 기기에서 코치마크를 본 적 없는 대표면 띄운다. 본 날은 코치마크를 닫을 때 남긴다 (OwnerGuideProvider)
    // 다른 창(문의 패널, 확인 모달 등)이 열려 있으면 코치마크가 그 창 아래에 깔려서 띄우지 않는다. 같은 때 열리는 창도 걸러지게 다음 프레임에 본다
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
                                {/* 마친 설정은 붉은 원에 체크, 남은 설정은 순서 번호 */}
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

// 카드 틀 (대시보드 카드 모양과 제목 줄, DashboardJournalCard). 받은 뒤의 카드와 스켈레톤이 같이 쓴다. 코치마크 첫 단계가 이 카드를 짚는다
// progress: 제목 옆 진행 수, onOpenGuide: 가이드 다시 보기, onHide: 숨기기 (스켈레톤은 지점을 아직 몰라 없고 버튼을 막는다), children: 할 일 칸 목록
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

// 받는 동안의 카드. 할 일 제목은 정해진 글자라 그대로 두고, 마쳤는지에 따라 바뀌는 원과 칸 아래 글자, 진행 수만 회색 상자로 둔다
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
                                {/* 칸 아래 글자 줄 (Caption 12px, 줄 높이 18px. 위 여백 2px 에 줄 높이와의 차이 3px 를 더한다) */}
                                <Skeleton as="span" className="mt-[5px] mb-[3px] block h-[12px] w-[70%] rounded-[4px]"/>
                            </span>
                        </div>
                    </li>
                ))}
            </ol>
        </StartGuideCardFrame>
    );
}
