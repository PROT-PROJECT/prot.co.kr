'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import SwitchTrack from "@/components/app/SwitchTrack";
import OwnerEmptyState from "@/components/owner/OwnerEmptyState";
import SettingsCenterPtProductModal, {centerPtProductsQueryKey, eventStatusLabels} from "@/components/owner/SettingsCenterPtProductModal";
import ownerCenterPtProductsApi from "@/lib/api/owner/ownerCenterPtProductsApi";
import {showConfirm} from "@/lib/util/dialog";
import {showToast} from "@/lib/util/toast";
import {formatNumber, formatWon} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    brandTextClassName,
    captionClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardClassName,
} from "@/components/owner/ownerClassNames";

// 센터 공통 PT 상품 카드 (Figma 설정02 1:14822, 숨기기·삭제 확인 02.6, 02.7)
// 이벤트가 있는 상품은 이벤트 횟수("10 + 2회"), 총액, 기간을 보여 준다. 판매와 회원앱 선택은 아직 없다
// 서버에 이 경로가 없으면(404) 카드를 그리지 않는다

const objectParticle = word => {
    const code = word.charCodeAt(word.length - 1) - 0xAC00;
    return code >= 0 && code <= 11171 && code % 28 !== 0 ? '을' : '를';
};

const toDotDate = date => date.replaceAll('-', '.');

const getSummary = product => {
    const {event} = product;
    if (!event) {
        return {price: product.price, count: `${product.lesson_count}회`, detail: `회당 ${formatNumber(product.unit_price)}원 · 유효 ${product.valid_months}개월`};
    }
    return {
        price: event.total_price,
        count: `${product.lesson_count} + ${event.bonus_count}회`,
        detail: `회당 ${formatNumber(Math.round(event.total_price / event.total_lesson_count))}원 · ${toDotDate(event.started_on)} – ${toDotDate(event.ended_on.startsWith(event.started_on.slice(0, 4)) ? event.ended_on.slice(5) : event.ended_on)}`,
    };
};

const badgeClassName = `flex-none rounded-[6px] px-[8px] py-[2px] font-bold whitespace-nowrap ${captionClassName}`;

const iconButtonClassName = `flex size-[30px] flex-none cursor-pointer items-center justify-center rounded-[13.734px] border-[1.717px] bg-[var(--prot-color-surface-default)] disabled:cursor-default dark:bg-[var(--prot-dark-surface-elevated)] ${borderColorClassName}`;

