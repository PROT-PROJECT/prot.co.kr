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

// 회원앱 마이(1:5194) 의 닉네임, 센터, 숫자 칸 카드 (16 화면별 API). Figma 수정본 프로필 · 칭호 · 계정 메뉴(1005:7382) 의 카드(Kind=Membership 53) 기준
// 수정본은 닉네임 옆에 대표 칭호 명패를 두고, 연속 출석 뱃지를 센터 줄 옆의 주 단위 연속('2주 연속')으로 바꿨다. 둘 다 회원 성장(GET /api/growth)의 representative_title, streak_weeks 다
//   대표 칭호가 없으면(칭호 전) 명패를, 이어서 달성한 주가 없으면(0주) 뱃지를 그리지 않는다. 성장 값은 따로 받아서 오면 그 자리에 나타난다 (명패 줄 높이는 38px 로 고정해 아래가 밀리지 않는다)
// 닉네임, 센터명: 저장된 내 정보(useAuth 의 user). 서버 값과는 CenterGuard 가 refreshUser 로 맞춘다. 닉네임이 없으면(가입 직후 건너뛴 회원) 이름을 쓴다 (홈 인사말과 같다)
//   CenterGuard 가 저장된 내 정보에 센터가 있을 때만 마이를 그려서 내 정보와 지금 센터(center)는 늘 있다
// 총 출석, 총 PT: GET /api/mypage 의 check_in_count, completed_lesson_count
// 이용권 D-day: GET /api/memberships/current 의 remaining_days
// 세 값 모두 지금 센터의 명부 행 기준이라, 지금 센터가 지워졌거나 대표가 명부 행을 지웠으면 /api/mypage 와 /api/memberships/current 가 같은 문구로 거절한다. 알림이 한 번만 뜨게 회원권 쪽은 알림을 띄우지 않는다
//   이 경우는 내 정보의 center_id 로 알 수 없어 CenterGuard 가 막지 못한다 (정해야할것 연동-35)
// 닉네임 옆 연필은 닉네임 수정 모달(1:5685)을 띄운다. Figma 연결은 없지만 사용자 지시(11-21)로 넣었다. 닉네임은 언제든 바꿀 수 있다 (확정된 것 정책-2, 12-05 에 수정 주기 제한을 없앴다)
// 센터 줄을 누르면 헬스장변경 시트(1:5503)를 띄워 지금 센터를 바꾼다 (MypageGymChangeSheet). Figma 에 없는 연결이고 사용자 지시(11-25)로 더했다
//   누를 수 있는 줄인 것은 트레이너앱 홈의 헬스장 변경처럼 센터명 뒤 아래 화살표로 알린다. 센터명이 길면 줄을 바꾸고 화살표는 첫 줄 끝에 남는다

// PROT / Card (Kind=Membership 53) 수정본. 안쪽 여백은 위아래 12px, 좌우 18px 이고 회원 정보와 숫자 칸 사이는 8px 다
// 다크 시안은 카드 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있고 그림자가 더 진하다
const cardClassName = 'mt-[29px] flex flex-col gap-[8px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[18px] py-[12px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 닉네임 줄. 명패(38px)가 들어가 줄 높이가 38px 이고 닉네임, 명패, 연필을 6px 간격으로 가운데에 맞춘다
const nameRowClassName = 'flex h-[38px] items-center gap-[6px]';

// 주 단위 연속 뱃지 ('2주 연속'). Figma 는 글자 좌우 8px, 높이 18px 이다
const streakBadgeClassName = 'flex h-[18px] flex-none items-center rounded-[var(--prot-shared-cornerradius-6,6px)] px-[8px]';

// 숫자 칸 (높이 65px, 좌우 12px). 세 칸으로 나누고 칸 사이에 세로선을 둔다
const statListClassName = 'flex h-[65px] items-center rounded-[var(--prot-shared-cornerradius-14,14px)] bg-[var(--prot-color-surface-canvas)] px-[12px] dark:bg-[var(--prot-dark-background-secondary)]';

const statItemClassName = 'flex min-w-0 flex-1 flex-col items-center gap-[3px] border-l-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] text-center first:border-l-0 dark:border-[var(--prot-dark-border-default)]';

const statLabelClassName = `flex-none font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`;

// 숫자 칸 이름 (Figma 순서)
const statLabels = {
    checkIn: '총 출석',
    lesson: '총 PT',
    membership: '이용권',
};

/*
 * 이용권 칸 글자. 이용 중이면 남은 날 'D-112', 마지막 날이면 'D-Day'
 * 회원권이 없을 때(null)와 끝난 회원권(is_active 0)의 모습은 Figma 에 없어 '없음', '만료' 로 둔다 (만료는 회원권 정보 뱃지 문구와 같다)
 * 세 문구는 사용자 지시(11-25)로 확정했다 (정해야할것 확정된 것 연동-31 일부)
 */
const formatMembershipDday = (membership) => {
    if (membership === null) return '없음';
    if (membership.is_active === 0) return '만료';
    if (membership.remaining_days === 0) return 'D-Day';

    return `D-${membership.remaining_days}`;
};

