'use client';

import {useEffect, useId, useRef, useState} from "react";
import {createPortal} from "react-dom";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import OwnerCenterAddModal from "@/components/owner/OwnerCenterAddModal";
import {ownerModalLayerSelector} from "@/components/owner/OwnerModalLayer";
import {rowMenuDividerClassName, rowMenuItemClassName} from "@/components/owner/OwnerRowMenu";
import TrainerInviteModal from "@/components/owner/TrainerInviteModal";
import {getFirstPaymentGuide} from "@/components/owner/ownerBilling";
import {captionClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import useAuth from "@/hooks/useAuth";
import useDismissOnOutside from "@/hooks/useDismissOnOutside";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import ownerAuthApi from "@/lib/api/owner/ownerAuthApi";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {FormatSubscriptionStatus, SubscriptionStatus} from "@/enums/statuses";
import {getNameInitial} from "@/lib/util/utils";

// 왼쪽 메뉴 아래 현재 헬스장 버튼과 버튼 바로 위로 펼치는 헬스장(지점) 바꾸기 메뉴. 메뉴 맨 아래에 로그아웃이 있다
// 센터 가입 화면 안내(Figma '추가 지점은 가입 후 [설정]에서 늘릴 수 있어요')대로 대표가 지점을 여러 개 가진다고 보고 지점 목록을 띄운다
// 지점 추가가 이 메뉴에 있어 가입 화면 안내는 '왼쪽 메뉴의 현재 헬스장에서' 로 바꿨다 (사용자 결정 12-11)
// 현재 헬스장 버튼 모양은 Figma PROT / Navigation 의 버튼 그대로다. 누르면 메뉴를 열고 닫는다
// 메뉴는 대표 웹 행 메뉴(OwnerRowMenu)와 같은 틀(테두리, 바탕, 모서리, 구분선, 항목 글자)이고, 버튼 위 4px 에 버튼과 같은 폭으로 펼친다
//   메뉴 바깥을 누르거나 Esc 를 누르면 닫는다. Esc 로 닫거나 지점을 고르면 초점을 현재 헬스장 버튼으로 돌린다 (OwnerRowMenu 와 같은 useDismissOnOutside)
// 현재 헬스장: 대표 지금 센터 정보(GET /api/owner/center, 왼쪽 메뉴 숫자와 같은 쿼리). 받기 전에는 앞 글자와 이름 자리에 스켈레톤을 두고 버튼을 막는다. 받지 못하면 그 자리를 비우고, 로그아웃과 지점 고르기는 할 수 있게 메뉴는 연다
// 지점 항목: 가진 지점 목록(GET /api/owner/centers, 02 화면별 API 91). 메뉴를 열 때 받고, 받기 전에는 지점 두 줄 자리에 스켈레톤을 둔다
//   앞 글자 뱃지(현재 헬스장 버튼 뱃지와 같은 모양), 지점 이름, 현재 지점이면 체크 표시(센터 가입 단계의 완료 동그라미와 같은 모양)
//   앞 글자는 센터명 첫 글자다 (Figma 'SF' 는 영문 약자라 API 값으로 만들 수 없다. 트레이너앱 센터 원 글자와 같은 규칙, 정해야할것 대표연동-4)
//   다른 지점을 누르면 지금 센터를 바꾸고(PATCH /api/owner/centers/{center}/select) 메뉴를 닫는다. 모든 대표 화면이 지금 센터를 따르므로 대표 웹 값(['owner'])을 모두 다시 받는다
//   이전 지점 값이 다시 받기 전까지 보이거나 눌리지 않게 무효화가 아니라 처음 상태로 되돌려(resetQueries) 받는 동안 스켈레톤을 둔다
//   이용요금을 결제하지 않아 이용할 수 없는 지점은 이름 아래에 도입 대기나 이용 종료를 적는다 (해지한 기간이 지나 종료 명령을 기다리는 해지 예정 지점도 이용 종료). 고르면 요금 결제 화면으로 간다 (고객 답 12-14, OwnerUsageGuard)
// 지점 추가: 메뉴를 닫고 지점 추가 모달(OwnerCenterAddModal)을 띄운다 (정해야할것 대표-2, 사용자 결정 12-11)
//   추가하면 새 지점이 지금 센터가 되고, 트레이너 초대 모달 틀(TrainerInviteModal)로 새 지점 헬스장 코드를 알린다
//   코드는 지금 센터 조회로 받아서 새 지점 코드다 (지점 고르기와 같이 대표 웹 값을 다시 받게 한 뒤 띄운다)

// 로그아웃: 대표 웹 시안에 로그아웃 버튼이 없어 어느 화면에서나 보이는 이 메뉴 맨 아래에 두었다 (사용자 지시 12-14)
//   로그아웃 API(POST /api/owner/logout)로 토큰을 무효화한 뒤 대표 로그인 정보를 지우고 로그인 화면으로 간다 (회원앱, 트레이너앱 마이의 LogoutMenuButton 과 같은 순서. 대표는 기기 푸시 토큰이 없다)

// 받기 전 지점 줄 수 (현재 지점과 다른 지점 하나)
const skeletonGymCount = 2;

// 지점 앞 글자 뱃지 (현재 헬스장 버튼 뱃지와 같다)
const gymInitialClassName = 'flex size-[30px] flex-none items-center justify-center rounded-[8px] bg-[var(--prot-color-brand-primary-alpha-4)] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)]';

// 메뉴 항목 한 줄. 첫 항목 말고는 위에 행 메뉴 구분선(rowMenuDividerClassName)을 둔다
const menuRowClassName = 'flex w-full cursor-pointer items-center gap-[10px] py-[8px] text-left';

// 지점 추가 뒤 코드 안내 모달 글자 (트레이너 초대 모달 틀). 이용요금을 결제해야 하는 지점은 이용하기 전까지 트레이너가 코드로 들어올 수 없다 (고객 답 12-14)
const getAddedCenterDescription = center => (center.is_usable === 1
    ? `트레이너에게 이 코드를 공유하면 ${center.name} 소속으로 등록돼요.`
    : `${getFirstPaymentGuide(center.subscription)} 이용을 시작하신 뒤 트레이너에게 이 코드를 공유하면 ${center.name} 소속으로 등록돼요.`);

// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
export default function OwnerGymSwitchMenu() {
    const [isOpen, setIsOpen] = useState(false);
    // 지점 추가 모달은 메뉴를 한 번 연 뒤에 그린다. 늘 그리면 주소 검색 스크립트(useAddress)를 대표 웹 모든 화면에서 불러온다
    const [hasOpenedMenu, setHasOpenedMenu] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
    const [portalTarget, setPortalTarget] = useState(null);
    const wrapperRef = useRef(null);
    const buttonRef = useRef(null);
    const menuId = useId();
    const queryClient = useQueryClient();
    const {updateUser, logout} = useAuth('owner');
    useDismissOnOutside(isOpen, () => setIsOpen(false), wrapperRef, buttonRef);

    const {data: currentCenter, isLoading: isCurrentLoading} = useOwnerCenterQuery();
    const hasCurrentCenter = currentCenter !== undefined;
    // 지점 목록은 메뉴를 열 때 받는다. 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    const centersQuery = useQuery({
        queryKey: ['owner', 'centers'],
        queryFn: () => ownerCentersApi.index().then(response => response.data.data),
        enabled: isOpen,
    });

    // 지금 센터가 바뀐 대표 내 정보(지점 고르기, 지점 추가 응답)로 저장된 내 정보를 바꾸고 대표 웹 값을 처음 상태로 되돌려 다시 받는다
    const applyCenterChange = async (owner) => {
        updateUser(owner);
        await queryClient.resetQueries({queryKey: ['owner']});
    };

    // 다시 받을 때까지 끝나지 않아 그동안 지점 항목이 잠긴다
    const selectMutation = useMutation({
        mutationFn: (centerId) => ownerCentersApi.select(centerId),
        onSuccess: (response) => applyCenterChange(response.data.data),
    });

    const logoutMutation = useMutation({
        mutationFn: () => ownerAuthApi.logout(),
        onSuccess: () => logout(),
    });

    // 지점 추가 모달이 응답 내 정보로 지금 센터를 바꾼 뒤 코드 안내 모달을 띄운다. 다시 받을 때까지 지점 추가 모달의 저장이 끝나지 않는다
    const handleCenterAdded = async (owner) => {
        await applyCenterChange(owner);
        setIsCodeModalOpen(true);
    };

    // 지점 추가, 코드 안내 모달은 레이아웃의 모달 자리(OwnerModalLayer)에 그린다
    // 왼쪽 메뉴(sticky aside) 안에 그리면 머리줄과 본문 아래에 깔리고, body 에 그리면 공용 알림을 가리고 대표 웹 글꼴이 빠진다
    useEffect(() => {
        setPortalTarget(document.querySelector(ownerModalLayerSelector));
    }, []);

    const toggleMenu = () => {
        setIsOpen(prev => !prev);
        setHasOpenedMenu(true);
    };

    const closeMenu = () => {
        setIsOpen(false);
        buttonRef.current.focus();
    };

    const selectGym = (centerId) => {
        closeMenu();
        if (centerId !== currentCenter?.id) selectMutation.mutate(centerId);
    };

    const openAddModal = () => {
        closeMenu();
        setIsAddModalOpen(true);
    };

    return (
        <div ref={wrapperRef} className="relative mx-[16px] mb-[28.75px]">
            {/* 현재 헬스장. 모양은 Figma 버튼 그대로다. 지금 센터를 받기 전에는 누를 수 없다 */}
            <button
                ref={buttonRef}
                type="button"
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-controls={isOpen ? menuId : undefined}
                aria-busy={isCurrentLoading}
                disabled={isCurrentLoading}
                onClick={toggleMenu}
                className="flex h-[51.33px] w-[207.33px] cursor-pointer items-center gap-[10px] rounded-[12px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] pr-[11.66px] pl-[11.67px] text-left disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]"
            >
                {isCurrentLoading && <Skeleton as="span" className="block size-[30px] flex-none rounded-[8px]"/>}
                {!isCurrentLoading && (hasCurrentCenter ? <span className={gymInitialClassName}>{getNameInitial(currentCenter.name)}</span> : <span className="size-[30px] flex-none"/>)}
                <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <span className="text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-bold text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">현재 헬스장</span>
                    {!hasCurrentCenter ? (
                        // 이름 한 줄 (BodySmall) 자리. 받지 못하면 비워 둔다
                        <span className="flex h-[var(--prot-bodysmall-lineheight)] items-center">
                            {isCurrentLoading && <Skeleton as="span" className="block h-[70%] w-[96px] rounded-[4px]"/>}
                        </span>
                    ) : (
                        // 센터 이름은 API 값이라 길면 한 줄로 자른다
                        <span className="truncate text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{currentCenter.name}</span>
                    )}
                </span>
                {/* 메뉴가 열려 있으면 화살표를 위로 뒤집어 연 상태를 보인다 (사용자 지시 12-08) */}
                <ThemeImg className={`size-[14px] flex-none ${isOpen ? 'rotate-180' : ''}`} src="/images/owner-common/icon_chevron_down.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>
            </button>

            {isOpen && (
                // 행 메뉴 틀. Figma 안쪽 테두리는 높이에 들어가지 않아서 여백(12px, 6px)에서 테두리 1px 를 뺀다
                <div
                    id={menuId}
                    role="menu"
                    aria-label="헬스장 바꾸기, 로그아웃"
                    aria-busy={centersQuery.isLoading}
                    className="absolute bottom-[calc(100%+4px)] left-0 z-20 flex w-full flex-col rounded-[8px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[11px] py-[5px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-main)]"
                >
                    {centersQuery.isLoading && Array.from({length: skeletonGymCount}, (_, index) => (
                        <div key={index} className={`${menuRowClassName} cursor-default ${index > 0 ? rowMenuDividerClassName : ''}`}>
                            <Skeleton className="size-[30px] flex-none rounded-[8px]"/>
                            <Skeleton className="h-[14px] w-[96px] rounded-[4px]"/>
                        </div>
                    ))}
                    {centersQuery.isSuccess && centersQuery.data.map((center, index) => {
                        const isCurrent = center.id === currentCenter?.id;
                        return (
                            <button
                                key={center.id}
                                type="button"
                                role="menuitemradio"
                                aria-checked={isCurrent}
                                onClick={() => selectGym(center.id)}
                                disabled={selectMutation.isPending}
                                className={`${menuRowClassName} disabled:cursor-default ${index > 0 ? rowMenuDividerClassName : ''}`}
                            >
                                <span className={gymInitialClassName}>{getNameInitial(center.name)}</span>
                                {/* 지점 이름은 API 값이라 길면 한 줄로 자른다 */}
                                <span className="flex min-w-0 flex-1 flex-col">
                                    <span className={`truncate ${rowMenuItemClassName}`}>{center.name}</span>
                                    {center.is_usable === 0 && <span className={`truncate font-medium ${captionClassName} ${tertiaryTextClassName}`}>{FormatSubscriptionStatus[center.subscription.status === SubscriptionStatus.PENDING ? SubscriptionStatus.PENDING : SubscriptionStatus.ENDED]}</span>}
                                </span>
                                {isCurrent && (
                                    <span className="flex size-[22px] flex-none items-center justify-center rounded-[11px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]">
                                        <ThemeImg className="size-[16px]" src="/images/owner-auth/icon_check.svg" darkSrc="/images/owner-auth/icon_check_dark.svg" width={16} height={16} alt=""/>
                                    </span>
                                )}
                            </button>
                        );
                    })}
                    <button type="button" role="menuitem" onClick={openAddModal} className={`${menuRowClassName} ${centersQuery.isError ? '' : rowMenuDividerClassName}`}>
                        <span className="flex size-[30px] flex-none items-center justify-center">
                            <ThemeImg className="size-[16px] flex-none" src="/images/owner-settings/icon_add.svg" darkSrc="/images/owner-settings/icon_add_dark.svg" width={16} height={16} alt=""/>
                        </span>
                        <span className={`min-w-0 flex-1 truncate ${rowMenuItemClassName}`}>지점 추가</span>
                    </button>
                    {/* 성공한 뒤에도(isSuccess) 로그인 화면으로 넘어갈 때까지 막는다 */}
                    <button type="button" role="menuitem" onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending || logoutMutation.isSuccess} className={`${menuRowClassName} disabled:cursor-default ${rowMenuDividerClassName}`}>
                        <span className="flex size-[30px] flex-none items-center justify-center">
                            <ThemeImg className="size-[16px] flex-none" src="/images/owner-common/icon_logout.svg" darkSrc="/images/owner-common/icon_logout_dark.svg" width={16} height={16} alt=""/>
                        </span>
                        <span className={`min-w-0 flex-1 truncate ${rowMenuItemClassName}`}>로그아웃</span>
                    </button>
                </div>
            )}

            {portalTarget !== null && createPortal(
                <>
                    {hasOpenedMenu && <OwnerCenterAddModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onAdded={handleCenterAdded}/>}
                    <TrainerInviteModal
                        isOpen={isCodeModalOpen}
                        onClose={() => setIsCodeModalOpen(false)}
                        title="지점 추가 완료"
                        guide="새 지점 헬스장 코드가 발급됐어요."
                        getDescription={getAddedCenterDescription}
                    />
                </>,
                portalTarget,
            )}
        </div>
    );
}
