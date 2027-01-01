'use client';

import {useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import ownerUserCouponsApi from "@/lib/api/owner/ownerUserCouponsApi";
import {formatDate, formatWon} from "@/lib/util/utils";
import {
    bodySmallClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInfoRowClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    placeholderClassName,
    primaryTextClassName,
    secondaryTextClassName,
    textareaClassName,
} from "@/components/owner/ownerClassNames";

const reasonMaxLength = 100;

export default function UserCouponRevokeModal({userCoupon, isOpen, onClose}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const reasonId = `${fieldId}-reason`;
    const queryClient = useQueryClient();
    const [reason, setReason] = useState('');
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) setReason('');
    }

    // 회수하면 포인트가 돌아가 회원별 포인트 화면도 함께 받는다
    const refreshUserCoupons = () => Promise.all([['owner', 'user-coupons'], ['owner', 'points']].map(queryKey => queryClient.invalidateQueries({queryKey})));

    const revokeMutation = useMutation({
        mutationFn: () => ownerUserCouponsApi.revoke(userCoupon.id, {reason: reason.trim()}),
        onSuccess: async () => {
            await refreshUserCoupons();
            onClose();
        },
        onError: refreshUserCoupons,
    });
    const canRevoke = userCoupon !== null && reason.trim() !== '' && !revokeMutation.isPending;

    const closeModal = () => {
        if (!revokeMutation.isPending) onClose();
    };

    const infoRows = userCoupon === null ? [] : [
        {label: '회원', value: userCoupon.user_name},
        {label: '쿠폰', value: userCoupon.name},
        {label: '할인 금액', value: formatWon(userCoupon.discount_amount)},
        {label: '유효기간', value: `${formatDate(userCoupon.valid_until, '.')}까지`},
    ];

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>쿠폰 회수</h2>
                <p className={`break-keep ${modalDescriptionClassName}`}>회수하면 회원이 쿠폰을 사용할 수 없고, 교환에 사용한 포인트를 돌려줘요.</p>
            </div>

            <div className="pr-[23.81px] pl-[24.02px]">
                <dl className="mt-[16px]">
                    {infoRows.map(row => (
                        <div key={row.label} className={modalInfoRowClassName}>
                            <dt className={`flex-none font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>{row.label}</dt>
                            <dd className={`min-w-0 truncate text-right font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{row.value}</dd>
                        </div>
                    ))}
                </dl>

                <div className="mt-[13.022px] flex items-start justify-between gap-[12px]">
                    <label htmlFor={reasonId} className={modalFieldLabelClassName}>회수 사유</label>
                    <span className={`flex-none font-medium whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{`${reason.length} / ${reasonMaxLength}`}</span>
                </div>
                <textarea
                    id={reasonId}
                    value={reason}
                    maxLength={reasonMaxLength}
                    onChange={event => setReason(event.target.value)}
                    placeholder="회수 사유를 입력해주세요"
                    className={`mt-[4.29px] ${textareaClassName} ${placeholderClassName}`}
                />
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={revokeMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    취소
                </button>
                <button type="button" onClick={() => revokeMutation.mutate()} disabled={!canRevoke} className={modalSaveButtonClassName}>
                    회수하기
                </button>
            </div>
        </CenterModal>
    );
}
