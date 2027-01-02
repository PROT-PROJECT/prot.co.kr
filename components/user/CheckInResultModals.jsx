'use client';

import {useEffect, useId, useRef, useState} from "react";
import {useRouter} from "next/navigation";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import ConfirmModal from "@/components/app/ConfirmModal";
import {StateModalHeading, modalButtonClassName, modalPrimaryButtonClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {formatEscapeRemaining, formatNumber, formatPoint, formatRewardAmounts, getNextMilestone} from "@/lib/util/utils";
import {FormatMemberTitle, MemberTitle} from "@/enums/types";
import {requestWorkoutCheckIn} from "@/lib/util/beacon";

const autoCloseSeconds = 3;

const panelClassName = `relative overflow-x-hidden ${stateModalPanelClassName}`;

// 72px 원 아이콘 (PROT/Color/Composite 붉은 그라데이션, Elevation Level 37)
const badgeClassName = 'flex size-[72px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-72,72px)] bg-[linear-gradient(135deg,#f54336_0%,#d62c20_100%)] drop-shadow-[0px_4px_14px_rgba(245,67,54,0.33)]';

// 완료 동작 버튼 (PROT / Button, Kind=Primary, Size=Medium). 수정본은 글자가 SemiBold 다
const actionButtonClassName = `w-full ${modalPrimaryButtonClassName} ${modalButtonClassName}`;

// 열려 있는 동안 3초 뒤 닫는다. 화면이 다시 그려져 onClose 가 바뀌어도 시간을 새로 세지 않게 마지막 onClose 를 ref 로 부른다
function useAutoClose(isOpen, onClose) {
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;
    const [secondsLeft, setSecondsLeft] = useState(autoCloseSeconds);

    useEffect(() => {
        if (!isOpen) return;

        setSecondsLeft(autoCloseSeconds);
        const tick = setInterval(() => setSecondsLeft(seconds => Math.max(seconds - 1, 1)), 1000);
        const timer = setTimeout(() => onCloseRef.current(), autoCloseSeconds * 1000);
        return () => {
            clearInterval(tick);
            clearTimeout(timer);
        };
    }, [isOpen]);

    return secondsLeft;
}

// SVG 안의 애니메이션(디스크, 체크, 색종이)은 열 때마다 처음부터 돌도록 주소를 바꿔 새로 불러온다. 닫히는 동안에는 그대로 남긴다
function CelebrationGraphic({isOpen}) {
    const [playId, setPlayId] = useState(0);

    useEffect(() => {
        if (isOpen) setPlayId(Date.now());
    }, [isOpen]);

    return (
        <span className="relative h-[126.348px] w-[272.965px] flex-none">
            {playId > 0 && <Img key={playId} className="pointer-events-none absolute -top-[24px] left-1/2 h-[166px] w-[342px] max-w-none -translate-x-1/2" src={`/images/user-check-in/workout-start.svg#${playId}`} alt=""/>}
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
    const secondsLeft = useAutoClose(isOpen, onClose);

    return (
        <ResultModal
            isOpen={isOpen}
            onClose={onClose}
            graphic={graphic}
            title={title}
            description={description}
            action={<button type="button" onClick={onClose} className={actionButtonClassName}>{`${secondsLeft}초 뒤 닫힘`}</button>}
        >
            {children}
        </ResultModal>
    );
}

// 출석 완료 문구 (Figma 출석 완료 1876:44609~48101). 칭호는 누적 출석일 기준이고, title_days 를 주지 않는 서버에서는 일수가 든 줄을 뺀다
const getCheckInDoneCopy = (reward) => {
    if (reward.is_rewarded === 0) return {title: '출석 완료!', lines: ['오늘 출석 보상은 이미 받았어요.']};

    const days = reward.title_days ?? null;
    const {goal_title: goal, remaining_check_ins: remaining, new_title: newTitle, title_count: titleCount} = reward;
    const goalName = goal === null ? null : FormatMemberTitle[goal];
    const milestone = days !== null && goal !== MemberTitle.NOVICE && remaining >= 6 ? getNextMilestone(days) : null;
    const progress = [milestone !== null && `${milestone}일까지 ${milestone - days}일`, goalName !== null && `${goalName}까지 ${remaining}일`].filter(Boolean).join(' · ');
    const daysLine = days !== null && `누적 ${formatNumber(days)}일 출석했어요.`;
    const returnLine = days !== null && `오늘까지 누적 ${formatNumber(days)}일이에요.`;

    const copy = (title, ...lines) => ({
        title,
        lines: [...lines, reward.bonus_weeks !== null && `${reward.bonus_weeks}주 연속 달성!${reward.bonus_weeks === 4 ? ' 다음 주에 새로 시작해요.' : ''}`].filter(Boolean),
    });

    if (reward.is_first_check_in === 1) return copy('첫 출석 완료!', '일곱 번 출석해서 헬린이를 탈출하세요.');
    if (newTitle === MemberTitle.HELLCHANG) return copy('헬창 칭호를 얻었어요!', `헬창 · ${titleCount}/${titleCount}개 · 모든 칭호 획득`, '출석 보상은 계속 받을 수 있어요.');
    if (newTitle === MemberTitle.NOVICE) return copy('헬린이 탈출!', `'${FormatMemberTitle[newTitle]}' 칭호를 얻었어요.`);
    if (isPromotion(reward)) {
        const title = `${FormatMemberTitle[newTitle]}가 됐어요!`;
        if (reward.is_return === 1) return copy(title, days !== null && `다시 오셨네요. ${returnLine}`, progress);

        return copy(title, milestone !== null && `${milestone}일 출석까지 ${milestone - days}일 남았어요.`, goalName !== null && `${goalName}까지 ${remaining}일 남았어요.`);
    }
    if (goal === null) return copy('출석 완료!', daysLine);
    if (reward.is_return === 1) return copy('다시 오셨네요.', returnLine, progress);
    if (goal === MemberTitle.NOVICE) {
        const line = newTitle !== null ? `획득한 칭호 · ${FormatMemberTitle[newTitle]}` : days === 2 ? '이틀째 출석했어요. 하루만 더 오면 헬린이 칭호를 받을 수 있어요.' : daysLine;
        return copy(formatEscapeRemaining(remaining).replace(/\.$/, ''), line);
    }
    if (remaining === 1) return copy(`${goalName}까지 하루 남았어요`, daysLine);
    if (milestone !== null) return copy(`${milestone}일 출석까지 ${milestone - days}일 남았어요`, `${FormatMemberTitle[reward.title]} · ${goalName}까지 ${remaining}일`);

    return copy(`${goalName}까지 ${remaining}일 남았어요`, daysLine);
};

const isPromotion = (reward) => reward.new_title !== null && ![MemberTitle.STARTER, MemberTitle.HELLINI, MemberTitle.NOVICE].includes(reward.new_title);

const getRewardAmounts = (reward) => formatRewardAmounts(reward.check_in_point + reward.bonus_point, reward.check_in_xp + reward.bonus_xp, ' · ');

// 문구 아래 한 줄: 누적 출석일(새 칭호를 받은 날), 누적 경험치(연속 보너스를 받은 날), 아니면 지금 칭호와 모은 개수
const getRewardSummary = (reward) => {
    const days = reward.title_days ?? null;
    const count = `${reward.earned_title_count} / ${reward.title_count}개`;
    const isNewTitle = reward.new_title !== null && reward.new_title !== MemberTitle.STARTER;

    if (days !== null && reward.new_title === MemberTitle.HELLCHANG) return `누적 ${formatNumber(days)}일`;
    if (days !== null && isNewTitle) return `누적 ${formatNumber(days)}일 · ${count}`;
    if (reward.bonus_weeks !== null) return [`누적`, reward.is_point_enabled === 1 && `${formatPoint(reward.point_balance)} ·`, `${formatNumber(reward.xp)} XP`].filter(Boolean).join(' ');

    return reward.title === null ? count : `${FormatMemberTitle[reward.title]} · ${count}`;
};

export const formatCheckInRewardToast = (reward) => {
    const {title, lines} = getCheckInDoneCopy(reward);

    return [title, ...lines, reward.is_rewarded === 1 && `${getRewardSummary(reward)}  ${getRewardAmounts(reward)}`].filter(Boolean).join('\n');
};

export function CheckInDoneModal({isOpen, onClose, reward}) {
    const router = useRouter();
    const copy = reward === null ? {title: '', lines: []} : getCheckInDoneCopy(reward);

    return (
        <ResultModal
            isOpen={isOpen}
            onClose={onClose}
            graphic={<CelebrationGraphic isOpen={isOpen}/>}
            title={copy.title}
            description={copy.lines.map(line => <span key={line} className="block break-keep">{line}</span>)}
            action={(
                <button
                    type="button"
                    onClick={() => {
                        onClose();
                        router.push('/home');
                    }}
                    className={actionButtonClassName}
                >운동 타이머 보기</button>
            )}
        >
            {reward?.is_rewarded === 1 && (
                <p className="flex w-full flex-wrap justify-center gap-x-[10px] text-center font-semibold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                    <span>{getRewardSummary(reward)}</span>
                    <span>{getRewardAmounts(reward)}</span>
                </p>
            )}
        </ResultModal>
    );
}

function FailedGraphic() {
    return (
        <span className={`${badgeClassName} dark:bg-none dark:bg-[var(--prot-dark-background-secondary)] dark:drop-shadow-none`}>
            <ThemeImg className="flex-none" src="/images/user-check-in/icon_x.svg" darkSrc="/images/user-check-in/icon_x_dark.svg" width={36} height={36} alt=""/>
        </span>
    );
}

// 운동을 시작했는데 센터 비콘이 잡히지 않았을 때 (AppBeaconCheckIn). 다시 시도하면 비콘을 다시 찾는다
export function BeaconNotFoundModal({isOpen, onClose}) {
    return (
        <ConfirmModal
            isPlain
            isOpen={isOpen}
            onClose={onClose}
            title="센터를 찾을 수 없어요"
            description={'센터 내 출석 기기 가까이에서 다시 시도하세요.\n계속 인식되지 않으면 직원에게 알려 주세요.'}
            cancelLabel="닫기"
            onCancel={onClose}
            confirmLabel="다시 시도"
            onConfirm={() => {
                onClose();
                requestWorkoutCheckIn();
            }}
        />
    );
}

// 회원권 없음. 다크 시안은 회색 원에 회색 X 다
export function NoMembershipModal({isOpen, onClose}) {
    return (
        <CheckInResultModal
            isOpen={isOpen}
            onClose={onClose}
            graphic={<FailedGraphic/>}
            title="등록된 회원권이 없어요"
            description="안내데스크에서 회원권을 확인 해주세요!"
        />
    );
}

/*
 * 운동 시작 모달 (Figma 수정본 1:7406). 홈 [운동 시작]이 운동 시간을 재기 시작하면 띄운다 (홈 버튼 OVERLAY 연결)
 * [운동 타이머 보기]는 나의 운동(860:17069, /workout)으로 간다. 딤을 누르면 닫히고 홈에 남는다 (홈 카드가 운동 타이머 카드로 바뀌어 있다)
 */
export function WorkoutStartModal({isOpen, onClose}) {
    return (
        <CheckInResultModal
            isOpen={isOpen}
            onClose={onClose}
            graphic={<CelebrationGraphic isOpen={isOpen}/>}
            title="운동 시작!"
            description="멋진 미래를 꿈꾸며 오늘도 힘내세요!"
        />
    );
}

// 입장 결과 모달 두 개와 여는 함수. 입장을 보내는 곳(QR 체크인, 앱 비콘 체크인 AppBeaconCheckIn)이 같이 쓴다
// QR 체크인은 useCheckIn 의 onCheckedIn 에 showCheckedIn, onNoMembership 에 showNoMembership 을 넘기고 resultModals 를 그린다
//   앱 비콘 체크인은 두 모달을 요청마다 넘긴 onSuccess, onError 에서 직접 부른다. [운동 시작] 뒤나 운동 중에 비콘이 잡혀 바로 보낸 입장은 출석 완료 모달을 띄우지 않고, 1분마다 다시 보낼 때 회원권 없음 모달은 그날 한 번만 띄운다
export function useCheckInResultModals() {
    // 열린 모달 (checkedIn, noMembership). 둘 다 닫혔으면 null
    const [openedModal, setOpenedModal] = useState(null);
    const [checkInReward, setCheckInReward] = useState(null);
    const closeModal = () => setOpenedModal(null);

    return {
        showCheckedIn: (checkIn) => {
            setCheckInReward(checkIn.reward);
            setOpenedModal('checkedIn');
        },
        showNoMembership: () => setOpenedModal('noMembership'),
        showBeaconNotFound: () => setOpenedModal('beaconNotFound'),
        resultModals: (
            <>
                <CheckInDoneModal isOpen={openedModal === 'checkedIn'} onClose={closeModal} reward={checkInReward}/>
                <NoMembershipModal isOpen={openedModal === 'noMembership'} onClose={closeModal}/>
                <BeaconNotFoundModal isOpen={openedModal === 'beaconNotFound'} onClose={closeModal}/>
            </>
        ),
    };
}
