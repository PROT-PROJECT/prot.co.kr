'use client';

import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import {CenterChevronIcon} from "@/components/app/CenterDetail";
import MypageGymChangeSheet from "@/components/user/MypageGymChangeSheet";
import NicknameEditModal from "@/components/user/NicknameEditModal";
import TitleNameplate from "@/components/user/TitleNameplate";
import useAuth from "@/hooks/useAuth";
import useGrowthQuery from "@/hooks/useGrowthQuery";
import Skeleton from "@/components/app/Skeleton";
import useCurrentMembershipQuery from "@/hooks/useCurrentMembershipQuery";
import mypageApi from "@/lib/api/mypageApi";
import {formatNumber} from "@/lib/util/utils";

const cardClassName = 'mt-[29px] flex flex-col gap-[8px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[18px] py-[12px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const nameRowClassName = 'flex h-[38px] items-center gap-[6px]';

const streakBadgeClassName = 'flex h-[18px] flex-none items-center rounded-[var(--prot-shared-cornerradius-6,6px)] px-[8px]';

const statListClassName = 'flex h-[65px] items-center rounded-[var(--prot-shared-cornerradius-14,14px)] bg-[var(--prot-color-surface-canvas)] px-[12px] dark:bg-[var(--prot-dark-background-secondary)]';

const statItemClassName = 'flex min-w-0 flex-1 flex-col items-center gap-[3px] border-l-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] text-center first:border-l-0 dark:border-[var(--prot-dark-border-default)]';

const statLabelClassName = `flex-none font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`;

const statLabels = {
    checkIn: '총 출석',
    lesson: '총 PT',
    membership: '이용권',
};

const formatMembershipDday = (membership) => {
    if (membership === null) return '없음';
    if (membership.is_active === 0) return '만료';
    if (membership.remaining_days === 0) return 'D-Day';

    return `D-${membership.remaining_days}`;
};

function NicknameEditButton({onClick}) {
    return (
        <button type="button" aria-label="닉네임 수정" onClick={onClick} disabled={!onClick} className="relative block size-[18.004px] flex-none cursor-pointer disabled:cursor-default before:absolute before:-inset-x-[13px] before:-top-[24px] before:-bottom-[2px]">
            <ThemeImg src="/images/user-mypage/icon_pencil.svg" darkSrc="/images/user-mypage/icon_pencil_dark.svg" width={18.004} height={18.004} alt=""/>
        </button>
    );
}

export default function MypageProfileCard() {
    const {user: me} = useAuth();
    const {data: growth} = useGrowthQuery();
    const {data: mypage, isLoading: isMypageLoading} = useQuery({
        queryKey: ['mypage'],
        queryFn: () => mypageApi.show().then(response => response.data.data),
    });
    const {data: membership, isLoading: isMembershipLoading} = useCurrentMembershipQuery({skipAlert: true});
    const [isNicknameEditOpen, setIsNicknameEditOpen] = useState(false);
    const [isGymChangeOpen, setIsGymChangeOpen] = useState(false);

    if (isMypageLoading || isMembershipLoading) return <MypageProfileCardSkeleton/>;

    const hasStats = mypage !== undefined && membership !== undefined;
    const stats = hasStats ? [
        {key: 'checkIn', value: formatNumber(mypage.check_in_count), label: statLabels.checkIn},
        {key: 'lesson', value: formatNumber(mypage.completed_lesson_count), label: statLabels.lesson},
        {key: 'membership', value: formatMembershipDday(membership), label: statLabels.membership},
    ] : [];

    return (
        <>
            <section className={cardClassName}>
                <div className="flex flex-col gap-[2px]">
                    <div className={nameRowClassName}>
                        <p className={`min-w-0 truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{me.nickname ?? me.name}</p>
                        {growth !== undefined && growth.representative_title !== null && <TitleNameplate title={growth.representative_title}/>}
                        <NicknameEditButton onClick={() => setIsNicknameEditOpen(true)}/>
                    </div>
                    <div className="flex items-start gap-[8px]">
                        <button type="button" aria-label={`헬스장 변경, 지금 헬스장 ${me.center.name}`} aria-haspopup="dialog" aria-expanded={isGymChangeOpen} onClick={() => setIsGymChangeOpen(true)} className="relative flex min-w-0 cursor-pointer items-start gap-[2px] text-left before:absolute before:-inset-x-[4px] before:-top-[4px] before:-bottom-[20px]">
                            <span className={`min-w-0 wrap-anywhere font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>{me.center.name}</span>
                            <span className="mt-[3px] flex flex-none">
                                <CenterChevronIcon chevronDirection="down"/>
                            </span>
                        </button>
                        {growth !== undefined && growth.streak_weeks > 0 && (
                            <span className={`${streakBadgeClassName} mt-[1px] bg-[var(--prot-color-brand-primary-alpha-4)] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{`${growth.streak_weeks}주 연속`}</span>
                        )}
                    </div>
                </div>

                {hasStats && (
                    <ul className={statListClassName}>
                        {stats.map(stat => (
                            <li key={stat.key} className={statItemClassName}>
                                <span className={`max-w-full flex-none truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{stat.value}</span>
                                <span className={statLabelClassName}>{stat.label}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
            <NicknameEditModal isOpen={isNicknameEditOpen} onClose={() => setIsNicknameEditOpen(false)} nickname={me.nickname}/>
            <MypageGymChangeSheet isOpen={isGymChangeOpen} onClose={() => setIsGymChangeOpen(false)} currentCenterId={me.center_id}/>
        </>
    );
}

function MypageProfileCardSkeleton() {
    return (
        <section aria-busy="true" className={cardClassName}>
            <div className="flex flex-col gap-[2px]">
                <div className={nameRowClassName}>
                    <Skeleton className="h-[18px] w-[60px] min-w-0 rounded-[4px]"/>
                    <NicknameEditButton/>
                </div>
                <div className="py-[3px]">
                    <Skeleton className="h-[14px] w-[130px] max-w-full rounded-[4px]"/>
                </div>
            </div>

            <ul className={statListClassName}>
                {Object.entries(statLabels).map(([key, label]) => (
                    <li key={key} className={statItemClassName}>
                        <Skeleton className="my-[4px] h-[18px] w-[36px] max-w-full flex-none rounded-[4px]"/>
                        <span className={statLabelClassName}>{label}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