// 닉네임 옆 연필. 누르면 닉네임 수정 모달을 띄운다 (모달은 카드 밖에서 렌더한다)
// onClick: 눌렀을 때 (불러오는 중에는 주지 않아 누를 수 없다)
// 누르는 영역은 좌우로 13px, 위로 24px 넓혀 44px 로 두고, 아래로는 2px 만 넓힌다. 아래 센터 줄 버튼(위로 4px 넓힘)과 겹치지 않게 하려는 것이다
//   44px 정사각(touch-target)으로 넓히면 센터 줄 위쪽까지 덮어서, 센터 줄을 눌렀는데 닉네임 수정 모달이 뜬다
function NicknameEditButton({onClick}) {
    return (
        <button type="button" aria-label="닉네임 수정" onClick={onClick} disabled={!onClick} className="relative block size-[18.004px] flex-none cursor-pointer disabled:cursor-default before:absolute before:-inset-x-[13px] before:-top-[24px] before:-bottom-[2px]">
            <ThemeImg src="/images/user-mypage/icon_pencil.svg" darkSrc="/images/user-mypage/icon_pencil_dark.svg" width={18.004} height={18.004} alt=""/>
        </button>
    );
}

export default function MypageProfileCard() {
    const {user: me} = useAuth();
    // 대표 칭호 명패와 주 단위 연속 뱃지. 받기 전이거나 실패하면 그리지 않는다 (실패 문구는 axiosInstance 가 알림으로 띄운다)
    const {data: growth} = useGrowthQuery();
    const {data: mypage, isLoading: isMypageLoading} = useQuery({
        queryKey: ['mypage'],
        queryFn: () => mypageApi.show().then(response => response.data.data),
    });
    const {data: membership, isLoading: isMembershipLoading} = useCurrentMembershipQuery({skipAlert: true});
    const [isNicknameEditOpen, setIsNicknameEditOpen] = useState(false);
    const [isGymChangeOpen, setIsGymChangeOpen] = useState(false);

    if (isMypageLoading || isMembershipLoading) return <MypageProfileCardSkeleton/>;

    // 숫자 칸은 받은 값이 없으면(위 연동-35 경우의 거절, 응답 없는 실패) 그리지 않는다. 회원권이 없으면 membership 은 null 이라 undefined 로 나눈다
    const hasStats = mypage !== undefined && membership !== undefined;
    const stats = hasStats ? [
        {key: 'checkIn', value: formatNumber(mypage.check_in_count), label: statLabels.checkIn},
        {key: 'lesson', value: formatNumber(mypage.completed_lesson_count), label: statLabels.lesson},
        {key: 'membership', value: formatMembershipDday(membership), label: statLabels.membership},
    ] : [];

    return (
        <>
            <section className={cardClassName}>
                {/* 닉네임, 센터명은 API 값이라 닉네임은 한 줄로 자르고 센터명은 줄바꿈한다 */}
                <div className="flex flex-col gap-[8px]">
                    <div className={nameRowClassName}>
                        <p className={`min-w-0 truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{me.nickname ?? me.name}</p>
                        {growth !== undefined && growth.representative_title !== null && <TitleNameplate size="small" title={growth.representative_title}/>}
                        <NicknameEditButton onClick={() => setIsNicknameEditOpen(true)}/>
                    </div>
                    <div className="flex items-start gap-[8px]">
                        {/* 센터 줄 전체가 헬스장변경 시트를 띄운다. 누르는 영역은 위로 4px, 아래 숫자 칸 쪽으로 20px 넓혀 44px 로 둔다. 위 연필의 누르는 영역과는 겹치지 않는다 (NicknameEditButton) */}
                        <button type="button" aria-label={`헬스장 변경, 지금 헬스장 ${me.center.name}`} aria-haspopup="dialog" aria-expanded={isGymChangeOpen} onClick={() => setIsGymChangeOpen(true)} className="relative flex min-w-0 cursor-pointer items-start gap-[2px] text-left before:absolute before:-inset-x-[4px] before:-top-[4px] before:-bottom-[20px]">
                            {/* Figma 는 '스트롱핏 강남점 · 회원' 이지만 뒤의 '회원' 은 늘 같은 글자라 빼고 센터명만 둔다 (사용자 지시 11-25) */}
                            <span className={`min-w-0 wrap-anywhere font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>{me.center.name}</span>
                            {/* 센터명 옆 아래 화살표 (CenterChevronIcon). 글자 줄(20px) 가운데에 둔다 */}
                            <span className="mt-[3px] flex flex-none">
                                <CenterChevronIcon chevronDirection="down"/>
                            </span>
                        </button>
                        {/* 이어서 달성한 주가 없으면(0주) 뱃지를 그리지 않는다. 예전 연속 출석일 뱃지와 같이 Figma 에 없는 모습이다 (정해야할것 확정된 것 연동-31 일부) */}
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
            {/* 카드는 그림자(drop-shadow, CSS filter)가 있어 그 안에 두면 화면에 고정된 모달이 카드 안에 갇힌다. 카드 밖에 둔다 */}
            <NicknameEditModal isOpen={isNicknameEditOpen} onClose={() => setIsNicknameEditOpen(false)} nickname={me.nickname}/>
            <MypageGymChangeSheet isOpen={isGymChangeOpen} onClose={() => setIsGymChangeOpen(false)} currentCenterId={me.center_id}/>
        </>
    );
}

// 불러오는 중 카드. 연필, 숫자 칸 이름은 그대로 그리고 닉네임(18px, 줄 26px), 센터 줄(14px, 줄 20px), 숫자(18px, 줄 26px)를 상자로 그린다
function MypageProfileCardSkeleton() {
    return (
        <section aria-busy="true" className={cardClassName}>
            <div className="flex flex-col gap-[8px]">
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
