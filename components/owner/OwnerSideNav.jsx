'use client';

import Link from "next/link";
import {usePathname} from "next/navigation";
import {Fragment} from "react";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import OwnerGymSwitchMenu from "@/components/owner/OwnerGymSwitchMenu";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useOwnerCenterUsable from "@/hooks/useOwnerCenterUsable";
import {formatNumber} from "@/lib/util/utils";
import {OWNER_DASHBOARD_PATH, PROT_KAKAO_CHAT_URL} from "@/lib/util/constants";

// 대표 웹 왼쪽 메뉴. Figma PROT / Navigation (Theme=Light/Dark, Kind=Navigation 27~32) 인스턴스
// Figma 는 화면마다 Kind 가 달라 메뉴 줄 간격이 조금씩 다르다. 가장 많은 화면(대시보드, 상담 신청, 문의)이 쓰는 Navigation 27 의 첫 간격 6px 로 통일했다 (퍼블리싱 결정 대표웹.md)
// 선택된 메뉴는 주소로 정한다. 상담 신청과 대시보드 위에 띄우는 문의는 Figma 대로 대시보드가 선택되고, 설정은 메뉴에 없어서 선택 없이 그린다
// 이동: 대시보드 /owner/dashboard (1:88), 회원 관리 /owner/users (1:2556), 트레이너 관리 /owner/trainers (1:2972) > 정산 /owner/settlements, 소식 관리 /owner/notices (1:13819), 결제 내역 /owner/payments (1:3427)
// 회원 관리 수, 트레이너 관리 수는 대표 지금 센터 정보(GET /api/owner/center, 02 화면별 API 91)의 users_count, trainers_count 다
//   countKey: 그 메뉴 옆 숫자로 쓸 지금 센터 정보 값. 지점을 바꿔 다시 받는 동안에는 숫자 자리에 스켈레톤을 둔다
// 이용요금을 결제하지 않아 이용할 수 없는 센터는 메뉴를 그리지 않고 아래 헬스장 바꾸기(로그아웃 포함)만 남긴다. 어느 메뉴를 열어도 요금 결제 화면으로 간다 (고객 답 12-14, OwnerUsageGuard)
//   화면을 열고 센터 정보를 처음 받는 동안에도 메뉴를 그리지 않는다. 받기 전에 그리면 이용할 수 없는 센터에서 메뉴가 잠깐 보였다가 사라진다 (useOwnerCenterUsable)
const menuItems = [
    {key: 'dashboard', label: '대시보드', href: OWNER_DASHBOARD_PATH, paths: [OWNER_DASHBOARD_PATH, '/owner/consultations'], icon: 'nav_home'},
    {key: 'users', label: '회원 관리', href: '/owner/users', paths: ['/owner/users'], icon: 'nav_users', countKey: 'users_count'},
    {key: 'trainers', label: '트레이너 관리', href: '/owner/trainers', paths: ['/owner/trainers'], icon: 'nav_trainers', countKey: 'trainers_count', child: {label: '정산', href: '/owner/settlements'}},
    {key: 'notices', label: '소식 관리', href: '/owner/notices', paths: ['/owner/notices'], icon: 'nav_notices'},
    {key: 'payments', label: '결제 내역', href: '/owner/payments', paths: ['/owner/payments'], icon: 'nav_payments'},
    {key: 'points', label: '포인트 / 쿠폰', href: '/owner/points', paths: ['/owner/points'], icon: 'nav_points'},
];

const iconPath = '/images/owner-nav';

const itemClassName = 'flex h-[40px] items-center gap-[11px] rounded-[10px] px-[12px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const selectedItemClassName = 'bg-[var(--prot-color-brand-primary-alpha-4)] font-bold text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const defaultItemClassName = 'font-semibold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// 선택된 하위 메뉴(정산). 시안의 brand/subtle 바탕
const selectedChildClassName = 'bg-[var(--prot-color-brand-primary-alpha-10)] font-bold text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]';

// 메뉴 옆 숫자 뱃지 모양 (받기 전 스켈레톤도 같은 높이, 모서리)
const countBadgeClassName = 'ml-auto flex h-[17.33px] items-center rounded-[6px]';

