'use client';

import {showToast} from "@/lib/util/toast";
import OwnerEmptyState from "@/components/owner/OwnerEmptyState";
import {useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import SettingsPauseRuleModal from "@/components/owner/SettingsPauseRuleModal";
import SettingsMembershipModal, {membershipModalModes} from "@/components/owner/SettingsMembershipModal";
import useOwnerMembershipProductsQuery, {ownerMembershipProductsQueryKey} from "@/hooks/useOwnerMembershipProductsQuery";
import ownerMembershipProductsApi from "@/lib/api/owner/ownerMembershipProductsApi";
import {formatWon} from "@/lib/util/utils";
import {showConfirm} from "@/lib/util/dialog";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName, settingsCardClassName} from "@/components/owner/ownerClassNames";

// 정기 회원권 카드. Figma 설정02_헬스장 상품(1:14822)의 Card(31:73873, PROT / Card Kind=Membership 123), 다크(31:71940)
// 회원권 추가 버튼은 Figma 대로 회원권 추가 모달(1:14977)을 띄우고, 줄의 연필 버튼은 같은 모달의 수정 모습(1:14998)을 그 회원권 값으로 띄운다
// 목록: GET /api/owner/membership-products (지금 센터 상품 전체, 숨긴 상품 포함, 순서대로. 04 화면별 API 126). 받는 동안은 줄 자리에 스켈레톤을 두고, 받지 못하면 비운다
//   줄: 상품명, 아래 줄 '3개월 이용'(months), 판매 가격 '₩240,000', 노출 스위치(is_visible), 수정, 삭제
// 스위치는 지금 설정값이다. 누르면 PATCH .../visibility 로 바뀐 값(is_visible)을 보내고, 저장하는 동안 그 줄 스위치를 막는다
//   지우는 동안(목록을 다시 받을 때까지)은 그 줄 스위치와 수정도 막는다. 지운 상품에 보내면 서버가 찾지 못한다
// 삭제는 확인 화면이 Figma 에 없지만 공용 확인 모달로 한 번 묻고 지운다 (DELETE /api/owner/membership-products/{id}, 사용자 지시 12-01). 회원이 가진 회원권은 그대로 남는다
// 스위치, 삭제, 모달 저장 뒤에는 회원권 상품 쿼리(이 카드와 센터 미리보기의 노출 상품)를 다시 받는다
// Figma 줄 안 자리는 줄 위 끝 기준이다. 첫 줄은 구분선이 없는데 다른 줄과 같은 자리에 오도록 모든 줄에 0.981px 위 테두리를 두고 첫 줄만 투명하게 한다
// 가격 오른쪽 끝은 첫 줄만 956.3px 이고 나머지 세 줄은 956.63px 라 956.63px 로 맞췄다
// 이름과 설명은 API 값이라 길면 한 줄로 자른다

// 받기 전 줄 자리 수 (Figma 줄 4개)
const skeletonRowCount = 4;

// PROT / Icon Button (Kind=Icon Button 51, 52)
const iconButtonClassName = 'mt-[20.036px] flex size-[30.009px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-13-734305381774902,13.734px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const rowClassName = 'flex h-[72.603px] items-start border-t-[0.981px] border-transparent pr-[12.011px] pl-[9.63px] not-first:border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:not-first:border-[var(--prot-dark-border-default)]';

// className: 바깥 여백
export default function SettingsMembershipCard({className = ''}) {
    const queryClient = useQueryClient();
    const {data: memberships, isLoading} = useOwnerMembershipProductsQuery();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [pauseRuleProduct, setPauseRuleProduct] = useState(null);
    const [modalMode, setModalMode] = useState(membershipModalModes.add);
    const [editingMembership, setEditingMembership] = useState(null);

    const refreshMemberships = () => queryClient.invalidateQueries({queryKey: ownerMembershipProductsQueryKey});

    const visibilityMutation = useMutation({
        mutationFn: ({productId, isVisible}) => ownerMembershipProductsApi.updateVisibility(productId, {is_visible: isVisible ? 1 : 0}),
        onSuccess: (_, {isVisible}) => showToast(isVisible ? '상품을 다시 공개했습니다.' : '상품을 숨겼습니다.'),
        onSettled: refreshMemberships,
    });

    const deleteMutation = useMutation({
        mutationFn: (productId) => ownerMembershipProductsApi.destroy(productId),
        onSuccess: refreshMemberships,
    });

    const confirmDelete = async ({id: productId, name}) => {
        const isConfirmed = await showConfirm({
            title: `${name} 상품을 삭제할까요?`,
            description: '판매만 중단하려면 목록에서 상품을 숨길 수 있습니다. 회원이 가진 회원권은 그대로 남습니다.',
            confirmLabel: '삭제하기',
            cancelLabel: '취소',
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

    // 저장하는 동안 그 줄 스위치를 막는다
    const isTogglingRow = membershipId => visibilityMutation.isPending && visibilityMutation.variables.productId === membershipId;
    const isDeletingRow = membershipId => deleteMutation.isPending && deleteMutation.variables === membershipId;

    return (
        <>
            <section className={`pb-[10.868px] ${settingsCardClassName} ${className}`}>
                <div className="flex h-[72.174px] items-start justify-between gap-[12px] border-b-[0.981px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pr-[20.856px] pl-[20.86px] dark:border-[var(--prot-dark-border-default)]">
                    <h2 className={`mt-[23.862px] min-w-0 truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>정기 회원권</h2>
                    {/* PROT / Controls (Kind=Add compact). 글자는 Figma 수정본 대로 Label small SemiBold(12px)다 */}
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
                        <li><OwnerEmptyState title="아직 등록한 상품이 없습니다" description="회원에게 판매할 첫 상품을 추가해 주세요." actionLabel="상품 추가" onAction={openAddModal}/></li>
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
                            <button type="button" aria-label={`${membership.name} 삭제`} aria-haspopup="dialog" onClick={() => confirmDelete(membership)} disabled={deleteMutation.isPending} className={`ml-[6.011px] ${iconButtonClassName}`}>
                                <ThemeImg className="size-[15.005px] max-w-none flex-none" src="/images/owner-common/icon_delete.svg" darkSrc="/images/owner-common/icon_delete_dark.svg" width={15} height={15} alt=""/>
                            </button>
                        </li>
                    ))}
                </ul>
            </section>

            <SettingsMembershipModal mode={modalMode} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} membership={editingMembership} onPauseRule={target => {
                setIsModalOpen(false);
                setPauseRuleProduct(target);
            }}/>
            <SettingsPauseRuleModal product={pauseRuleProduct} onClose={() => setPauseRuleProduct(null)} updatePauseRule={ownerMembershipProductsApi.updatePauseRule} queryKey={ownerMembershipProductsQueryKey}/>
        </>
    );
}
