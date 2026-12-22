'use client';

import {useEffect, useId, useRef, useState} from "react";
import Link from "next/link";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import {StateModalHeading, modalButtonClassName, modalPrimaryButtonClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import TitleNameplate from "@/components/user/TitleNameplate";
import {formatAllTitlesEarned, formatNumber, formatRemainingCheckIns, formatRewardAmounts, getNumberCopula, isRemainingCheckInsGauge} from "@/lib/util/utils";
import {FormatMemberTitle, MemberTitle} from "@/enums/types";

const autoCloseMilliseconds = 3000;

const earnedTitleLabel = '획득한 칭호';
const formatStreakBonusLabel = (weeks) => `${weeks}주 연속 달성! 보너스`;

const panelClassName = `relative overflow-x-hidden ${stateModalPanelClassName}`;

const badgeClassName = 'flex size-[72px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-72,72px)] bg-[linear-gradient(135deg,#f54336_0%,#d62c20_100%)] drop-shadow-[0px_4px_14px_rgba(245,67,54,0.33)]';

const actionButtonClassName = `w-full ${modalPrimaryButtonClassName} ${modalButtonClassName}`;

function useAutoClose(isOpen, onClose) {
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!isOpen) return;

        const timer = setTimeout(() => onCloseRef.current(), autoCloseMilliseconds);
        return () => clearTimeout(timer);
    }, [isOpen]);
}

const particleColors = ['#e05243', '#ffb020', '#3ecf8e', '#4da3ff', '#ff7ab6'];
const particles = Array.from({length: 24}, (_, index) => {
    const angle = index / 24 * Math.PI * 2;
    const distance = index % 2 === 0 ? 130 : 90;
    return {x: Math.round(Math.cos(angle) * distance), y: Math.round(Math.sin(angle) * distance * 0.7), color: particleColors[index % particleColors.length]};
});

function CelebrationGraphic({isOpen}) {
    return (
        <span className="relative h-[126.348px] w-[272.965px] flex-none">
            <Img className="pointer-events-none absolute inset-0" src="/images/user-check-in/confetti.svg" width={273} height={127} alt=""/>
            {isOpen && particles.map((particle, index) => (
                <span key={index} aria-hidden="true" className="pointer-events-none absolute top-[60px] left-1/2 size-[7px] rounded-[2px] opacity-0 animate-[celebration-burst_1.1s_ease-out_0.1s] motion-reduce:hidden" style={{'--x': `${particle.x}px`, '--y': `${particle.y}px`, backgroundColor: particle.color}}/>
            ))}
            <span className={`absolute top-[38px] left-[calc(50%-8.48px)] -translate-x-1/2 ${badgeClassName}`}>
                <Img className="flex-none" src="/images/user-check-in/icon_check.svg" width={36} height={36} alt=""/>
            </span>
        </span>
    );
}

function ResultModal({isOpen, onClose, graphic, title, description, children = null, action}) {
    const titleId = useId();

    return (
        <CenterModal isOpen={isOpen} onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={panelClassName}>
            {graphic}
            <StateModalHeading titleId={titleId} title={title}>{description}</StateModalHeading>
            {children}
            {action}
        </CenterModal>
    );
}

function CheckInResultModal({isOpen, onClose, graphic, title, description, children = null}) {
    useAutoClose(isOpen, onClose);

    return (
        <ResultModal
            isOpen={isOpen}
            onClose={onClose}
            graphic={graphic}
            title={title}
            description={description}
            action={<button type="button" onClick={onClose} className={actionButtonClassName}>3초 뒤 닫힘</button>}
        >
            {children}
        </ResultModal>
    );
}

const getCheckInDoneCopy = (reward) => {
    if (reward.is_rewarded === 0) return {title: '출석 완료!', description: '오늘 출석 보상은 이미 받았어요.'};
    if (reward.is_first_check_in === 1) return {title: '첫 출석 완료!', description: '일곱 번 출석해서 헬린이를 탈출하세요.'};
    if (reward.new_title === MemberTitle.NOVICE) return {title: '헬린이 탈출!', description: `'${FormatMemberTitle[MemberTitle.NOVICE]}' 칭호를 얻었어요.`};

    const remainingText = reward.goal_title === null ? formatAllTitlesEarned(reward.title_count) : formatRemainingCheckIns(reward.goal_title, reward.remaining_check_ins);
    if (isPromotion(reward)) return {title: `'${FormatMemberTitle[reward.new_title]}' 칭호를 얻었어요.`, description: remainingText, isRemaining: true};
    if (reward.is_return === 1) return {title: '다시 오셨네요.', description: getReturnXpText(reward.xp)};

    return {title: '출석 완료!', description: remainingText, isRemaining: true};
};

const isPromotion = (reward) => reward.new_title !== null && reward.new_title !== MemberTitle.STARTER && reward.new_title !== MemberTitle.HELLINI;

const getReturnXpText = (xp) => `지금까지 쌓은 XP는 ${formatNumber(xp)}${getNumberCopula(xp)}.`;