// 숫자 뱃지 색. 선택된 메뉴는 Figma 회원 관리(1:2556, 다크 31:35232) 대로 흰 바탕에 붉은 글자(다크는 메뉴 줄과 같은 바탕에 흰 글자)다
// 트레이너 관리(1:2972)는 선택된 뱃지를 연분홍 바탕으로 그려 두 화면이 다른데, 앞 화면인 회원 관리 모습으로 맞췄다
const defaultCountBadgeClassName = 'bg-[var(--prot-color-surface-canvas)] text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const selectedCountBadgeClassName = 'bg-[var(--prot-color-surface-default)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function OwnerSideNav() {
    const pathname = usePathname();
    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다. 실패하면 숫자 자리를 비운다
    const {data: center, isPending, isError} = useOwnerCenterQuery();
    const isCenterUsable = useOwnerCenterUsable();
    const selectedKey = menuItems.find(item => item.paths.some(path => pathname.startsWith(path)))?.key;

    return (
        <aside className="sticky top-0 flex h-screen w-[240px] flex-none flex-col overflow-y-auto border-r-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
            <div className="flex flex-none items-start pt-[20.92px] pl-[16.52px]">
                {/* 로고는 다크 시안에서도 같은 그림이다 */}
                <Img className="h-[41.026px] w-[40px] flex-none" src={`${iconPath}/logo.svg`} width={40} height={41} alt="PROT"/>
                <p className="mt-[8.08px] ml-[8.48px] flex gap-[4px] text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] whitespace-nowrap">
                    <span className="font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PROT</span>
                    <span className="font-semibold text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">Admin</span>
                </p>
            </div>

            {isCenterUsable && (
                <nav className="mx-[16px] mt-[95.38px] flex flex-none flex-col gap-[6px]">
                    {menuItems.map(item => {
                        const isSelected = item.key === selectedKey;
                        const isChildSelected = item.child !== undefined && pathname.startsWith(item.child.href);
                        // 트레이너 관리나 정산을 보는 동안에는 숫자 대신 펼침 표시와 하위 메뉴를 그린다 (Figma 27 / 월 정산)
                        const isExpanded = item.child !== undefined && (isSelected || isChildSelected);
                        const link = (
                            <Link
                                href={item.href}
                                aria-current={isSelected ? 'page' : undefined}
                                className={`${itemClassName} ${isSelected ? selectedItemClassName : defaultItemClassName}`}
                            >
                                {isSelected || isExpanded
                                    ? <Img className="size-[20px] flex-none" src={`${iconPath}/${item.icon}_selected.svg`} width={20} height={20} alt=""/>
                                    : <ThemeImg className="size-[20px] flex-none" src={`${iconPath}/${item.icon}.svg`} darkSrc={`${iconPath}/${item.icon}_dark.svg`} width={20} height={20} alt=""/>}
                                <span className="whitespace-nowrap">{item.label}</span>
                                {!isExpanded && item.countKey && isPending && <Skeleton className={`${countBadgeClassName} w-[30px]`}/>}
                                {!isExpanded && item.countKey && center !== undefined && !isError && (
                                    <span className={`${countBadgeClassName} px-[7.295px] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-bold ${isSelected ? selectedCountBadgeClassName : defaultCountBadgeClassName}`}>
                                        {formatNumber(center[item.countKey])}
                                    </span>
                                )}
                                {isExpanded && (
                                    <svg aria-hidden="true" className="ml-auto size-[14px] flex-none text-[color:var(--prot-color-brand-primary)]" viewBox="0 0 14 14" fill="none">
                                        <path d="M3.5 8.75 7 5.25l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                )}
                            </Link>
                        );
                        return (
                            <Fragment key={item.key}>
                                {link}
                                {isExpanded && (
                                    <Link
                                        href={item.child.href}
                                        aria-current={isChildSelected ? 'page' : undefined}
                                        className={`${itemClassName} pl-[44px] ${isChildSelected ? selectedChildClassName : defaultItemClassName}`}
                                    >
                                        {item.child.label}
                                    </Link>
                                )}
                            </Fragment>
                        );
                    })}
                </nav>
            )}

            {/* Figma 수정본은 메뉴 아래의 헬스장 가입 코드 카드(PROT / Card Kind=Schedule 125)를 지웠다. 가입 코드는 트레이너 관리의 트레이너 초대 모달에서 보여준다 */}
            <div className="mt-auto flex-none pt-[24px]">
                <a href={PROT_KAKAO_CHAT_URL} target="_blank" rel="noopener noreferrer" className={`mx-[16px] mb-[8px] ${itemClassName} font-semibold text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                    카카오톡 문의
                </a>
                {/* 현재 헬스장 버튼과 헬스장(지점) 바꾸기 메뉴. 바꾸기 메뉴는 Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면") */}
                <OwnerGymSwitchMenu/>
            </div>
        </aside>
    );
}
