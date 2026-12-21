'use client';

import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";

const noticeTextClassName = 'min-w-0 font-bold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function ExerciseCenterNotice() {
    const {user: me, isChecked, hasCenter} = useTrainerCenterStatus();
    const isLoading = !isChecked;
    if (isChecked && !hasCenter) return null;

    return (
        <div aria-busy={isLoading || undefined} className="mt-[10px] flex items-center gap-[6px] rounded-[10px] border border-[var(--prot-color-brand-primary-alpha-20)] bg-[var(--prot-color-surface-canvas)] px-[11.571px] py-[7.571px] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-background-secondary)]">
            <Img className="flex-none" src="/images/trainer-routines/icon_pin.svg" width={13} height={13} alt=""/>
            {isLoading && <Skeleton className="my-[3px] h-[14px] w-[120px] rounded-[4px]"/>}
            {!isLoading && <span className={`truncate ${noticeTextClassName}`}>{me.center.name} 보유 기구</span>}
        </div>
    );
}