export default function SettingsCenterPtProductCard({className = ''}) {
    const queryClient = useQueryClient();
    const {data: payload, error, refetch} = useQuery({
        queryKey: centerPtProductsQueryKey,
        queryFn: () => ownerCenterPtProductsApi.index({}, {skipAlert: true}).then(response => response.data),
        retry: false,
    });
    const products = payload?.data;
    const [modal, setModal] = useState({isOpen: false, product: null});

    const refresh = () => queryClient.invalidateQueries({queryKey: centerPtProductsQueryKey});

    const visibilityMutation = useMutation({
        mutationFn: ({productId, isVisible}) => ownerCenterPtProductsApi.updateVisibility(productId, {is_visible: isVisible ? 1 : 0}),
        onSuccess: (_, {isVisible}) => showToast(isVisible ? '상품을 다시 공개했습니다.' : '상품을 숨겼습니다.'),
        onSettled: refresh,
    });
    const deleteMutation = useMutation({
        mutationFn: productId => ownerCenterPtProductsApi.destroy(productId),
        onSettled: refresh,
    });

    if (!products) {
        // 서버에 아직 없는 기능(404, 405)만 카드를 숨기고, 다른 실패는 알리고 다시 받게 한다
        if (!error || [404, 405].includes(error.response?.status)) return null;
        return (
            <section className={`p-[20px] ${settingsCardClassName} ${className}`}>
                <OwnerEmptyState title="센터 공통 PT 상품을 불러오지 못했습니다" description="잠시 후 다시 시도해 주세요." actionLabel="다시 시도" onAction={() => refetch()}/>
            </section>
        );
    }

    const toggleVisibility = async ({id: productId, name, is_visible: isVisible}) => {
        const isHiding = Boolean(isVisible);
        if (isHiding && !await showConfirm({
            title: `‘${name}’${objectParticle(name)} 숨길까요?`,
            description: '상품이 숨김 상태가 됩니다.\n공개 스위치를 켜면 다시 공개할 수 있습니다.',
            confirmLabel: '숨기기',
            cancelLabel: '취소',
        })) return;
        visibilityMutation.mutate({productId, isVisible: !isHiding});
    };

    const confirmDelete = async ({id: productId, name}) => {
        const isConfirmed = await showConfirm({
            title: `‘${name}’${objectParticle(name)} 삭제할까요?`,
            description: '삭제한 상품은 목록에서 사라집니다.\n잠시 내려 두려면 숨기기를 이용해 주세요.',
            confirmLabel: '상품 삭제',
            cancelLabel: '취소',
            isDestructive: true,
        });
        if (isConfirmed) deleteMutation.mutate(productId);
    };

    const openAddModal = () => setModal({isOpen: true, product: null});
    const isBusy = productId => (visibilityMutation.isPending && visibilityMutation.variables.productId === productId) || (deleteMutation.isPending && deleteMutation.variables === productId);

    return (
        <>
            <section className={`p-[20px] ${settingsCardClassName} ${className}`}>
                <div className={`flex items-center justify-between gap-[12px] border-b pb-[14px] ${borderColorClassName}`}>
                    <h2 className={`min-w-0 truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>센터 공통 PT 상품</h2>
                    <button type="button" aria-haspopup="dialog" onClick={openAddModal} className={`flex h-[36px] flex-none cursor-pointer items-center justify-center gap-[12px] rounded-[17.168px] border-[1.717px] bg-[var(--prot-color-surface-default)] px-[16px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName} ${borderColorClassName}`}>
                        <ThemeImg className="size-[16px] flex-none" src="/images/owner-settings/icon_add.svg" darkSrc="/images/owner-settings/icon_add_dark.svg" width={16} height={16} alt=""/>
                        공통 PT 추가
                    </button>
                </div>

                {products.length === 0 && <OwnerEmptyState title="아직 등록한 상품이 없습니다" description="트레이너 구분 없이 센터에서 함께 파는 PT 상품을 추가해 주세요." actionLabel="상품 추가" onAction={openAddModal}/>}

                <ul className="mt-[16px] grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-[14px]">
                    {products.map(product => {
                        const {price, count, detail} = getSummary(product);
                        const status = product.event?.status;
                        return (
                            <li key={product.id} className={`flex min-w-0 flex-col gap-[6px] rounded-[24px] border-[1.717px] px-[16px] py-[14px] ${borderColorClassName}`}>
                                <div className="flex items-start gap-[8px]">
                                    <p className={`min-w-0 flex-1 wrap-anywhere font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{product.name}</p>
                                    {status && (
                                        <span className={`${badgeClassName} ${status === 'ENDED' ? `bg-[var(--prot-color-supporting-0f172a-alpha-7)] dark:bg-[var(--prot-dark-surface-selected)] ${secondaryTextClassName}` : `bg-[rgba(245,67,54,0.08)] ${brandTextClassName}`}`}>
                                            {status === 'ENDED' ? eventStatusLabels.ENDED : `이벤트 ${status === 'ACTIVE' ? '진행' : '예정'}`}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-baseline justify-between gap-[8px]">
                                    <p className={`font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{formatWon(price)}</p>
                                    <p className={`flex-none font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{count}</p>
                                </div>
                                <p className={`${bodySmallClassName} ${secondaryTextClassName}`}>{detail}{product.lesson_minutes ? ` · 1회 ${product.lesson_minutes}분` : ''}</p>
                                <div className={`mt-[4px] flex items-center gap-[8px] border-t pt-[10px] ${borderColorClassName}`}>
                                    <button type="button" role="switch" aria-checked={Boolean(product.is_visible)} aria-label={`${product.name} 공개`} disabled={isBusy(product.id)} onClick={() => toggleVisibility(product)} className="flex-none cursor-pointer rounded-full disabled:cursor-default">
                                        <SwitchTrack isOn={Boolean(product.is_visible)} size="small"/>
                                    </button>
                                    <span className={`min-w-0 flex-1 font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>{product.is_visible ? '공개' : '숨김'}</span>
                                    <button type="button" aria-label={`${product.name} 수정`} aria-haspopup="dialog" disabled={isBusy(product.id)} onClick={() => setModal({isOpen: true, product})} className={iconButtonClassName}>
                                        <ThemeImg className="size-[14px] max-w-none flex-none" src="/images/owner-settings/icon_row_edit.svg" darkSrc="/images/owner-settings/icon_row_edit_dark.svg" width={14} height={14} alt=""/>
                                    </button>
                                    <button type="button" aria-label={`${product.name} 삭제`} aria-haspopup="dialog" disabled={isBusy(product.id)} onClick={() => confirmDelete(product)} className={iconButtonClassName}>
                                        <ThemeImg className="size-[15px] max-w-none flex-none" src="/images/owner-common/icon_delete.svg" darkSrc="/images/owner-common/icon_delete_dark.svg" width={15} height={15} alt=""/>
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <SettingsCenterPtProductModal isOpen={modal.isOpen} onClose={() => setModal(current => ({...current, isOpen: false}))} product={modal.product} hasLessonMinutes={Boolean(payload.extended)}/>
        </>
    );
}
