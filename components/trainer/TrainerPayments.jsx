'use client';

import {useId, useState} from "react";
import {useRouter} from "next/navigation";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import EmptyNotice from "@/components/app/EmptyNotice";
import SheetHandle from "@/components/app/SheetHandle";
import Skeleton from "@/components/app/Skeleton";
import {labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import {cardClassName} from "@/components/trainer/trainerClassNames";
import trainerPaymentsApi from "@/lib/api/trainer/trainerPaymentsApi";
import {PaymentStatus} from "@/enums/statuses";
import {FormatPaymentMethod} from "@/enums/types";
import {formatNumber, formatSlashMonthDay, formatTime} from "@/lib/util/utils";

// 이번달 결제 내역과 결제 상세 시트 (GET /api/trainer/payments). 읽기만 한다. 합계는 환불한 금액을 뺀다
const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const secondaryTextClassName = 'font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const brandTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]';

const getStatusLabel = payment => (payment.status === PaymentStatus.REFUNDED ? '환불' : '결제 완료');

export default function TrainerPayments() {
    const {data: payments, isLoading} = useQuery({
        queryKey: ['trainer', 'payments'],
        queryFn: () => trainerPaymentsApi.index().then(response => response.data.data),
    });
    // 닫는 전환 동안 내용이 남게 고른 결제는 비우지 않는다
    const [selected, setSelected] = useState(null);
    const [isOpen, setIsOpen] = useState(false);

    if (isLoading) return <Skeleton className="h-[200px] rounded-[18px]"/>;
    // 실패 문구는 axiosInstance 가 띄운다
    if (payments === undefined) return null;
    if (payments.length === 0) return <EmptyNotice>이번달 결제 내역이 없어요</EmptyNotice>;

    const total = payments.reduce((sum, payment) => sum + payment.amount - (payment.status === PaymentStatus.REFUNDED ? payment.refund_amount : 0), 0);
    const now = new Date();

    return (
        <>
            <dl className={`${cardClassName} flex flex-col gap-[8px] p-[16px]`}>
                <div className="flex justify-between gap-[12px]">
                    <dt className={secondaryTextClassName}>{`${now.getFullYear()}년 ${now.getMonth() + 1}월`}</dt>
                    <dd className={`font-bold ${primaryTextClassName}`}>{`${payments.length}건`}</dd>
                </div>
                <div className="flex items-center justify-between gap-[12px]">
                    <dt className={secondaryTextClassName}>결제 합계</dt>
                    <dd className={`font-extrabold text-[length:var(--prot-title-fontsize)] ${brandTextClassName}`}>{`${formatNumber(total)}원`}</dd>
                </div>
            </dl>

            <h2 className={`mt-[24px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>개별 PT 결제</h2>
            <ul className="mt-[10px] flex flex-col gap-[8px]">
                {payments.map(payment => (
                    <li key={payment.id}>
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            onClick={() => {
                                setSelected(payment);
                                setIsOpen(true);
                            }}
                            className={`${cardClassName} flex w-full cursor-pointer items-center gap-[10px] px-[16px] py-[12px] text-left`}
                        >
                            <span className="min-w-0 flex-1">
                                <span className={`block truncate font-bold ${primaryTextClassName}`}>{payment.center_user.name}</span>
                                <span className={`block truncate ${secondaryTextClassName}`}>{[formatSlashMonthDay(payment.paid_at), payment.product_name, payment.status === PaymentStatus.REFUNDED && '환불'].filter(Boolean).join(' · ')}</span>
                            </span>
                            <span className={`flex-none font-extrabold ${primaryTextClassName}`}>{`${formatNumber(payment.amount)}원`}</span>
                            <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
                        </button>
                    </li>
                ))}
            </ul>
            <p className={`mt-[12px] ${secondaryTextClassName}`}>결제 금액과 트레이너 정산액은 달라요.</p>

            <PaymentDetailSheet isOpen={isOpen} onClose={() => setIsOpen(false)} payment={selected}/>
        </>
    );
}

function PaymentDetailSheet({isOpen, onClose, payment}) {
    const router = useRouter();
    const titleId = useId();
    const rows = payment === null ? [] : [
        ['상품명', payment.product_name],
        ['결제 일시', `${new Date(payment.paid_at).toLocaleDateString('ko-KR')} ${formatTime(payment.paid_at)}`],
        ['결제 수단', FormatPaymentMethod[payment.method]],
        // 서버가 아직 예전이면 수업 시간이 없다
        payment.lesson_minutes && ['수업 시간', `${payment.lesson_minutes}분`],
        ['취소·환불', payment.status === PaymentStatus.REFUNDED ? `${formatNumber(payment.refund_amount)}원 환불` : '해당 없음'],
        ['결제 금액', `${formatNumber(payment.amount)}원`],
    ].filter(Boolean);

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="overflow-y-auto overscroll-contain rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-surface-default)] pt-[29px] pb-[calc(24px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-main)]"
        >
            <SheetHandle onClose={onClose} className="top-[0.5px]"/>
            {payment !== null && (
                <div className="px-[22px]">
                    <div className="flex items-start justify-between gap-[12px]">
                        <h2 id={titleId} className={`font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>결제 상세</h2>
                        <button type="button" aria-label="닫기" onClick={onClose} className={`relative flex-none cursor-pointer touch-target ${primaryTextClassName}`}>✕</button>
                    </div>
                    <p className={`mt-[4px] ${secondaryTextClassName}`}>{`${payment.center_user.name} 회원 · ${getStatusLabel(payment)}`}</p>
                    <dl className={`${cardClassName} mt-[16px] flex flex-col gap-[10px] p-[16px]`}>
                        {rows.map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-[16px]">
                                <dt className={`flex-none ${secondaryTextClassName}`}>{label}</dt>
                                <dd className={`min-w-0 text-right font-bold wrap-anywhere ${label === '결제 금액' ? `text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${brandTextClassName}` : primaryTextClassName}`}>{value}</dd>
                            </div>
                        ))}
                    </dl>
                    <p className={`mt-[14px] ${secondaryTextClassName}`}>결제 금액과 트레이너 정산액은 달라요.</p>
                    <button type="button" onClick={() => router.push('/trainer/mypage/settlement')} className={`mt-[14px] h-[50px] w-full ${primaryButtonClassName} ${labelClassName}`}>내 PT 정산 보기</button>
                </div>
            )}
        </BottomSheet>
    );
}
