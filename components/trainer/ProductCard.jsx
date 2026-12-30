'use client';

import {useMutation, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import trainerPtProductsApi from "@/lib/api/trainer/trainerPtProductsApi";
import {formatNumber} from "@/lib/util/utils";

// PT 상품 관리 화면(1:8856)의 상품 카드 하나 (PROT / Card / Patterns, Kind=Content 96)
// 카드 높이는 Figma 128px 고정이지만 상품명, 보조문구가 길면 줄바꿈하고 카드가 늘어나게 여백으로 만든다 (Figma 128px 과 같은 높이가 된다)
// 테두리(0.963px)가 있어서 여백은 테두리 안쪽 값이다. 다크 시안은 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있고 그림자가 더 진하다
// 값은 GET /api/trainer/pt-products 의 상품 한 행이다
// 노출 스위치: PATCH /api/trainer/pt-products/{id}/visibility (is_visible). 저장하는 동안은 바뀔 값으로 그리고 누를 수 없게 두며, 실패하면 서버 값으로 돌아간다

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const cardClassName = 'flex flex-col rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[15.037px] pr-[16.013px] pb-[8.037px] pl-[15.611px] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

// product: 상품 한 행, onEdit: 수정하기 (상품 수정 모달을 띄운다), openDialog: 숨기기 전에 묻는 창
export default function ProductCard({product, onEdit, openDialog}) {
    const queryClient = useQueryClient();
    // 다시 받을 때까지 끝나지 않아 스위치가 잠긴 채로 있다
    const visibilityMutation = useMutation({
        mutationFn: (isVisible) => trainerPtProductsApi.updateVisibility(product.id, {is_visible: isVisible}),
        onSuccess: () => queryClient.invalidateQueries({queryKey: ['trainer', 'pt-products']}),
    });
    const isVisible = visibilityMutation.isPending ? visibilityMutation.variables === 1 : product.is_visible === 1;
    // 켤 때는 바로, 끌 때는 Figma 1876:52932 처럼 한 번 묻는다
    const toggle = () => {
        if (!isVisible) return visibilityMutation.mutate(1);
        openDialog({
            title: '상품을 숨길까요?',
            description: `${product.name} 상품을 회원 앱에서 숨겨요.\n언제든지 다시 판매할 수 있어요.`,
            confirmLabel: '상품 숨기기',
            cancelLabel: '취소',
            onConfirm: () => visibilityMutation.mutate(0),
        });
    };

    return (
        <li className={cardClassName}>
            {/* 상품명은 API 값이라 길면 스위치 앞에서 줄바꿈한다. 스위치와 붙지 않게 12px 을 둔다 */}
            <div className="flex items-start gap-[12px]">
                <p className={`min-w-0 flex-1 font-bold wrap-anywhere text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{`${product.name} · ${isVisible ? '판매 중' : '숨김'}`}</p>
                <button type="button" role="switch" aria-checked={isVisible} aria-label={`${product.name} 노출`} onClick={toggle} disabled={visibilityMutation.isPending} className="relative flex-none cursor-pointer rounded-full touch-target disabled:cursor-default">
                    <SwitchTrack isOn={isVisible} size="small"/>
                </button>
            </div>

            {/* 회당 단가와 수업 시간 (Figma 1:8856) */}
            <p className={`mt-[1.694px] font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{`1회 ${formatNumber(Math.round(product.price / product.lesson_count))}원 · ${product.lesson_minutes}분`}</p>

            {/* Figma 가격은 상품명보다 0.426px 오른쪽에 있다. API 값이라 카드 폭을 넘으면 줄바꿈한다 */}
            <p className={`mt-[4.288px] ml-[0.426px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{`${formatNumber(product.price)}원`}</p>

            {/* Figma 연결은 두 번째, 세 번째 카드의 수정하기에만 걸려 있다. 같은 카드라 모든 카드에서 상품 수정 모달을 띄운다 */}
            <button type="button" aria-haspopup="dialog" onClick={onEdit} className={`relative mt-[7px] mr-[4.027px] cursor-pointer self-end font-semibold touch-target whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>수정하기</button>
        </li>
    );
}

// 받기 전 카드 자리. 상품명 줄(16px, 줄 24px)과 스위치(42x24), 보조문구 줄(14px, 줄 20px), 가격(18px, 줄 26px), 수정하기 줄을 같은 크기의 상자로 그린다
export function ProductCardSkeleton() {
    return (
        <li className={cardClassName}>
            <div className="flex items-start gap-[12px]">
                <div className="min-w-0 flex-1 py-[4px]">
                    <Skeleton className="h-[16px] w-[96px] rounded-[4px]"/>
                </div>
                <Skeleton className="h-[24px] w-[42px] flex-none rounded-full"/>
            </div>
            <div className="mt-[1.694px] py-[3px]">
                <Skeleton className="h-[14px] w-[150px] max-w-full rounded-[4px]"/>
            </div>
            <div className="mt-[4.288px] ml-[0.426px] py-[4px]">
                <Skeleton className="h-[18px] w-[110px] rounded-[4px]"/>
            </div>
            <div className="mt-[7px] mr-[4.027px] self-end py-[3px]">
                <Skeleton className="h-[14px] w-[44px] rounded-[4px]"/>
            </div>
        </li>
    );
}
