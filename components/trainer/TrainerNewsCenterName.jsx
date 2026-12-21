'use client';

import Skeleton from "@/components/app/Skeleton";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";

export default function TrainerNewsCenterName() {
    const {user: me, isChecked, hasCenter} = useTrainerCenterStatus();

    if (!isChecked) {
        return (
            <div aria-busy="true" className="mt-[3px] py-[3px]">
                <Skeleton className="h-[14px] w-[96px] rounded-[4px]"/>
            </div>
        );
    }
    if (!hasCenter) return null;

    return <p className="mt-[3px] truncate font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{me.center.name}</p>;
}
