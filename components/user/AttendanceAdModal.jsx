'use client';

import {useEffect, useId, useState} from "react";
import Link from "next/link";
import Img from "@/components/Img";
import CenterModal from "@/components/app/CenterModal";
import useAuth from "@/hooks/useAuth";
import useGrowthQuery from "@/hooks/useGrowthQuery";
import {formatDate} from "@/lib/util/utils";

const seenStorageKey = (userId) => `attendance_ad_seen:${userId}`;

const textClassName = 'text-[#201d1c] dark:text-[color:var(--prot-dark-text-primary)]';

export default function AttendanceAdModal() {
    const {user} = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const titleId = useId();
    const userId = user?.id;
    const {data: growth} = useGrowthQuery();
    const hasNewTitle = growth !== undefined && growth.new_xp_title !== null;

    useEffect(() => {
        if (userId === undefined || growth === undefined || hasNewTitle) return;
        if (localStorage.getItem(seenStorageKey(userId)) !== null) return;

        setIsOpen(true);
    }, [userId, growth, hasNewTitle]);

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

            <button type="button" onClick={close} aria-label="닫기" className="absolute top-[12.78px] right-[16px] flex size-[18px] cursor-pointer items-center justify-center touch-target">
                <Img className="size-[10.5px]" src="/images/user-home/icon_ad_close.svg" alt=""/>
            </button>
        </CenterModal>
    );
}
