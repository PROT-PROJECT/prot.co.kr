'use client';

import {useEffect, useId, useState} from "react";
import Link from "next/link";
import Img from "@/components/Img";
import CenterModal from "@/components/app/CenterModal";
import useAuth from "@/hooks/useAuth";
import useGrowthQuery from "@/hooks/useGrowthQuery";
import useLessonConfirmationsQuery from "@/hooks/useLessonConfirmationsQuery";
import {formatDate} from "@/lib/util/utils";

/*
 * 처음 로그인했을 때 홈에 띄우는 출석 광고 배너. Figma 수정본 처음 로그인시 광고 배너(1085:7516) 350x264 기준
 * Figma 에 띄우는 연결과 다크 시안이 없다. 프레임 이름대로 회원이 로그인해 홈에 처음 왔을 때 가운데 모달로 한 번 띄운다 (정해야할것 회원-21)
 *   본 것은 이 기기에 계정별로 남긴다 (localStorage). [체크인 보기], X, 딤, 기기 뒤로가기 중 하나로 닫으면 본 것이다
 * [체크인 보기] 는 체크인(1:5858, /check-in)으로 가고, X 와 딤은 닫는다
 * 오늘 새 칭호를 받았으면(GET /api/growth 의 new_xp_title) 홈 출석과 칭호 요약(HomeGrowthCard)이 칭호 흐름을 보여주는데 광고 딤이 그 흐름을 가려서, 그날은 띄우지 않고 다음에 홈에 올 때 띄운다
 * 배너는 화면 양옆 20px 을 둔 350px 판이고 그림은 오른쪽 위에 붙어 있다. 좁은 화면에서는 그림이 제목 뒤로 들어가 제목이 가리지 않게 그림을 먼저 그린다
 * 다크 시안이 없어 바탕과 글자는 다른 다크 카드와 같은 색으로 바꾼다
 */

const seenStorageKey = (userId) => `attendance_ad_seen:${userId}`;

// Figma 글자색 #201d1c 는 색 이름이 없는 값이다
const textClassName = 'text-[#201d1c] dark:text-[color:var(--prot-dark-text-primary)]';

export default function AttendanceAdModal() {
    const {user} = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const titleId = useId();
    // 로그인 정보는 하이드레이션 뒤에 생겨서 처음 그릴 때는 없을 수 있다
    const userId = user?.id;
    // 홈 출석과 칭호 요약과 같은 쿼리라 다시 부르지 않는다. 받는 중에는 data 가 없다
    const {data: growth} = useGrowthQuery();
    const hasNewTitle = growth !== undefined && growth.new_xp_title !== null;

    // 수업 확인 창이 먼저다. 확인할 수업이 있으면 광고는 답한 뒤에 띄운다
    const {data: pendingLessons} = useLessonConfirmationsQuery();
    const hasPendingLesson = pendingLessons === undefined || pendingLessons.length > 0;

    useEffect(() => {
        if (userId === undefined || growth === undefined || hasNewTitle || hasPendingLesson) return;
        if (localStorage.getItem(seenStorageKey(userId)) !== null) return;

        setIsOpen(true);
    }, [userId, growth, hasNewTitle, hasPendingLesson]);

    const close = () => {
        localStorage.setItem(seenStorageKey(userId), formatDate(new Date()));
        setIsOpen(false);
    };

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={close}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.65)]"
            labelledBy={titleId}
            sidePaddingClassName="px-[20px]"
            panelClassName="relative h-[264px] overflow-clip rounded-[24px] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]"
        >
            {/* Figma 배너 바탕은 brand 4% 다. 모달 판이 비치지 않게 흰 판 위에 깐다 */}
            <span className="pointer-events-none absolute inset-0 bg-[var(--prot-color-brand-primary-alpha-4)]"/>
            <span className="pointer-events-none absolute top-[27px] right-[15px] h-[128.25px] w-[171px]">
                <Img className="object-contain" src="/images/user-home/ad_attendance_stamp.png" fill sizes="171px" alt=""/>
            </span>

            <div className="relative flex h-full flex-col px-[16px] pt-[54px] pb-[17px]">
                <h2 id={titleId} className="flex flex-col gap-[2px] pl-[3px] font-bold whitespace-nowrap text-[31px] leading-[37px]">
                    <span className={textClassName}>출석하고,</span>
                    <span className="text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]">혜택 받자.</span>
                </h2>
                <p className={`mt-[34px] pl-[3px] font-normal text-[15px] leading-[18px] ${textClassName}`}>주 3회 출석하면 연속 보너스를 받아요.</p>
                <Link href="/check-in" onClick={close} className="mt-[19px] flex h-[46px] items-center justify-center rounded-[14px] border border-[var(--prot-color-brand-primary-alpha-20)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-main)] dark:text-[color:var(--prot-dark-text-primary)]">
                    체크인 보기
                </Link>
            </div>

            {/* 닫기. Figma 18px 자리 가운데의 10.5px X 이고 누르는 영역만 44px 로 넓힌다 */}
            <button type="button" onClick={close} aria-label="닫기" className="absolute top-[12.78px] right-[16px] flex size-[18px] cursor-pointer items-center justify-center touch-target">
                <Img className="size-[10.5px]" src="/images/user-home/icon_ad_close.svg" alt=""/>
            </button>
        </CenterModal>
    );
}
