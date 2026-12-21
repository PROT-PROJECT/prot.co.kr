'use client';

import {useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import SettingsMembershipModal, {membershipModalModes} from "@/components/owner/SettingsMembershipModal";
import useOwnerMembershipProductsQuery, {ownerMembershipProductsQueryKey} from "@/hooks/useOwnerMembershipProductsQuery";
import ownerMembershipProductsApi from "@/lib/api/owner/ownerMembershipProductsApi";
import {formatWon} from "@/lib/util/utils";
import {showConfirm} from "@/lib/util/dialog";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName, settingsCardClassName} from "@/components/owner/ownerClassNames";

const skeletonRowCount = 4;

const iconButtonClassName = 'mt-[20.036px] flex size-[30.009px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-13-734305381774902,13.734px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const rowClassName = 'flex h-[72.603px] items-start border-t-[0.981px] border-transparent pr-[12.011px] pl-[9.63px] not-first:border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:not-first:border-[var(--prot-dark-border-default)]';

export default function SettingsMembershipCard({className = ''}) {
    const queryClient = useQueryClient();
    const {data: memberships, isLoading} = useOwnerMembershipProductsQuery();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState(membershipModalModes.add);
    const [editingMembership, setEditingMembership] = useState(null);

    const refreshMemberships = () => queryClient.invalidateQueries({queryKey: ownerMembershipProductsQueryKey});

    const visibilityMutation = useMutation({
        mutationFn: ({productId, isVisible}) => ownerMembershipProductsApi.updateVisibility(productId, {is_visible: isVisible ? 1 : 0}),
        onSettled: refreshMemberships,
    });

    const deleteMutation = useMutation({
        mutationFn: (productId) => ownerMembershipProductsApi.destroy(productId),
        onSuccess: refreshMemberships,
    });

    const confirmDelete = async (productId) => {
        const isConfirmed = await showConfirm({
            title: '회원권 상품을 삭제할까요?',
            description: '회원이 가진 회원권은 그대로 남아요.',
            confirmLabel: '삭제하기',
            isDestructive: true,
        });

        if (isConfirmed) deleteMutation.mutate(productId);
    };

    const openAddModal = () => {
        setModalMode(membershipModalModes.add);
        setEditingMembership(null);
        setIsModalOpen(true);
    };

    const openEditModal = membership => {
        setModalMode(membershipModalModes.edit);
        setEditingMembership(membership);
        setIsModalOpen(true);
    };

    const isTogglingRow = membershipId => visibilityMutation.isPending && visibilityMutation.variables.productId === membershipId;
    const isDeletingRow = membershipId => deleteMutation.isPending && deleteMutation.variables === membershipId;

    return (
        <>
            <section className={`pb-[10.868px] ${settingsCardClassName} ${className}`}>
                <div className="flex h-[72.174px] items-start justify-between gap-[12px] border-b-[0.981px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pr-[20.856px] pl-[20.86px] dark:border-[var(--prot-dark-border-default)]">
                    <h2 className={`mt-[23.862px] min-w-0 truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>정기 회원권</h2>
                    <button type="button" data-owner-guide="membership-add" aria-haspopup="dialog" onClick={openAddModal} className={`mt-[17.223px] flex h-[36.018px] w-[111.454px] flex-none cursor-pointer items-center justify-center gap-[12px] rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
                        <ThemeImg className="size-[16px] flex-none" src="/images/owner-settings/icon_add.svg" darkSrc="/images/owner-settings/icon_add_dark.svg" width={16} height={16} alt=""/>
                        회원권 추가
                    </button>
                </div>

                <ul aria-busy={isLoading} className="mt-[6.006px] pr-[10.85px] pl-[10.87px]">
                    {isLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                        <li key={index} className={rowClassName}>
                            <div className="mt-[18.82px] flex min-w-0 flex-1 flex-col gap-[6px]">
                                <Skeleton className="h-[14px] w-[88px] rounded-[4px]"/>
                                <Skeleton className="h-[14px] w-[64px] rounded-[4px]"/>
                            </div>
                            <Skeleton className="mt-[25.32px] h-[16px] w-[88px] rounded-[4px]"/>
                            <Skeleton className="mt-[23.02px] ml-[28.67px] h-[24.018px] w-[42.027px] rounded-full"/>
                            <Skeleton className="mt-[20.036px] ml-[13.993px] size-[30.009px] rounded-[13.734px]"/>
                            <Skeleton className="mt-[20.036px] ml-[6.011px] size-[30.009px] rounded-[13.734px]"/>
                        </li>
                    ))}
                    {memberships !== undefined && memberships.length === 0 && (
                        <li className="px-[9.63px] py-[20px]"><EmptyNotice>아직 등록한 회원권이 없어요</EmptyNotice></li>
                    )}
                    {memberships !== undefined && memberships.map(membership => (
                        <li key={membership.id} className={rowClassName}>
                            <div className="mt-[15.82px] flex min-w-0 flex-1 flex-col">
                                <p className={`truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{membership.name}</p>
                                <p className={`-mt-[0.85px] truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{membership.months}개월 이용</p>
                            </div>
                            <p className={`mt-[22.32px] ml-[12px] flex-none font-extrabold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{formatWon(membership.price)}</p>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={membership.is_visible === 1}
                                aria-label={`${membership.name} 노출`}
                                onClick={() => visibilityMutation.mutate({productId: membership.id, isVisible: membership.is_visible !== 1})}
                                disabled={isTogglingRow(membership.id) || isDeletingRow(membership.id)}
                                className="mt-[23.02px] ml-[28.67px] flex-none cursor-pointer rounded-full disabled:cursor-default"
                            >
                                <SwitchTrack isOn={membership.is_visible === 1} size="small"/>
                            </button>
                            <button type="button" aria-label={`${membership.name} 수정`} aria-haspopup="dialog" onClick={() => openEditModal(membership)} disabled={isDeletingRow(membership.id)} className={`ml-[13.993px] ${iconButtonClassName}`}>
                                <ThemeImg className="size-[14.009px] max-w-none flex-none" src="/images/owner-settings/icon_row_edit.svg" darkSrc="/images/owner-settings/icon_row_edit_dark.svg" width={14} height={14} alt=""/>
                            </button>
                            <button type="button" aria-label={`${membership.name} 삭제`} aria-haspopup="dialog" onClick={() => confirmDelete(membership.id)} disabled={deleteMutation.isPending} className={`ml-[6.011px] ${iconButtonClassName}`}>
                                <ThemeImg className="size-[15.005px] max-w-none flex-none" src="/images/owner-common/icon_delete.svg" darkSrc="/images/owner-common/icon_delete_dark.svg" width={15} height={15} alt=""/>
                            </button>
                        </li>
                    ))}
                </ul>
            </section>

            <SettingsMembershipModal mode={modalMode} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} membership={editingMembership}/>
        </>
    );
}
