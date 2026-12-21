'use client';

import {useId, useState} from "react";
import {useMutation, useMutationState, useQuery, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import CouponFormModal, {couponModalModes} from "@/components/owner/CouponFormModal";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import useListPageClamp from "@/hooks/useListPageClamp";
import useQueryForm from "@/hooks/useQueryForm";
import ownerCouponsApi from "@/lib/api/owner/ownerCouponsApi";
import {showConfirm} from "@/lib/util/dialog";
import {formatListCountLabel, formatNumber, formatPoint, formatWon} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    cardClassName,
    labelSmallClassName,
    primaryTextClassName,
    rowIconButtonClassName,
    secondaryTextClassName,
    tableHeaderLabelClassName,
} from "@/components/owner/ownerClassNames";

const skeletonRowCount = 10;

const visibilityMutationKey = ['owner', 'coupons', 'visibility'];

const columnsClassName = 'grid grid-cols-[minmax(0,190fr)_minmax(0,100fr)_minmax(0,100fr)_minmax(0,150fr)_minmax(0,110fr)_minmax(0,80fr)_minmax(0,90fr)_minmax(0,70fr)_minmax(0,70fr)_64px_84px]';

const rowClassName = `h-[56.67px] items-center border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`;

const headerLabelClassName = `pl-[14px] ${tableHeaderLabelClassName}`;

const cellTextClassName = `min-w-0 truncate pl-[14px] font-semibold ${bodySmallClassName}`;

const formatMinPayment = amount => (amount === 0 ? '제한 없음' : `${formatWon(amount)} 이상`);

const formatMonthlyLimit = monthlyLimit => (monthlyLimit === null ? '제한 없음' : `${formatNumber(monthlyLimit)}장`);

