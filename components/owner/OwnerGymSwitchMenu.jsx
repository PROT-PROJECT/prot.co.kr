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

const skeletonGymCount = 2;

const gymInitialClassName = 'flex size-[30px] flex-none items-center justify-center rounded-[8px] bg-[var(--prot-color-brand-primary-alpha-4)] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)]';

const menuRowClassName = 'flex w-full cursor-pointer items-center gap-[10px] py-[8px] text-left';

const getAddedCenterDescription = center => (center.is_usable === 1
    ? `트레이너에게 이 코드를 공유하면 ${center.name} 소속으로 등록돼요.`
    : `${getFirstPaymentGuide(center.subscription)} 이용을 시작하신 뒤 트레이너에게 이 코드를 공유하면 ${center.name} 소속으로 등록돼요.`);

export default function OwnerGymSwitchMenu() {
    const [isOpen, setIsOpen] = useState(false);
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
    const centersQuery = useQuery({
        queryKey: ['owner', 'centers'],
        queryFn: () => ownerCentersApi.index().then(response => response.data.data),
        enabled: isOpen,
    });

    const applyCenterChange = async (owner) => {
        updateUser(owner);
        await queryClient.resetQueries({queryKey: ['owner']});
    };

    const selectMutation = useMutation({
        mutationFn: (centerId) => ownerCentersApi.select(centerId),
        onSuccess: (response) => applyCenterChange(response.data.data),
    });

    const logoutMutation = useMutation({
        mutationFn: () => ownerAuthApi.logout(),
        onSuccess: () => logout(),
    });

    const handleCenterAdded = async (owner) => {
        await applyCenterChange(owner);
        setIsCodeModalOpen(true);
    };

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
                        <span className="flex h-[var(--prot-bodysmall-lineheight)] items-center">
                            {isCurrentLoading && <Skeleton as="span" className="block h-[70%] w-[96px] rounded-[4px]"/>}
                        </span>
                    ) : (
                        <span className="truncate text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{currentCenter.name}</span>
                    )}
                </span>
                <ThemeImg className={`size-[14px] flex-none ${isOpen ? 'rotate-180' : ''}`} src="/images/owner-common/icon_chevron_down.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>
            </button>

            {isOpen && (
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
