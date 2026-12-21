'use client';

import {useMutation, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import trainerPtProductsApi from "@/lib/api/trainer/trainerPtProductsApi";
import {formatNumber} from "@/lib/util/utils";

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const cardClassName = 'flex flex-col rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[15.037px] pr-[16.013px] pb-[8.037px] pl-[15.611px] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

export default function ProductCard({product, onEdit}) {
    const queryClient = useQueryClient();
    const visibilityMutation = useMutation({
        mutationFn: (isVisible) => trainerPtProductsApi.updateVisibility(product.id, {is_visible: isVisible}),
        onSuccess: () => queryClient.invalidateQueries({queryKey: ['trainer', 'pt-products']}),
    });
    const isVisible = visibilityMutation.isPending ? visibilityMutation.variables === 1 : product.is_visible === 1;

    return (
        <li className={cardClassName}>
            <div className="flex items-start gap-[12px]">
                <p className={`min-w-0 flex-1 font-bold wrap-anywhere text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{product.name}</p>
                <button type="button" role="switch" aria-checked={isVisible} aria-label={`${product.name} 노출`} onClick={() => visibilityMutation.mutate(isVisible ? 0 : 1)} disabled={visibilityMutation.isPending} className="relative flex-none cursor-pointer rounded-full touch-target disabled:cursor-default">
                    <SwitchTrack isOn={isVisible} size="small"/>
                </button>
            </div>

            <p className={`mt-[1.694px] font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                {product.subtitle !== null && <span className="wrap-anywhere">{`${product.subtitle}, `}</span>}
                <span className="whitespace-nowrap">{`${product.lesson_minutes}분`}</span>
            </p>

            <p className={`mt-[4.288px] ml-[0.426px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{`${formatNumber(product.price)}원`}</p>

            <button type="button" aria-haspopup="dialog" onClick={onEdit} className={`relative mt-[7px] mr-[4.027px] cursor-pointer self-end font-semibold touch-target whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>수정하기</button>
        </li>
    );
}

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