export default function CouponBoard({className = ''}) {
    const titleId = useId();
    const queryClient = useQueryClient();
    const {form, setForm} = useQueryForm({page: 1});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState(couponModalModes.add);
    const [editingCoupon, setEditingCoupon] = useState(null);

    const page = Math.max(form.page, 1);
    const listParams = {page};

    const listQuery = useQuery({
        queryKey: ['owner', 'coupons', 'list', listParams],
        queryFn: () => ownerCouponsApi.index(listParams).then(response => response.data),
    });
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const coupons = listQuery.data === undefined ? null : listQuery.data.data;

    const refreshCoupons = () => queryClient.invalidateQueries({queryKey: ['owner', 'coupons']});

    const visibilityMutation = useMutation({
        mutationKey: visibilityMutationKey,
        mutationFn: coupon => ownerCouponsApi.updateVisibility(coupon.id, {is_visible: coupon.is_visible === 1 ? 0 : 1}),
        onSettled: refreshCoupons,
    });
    const togglingCouponIds = useMutationState({
        filters: {mutationKey: visibilityMutationKey, status: 'pending'},
        select: mutation => mutation.state.variables.id,
    });

    const deleteMutation = useMutation({
        mutationFn: couponId => ownerCouponsApi.destroy(couponId),
        onSuccess: refreshCoupons,
    });

    const confirmDelete = async coupon => {
        const isConfirmed = await showConfirm({
            title: '쿠폰을 삭제할까요?',
            description: `${coupon.name} 쿠폰이 회원앱 교환 목록에서 제외돼요. 이미 발급된 쿠폰은 유효기간까지 사용할 수 있어요.`,
            confirmLabel: '삭제하기',
            isDestructive: true,
        });

        if (isConfirmed) deleteMutation.mutate(coupon.id);
    };

    const openAddModal = () => {
        setModalMode(couponModalModes.add);
        setEditingCoupon(null);
        setIsModalOpen(true);
    };

    const openEditModal = coupon => {
        setModalMode(couponModalModes.edit);
        setEditingCoupon(coupon);
        setIsModalOpen(true);
    };

    const isDeletingRow = couponId => deleteMutation.isPending && deleteMutation.variables === couponId;
    const isToggleDisabled = coupon => togglingCouponIds.includes(coupon.id) || isDeletingRow(coupon.id);

    return (
        <>
            <section aria-labelledby={titleId} className={`${cardClassName} ${className}`}>
                <div className={`flex flex-wrap items-center justify-between gap-x-[12px] gap-y-[10px] border-b-[0.667px] py-[15px] pr-[10.12px] pl-[19.48px] ${borderColorClassName}`}>
                    <div className="min-w-0 flex-1">
                        <h2 id={titleId} className={`truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>교환 쿠폰</h2>
                        <p className={`mt-[2px] font-normal break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                            쿠폰을 수정하면 이후 교환되는 쿠폰부터 적용되고, 이미 발급된 쿠폰의 할인 금액과 유효기간은 바뀌지 않아요. 노출을 끄면 회원앱 교환 목록에서 숨겨지고, 노출을 끄거나 삭제해도 이미 발급된 쿠폰은 유효기간까지 사용할 수 있어요.
                        </p>
                    </div>
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={openAddModal}
                        className={`flex h-[38px] flex-none cursor-pointer items-center justify-center gap-[var(--prot-shared-itemspacing-4,4px)] rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-brand-primary)] px-[15px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`}
                    >
                        쿠폰 등록
                        <Img className="size-[16px] flex-none" src="/images/owner-users/icon_add.svg" width={16} height={16} alt=""/>
                    </button>
                </div>

                <div role="table" aria-labelledby={titleId} aria-busy={isListLoading}>
                    <div role="row" className={`h-[37.67px] items-center border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`}>
                        <span role="columnheader" className={headerLabelClassName}>쿠폰 이름</span>
                        <span role="columnheader" className={headerLabelClassName}>필요 포인트</span>
                        <span role="columnheader" className={headerLabelClassName}>할인 금액</span>
                        <span role="columnheader" className={headerLabelClassName}>사용 가능 상품</span>
                        <span role="columnheader" className={headerLabelClassName}>최소 결제 금액</span>
                        <span role="columnheader" className={headerLabelClassName}>유효기간</span>
                        <span role="columnheader" className={headerLabelClassName}>한 달 한도</span>
                        <span role="columnheader" className={headerLabelClassName}>발급</span>
                        <span role="columnheader" className={headerLabelClassName}>사용</span>
                        <span role="columnheader" className={headerLabelClassName}>노출</span>
                        <span role="columnheader"><span className="sr-only">관리</span></span>
                    </div>

                    {isListLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                        <div key={index} role="row" className={rowClassName}>
                            <span role="cell" className="pl-[14px]"><Skeleton className="h-[14px] w-[120px] max-w-full rounded-[4px]"/></span>
                            {Array.from({length: 8}, (_, cellIndex) => (
                                <span key={cellIndex} role="cell" className="pl-[14px]"><Skeleton className="h-[14px] w-[48px] max-w-full rounded-[4px]"/></span>
                            ))}
                            <span role="cell" className="pl-[14px]"><Skeleton className="h-[24px] w-[42px] rounded-[12px]"/></span>
                            <span role="cell" className="flex gap-[6px] pl-[14px]">
                                <Skeleton className="size-[28px] rounded-[8px]"/>
                                <Skeleton className="size-[28px] rounded-[8px]"/>
                            </span>
                        </div>
                    ))}

                    {!isListLoading && coupons !== null && coupons.length === 0 && (
                        <EmptyNotice className="px-[19.48px] py-[20px]">아직 등록한 교환 쿠폰이 없어요</EmptyNotice>
                    )}

                    {!isListLoading && coupons !== null && coupons.map(coupon => (
                        <div key={coupon.id} role="row" className={rowClassName}>
                            <span role="cell" title={coupon.name} className={`${cellTextClassName} font-bold ${primaryTextClassName}`}>{coupon.name}</span>
                            <span role="cell" className={`${cellTextClassName} ${primaryTextClassName}`}>{formatPoint(coupon.required_point)}</span>
                            <span role="cell" className={`${cellTextClassName} font-extrabold ${primaryTextClassName}`}>{formatWon(coupon.discount_amount)}</span>
                            <span role="cell" title={coupon.target_label} className={`${cellTextClassName} ${primaryTextClassName}`}>{coupon.target_label}</span>
                            <span role="cell" className={`${cellTextClassName} ${secondaryTextClassName}`}>{formatMinPayment(coupon.min_payment_amount)}</span>
                            <span role="cell" className={`${cellTextClassName} ${secondaryTextClassName}`}>{`${formatNumber(coupon.valid_days)}일`}</span>
                            <span role="cell" className={`${cellTextClassName} ${secondaryTextClassName}`}>{formatMonthlyLimit(coupon.monthly_limit)}</span>
                            <span role="cell" className={`${cellTextClassName} ${primaryTextClassName}`}>{`${formatNumber(coupon.issued_count)}장`}</span>
                            <span role="cell" className={`${cellTextClassName} ${primaryTextClassName}`}>{`${formatNumber(coupon.used_count)}장`}</span>
                            <span role="cell" className="pl-[14px]">
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={coupon.is_visible === 1}
                                    aria-label={`${coupon.name} 노출`}
                                    onClick={() => visibilityMutation.mutate(coupon)}
                                    disabled={isToggleDisabled(coupon)}
                                    className="block cursor-pointer rounded-full disabled:cursor-default"
                                >
                                    <SwitchTrack isOn={coupon.is_visible === 1} size="small"/>
                                </button>
                            </span>
                            <span role="cell" className="flex gap-[6px] pl-[14px]">
                                <button type="button" aria-label={`${coupon.name} 수정`} aria-haspopup="dialog" onClick={() => openEditModal(coupon)} disabled={isDeletingRow(coupon.id)} className={`${rowIconButtonClassName} disabled:cursor-default`}>
                                    <ThemeImg className="size-[14px] max-w-none flex-none" src="/images/owner-settings/icon_row_edit.svg" darkSrc="/images/owner-settings/icon_row_edit_dark.svg" width={14} height={14} alt=""/>
                                </button>
                                <button type="button" aria-label={`${coupon.name} 삭제`} aria-haspopup="dialog" onClick={() => confirmDelete(coupon)} disabled={deleteMutation.isPending} className={`${rowIconButtonClassName} disabled:cursor-default`}>
                                    <ThemeImg className="size-[15px] max-w-none flex-none" src="/images/owner-common/icon_delete.svg" darkSrc="/images/owner-common/icon_delete_dark.svg" width={15} height={15} alt=""/>
                                </button>
                            </span>
                        </div>
                    ))}
                </div>

                <OwnerListFooter
                    countLabel={isListLoading ? null : (listQuery.data === undefined ? '' : formatListCountLabel(listQuery.data.meta, '개'))}
                    page={page}
                    lastPage={listQuery.data === undefined ? 1 : listQuery.data.meta.last_page}
                    onChangePage={nextPage => setForm({page: nextPage})}
                    className="mt-[8.22px] pb-[21px]"
                    countClassName="mt-[5px] pl-[19.48px]"
                />
            </section>

            <CouponFormModal mode={modalMode} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} coupon={editingCoupon}/>
        </>
    );
}
