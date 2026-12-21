import Skeleton from "@/components/app/Skeleton";
import {formatNumber} from "@/lib/util/utils";

export default function TrainerNameSatisfaction({name, satisfiedUserCount, className}) {
    return (
        <div className={`flex flex-col items-center gap-[3px] text-center wrap-anywhere ${className}`}>
            <h2 className="font-bold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{`${name} 트레이너`}</h2>
            {satisfiedUserCount > 0 && (
                <p className="font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{`${formatNumber(satisfiedUserCount)}명의 회원님이 만족했어요`}</p>
            )}
        </div>
    );
}

export function TrainerNameSatisfactionSkeleton({className}) {
    return (
        <div className={`flex flex-col items-center gap-[3px] ${className}`}>
            <div className="py-[4px]">
                <Skeleton className="h-[24px] w-[150px] rounded-[4px]"/>
            </div>
            <div className="py-[3px]">
                <Skeleton className="h-[12px] w-[140px] rounded-[4px]"/>
            </div>
        </div>
    );
}