export const formatCheckInRewardToast = (reward) => {
    const copy = getCheckInDoneCopy(reward);
    if (reward.is_rewarded === 0) return `${copy.title} ${copy.description}`;

    const lines = [`${copy.title} ${copy.description.replace(/\.$/, '')} (${formatRewardAmounts(reward.check_in_point, reward.check_in_xp)})`];
    if (reward.new_title !== null && !isPromotion(reward) && reward.new_title !== MemberTitle.NOVICE) lines.push(`${earnedTitleLabel} '${FormatMemberTitle[reward.new_title]}'`);
    if (reward.bonus_weeks !== null) lines.push(`${formatStreakBonusLabel(reward.bonus_weeks)} ${formatRewardAmounts(reward.bonus_point, reward.bonus_xp)}`);

    return lines.join('\n');
};

const detailLabelClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const detailAmountClassName = 'flex-none font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)]';

export function CheckInDoneModal({isOpen, onClose, reward}) {
    if (reward === null) return <CheckInResultModal isOpen={false} onClose={onClose} graphic={<CelebrationGraphic/>} title="" description=""/>;

    const copy = getCheckInDoneCopy(reward);
    const isRewarded = reward.is_rewarded === 1;
    const isGaugeShown = copy.isRemaining === true && isRemainingCheckInsGauge(reward.goal_title, reward.remaining_check_ins);
    const checkInAmounts = formatRewardAmounts(reward.check_in_point, reward.check_in_xp);
    const bonusAmounts = reward.bonus_weeks === null ? null : formatRewardAmounts(reward.bonus_point, reward.bonus_xp);

    return (
        <CheckInResultModal isOpen={isOpen} onClose={onClose} graphic={<CelebrationGraphic isOpen={isOpen}/>} title={copy.title} description={copy.description}>
            {isRewarded && (
                <div className="flex w-full flex-col items-center gap-[12px]">
                    {reward.new_title !== null && (
                        <span className="flex flex-col items-center gap-[6px]">
                            <span className={detailLabelClassName}>{earnedTitleLabel}</span>
                            <TitleNameplate title={reward.new_title}/>
                        </span>
                    )}
                    {isGaugeShown && (
                        <span className="h-[6px] w-full overflow-hidden rounded-[3px] bg-[#ece6e2] dark:bg-[var(--prot-dark-border-default)]">
                            <span className="block h-full rounded-[3px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]" style={{width: `${reward.xp / reward.next_title_xp * 100}%`}}/>
                        </span>
                    )}
                    <span className="flex w-full flex-col gap-[4px] rounded-[12px] bg-[var(--prot-color-brand-primary-alpha-10)] px-[12px] py-[8px] dark:bg-[var(--prot-dark-brand-tint)]">
                        <span className="flex items-center justify-between gap-[8px]">
                            <span className={detailLabelClassName}>출석 인증</span>
                            <span className={detailAmountClassName}>{checkInAmounts}</span>
                        </span>
                        {bonusAmounts !== null && (
                            <span className="flex items-center justify-between gap-[8px]">
                                <span className={`min-w-0 break-keep ${detailLabelClassName}`}>{formatStreakBonusLabel(reward.bonus_weeks)}</span>
                                <span className={detailAmountClassName}>{bonusAmounts}</span>
                            </span>
                        )}
                    </span>
                    {isPromotion(reward) && reward.is_return === 1 && (
                        <span className={`w-full text-center break-keep ${detailLabelClassName}`}>{`다시 오셨네요. ${getReturnXpText(reward.xp)}`}</span>
                    )}
                </div>
            )}
        </CheckInResultModal>
    );
}

export function NoMembershipModal({isOpen, onClose}) {
    return (
        <CheckInResultModal
            isOpen={isOpen}
            onClose={onClose}
            graphic={(
                <span className={`${badgeClassName} dark:bg-none dark:bg-[var(--prot-dark-background-secondary)] dark:drop-shadow-none`}>
                    <ThemeImg className="flex-none" src="/images/user-check-in/icon_x.svg" darkSrc="/images/user-check-in/icon_x_dark.svg" width={36} height={36} alt=""/>
                </span>
            )}
            title="등록된 회원권이 없어요"
            description="안내데스크에서 회원권을 확인 해주세요!"
        />
    );
}

export function WorkoutStartModal({isOpen, onClose}) {
    return (
        <ResultModal
            isOpen={isOpen}
            onClose={onClose}
            graphic={<CelebrationGraphic isOpen={isOpen}/>}
            title="운동 시작!"
            description="멋진 미래를 꿈꾸며 오늘도 힘내세요!"
            action={<Link href="/workout" className={actionButtonClassName}>운동 타이머 보기</Link>}
        />
    );
}

export function useCheckInResultModals() {
    const [openedModal, setOpenedModal] = useState(null);
    const [checkInReward, setCheckInReward] = useState(null);
    const closeModal = () => setOpenedModal(null);

    return {
        showCheckedIn: (checkIn) => {
            setCheckInReward(checkIn.reward);
            setOpenedModal('checkedIn');
        },
        showNoMembership: () => setOpenedModal('noMembership'),
        resultModals: (
            <>
                <CheckInDoneModal isOpen={openedModal === 'checkedIn'} onClose={closeModal} reward={checkInReward}/>
                <NoMembershipModal isOpen={openedModal === 'noMembership'} onClose={closeModal}/>
            </>
        ),
    };
}
