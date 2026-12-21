import Skeleton from "@/components/app/Skeleton";
import {glassCardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";

const textClassName = `truncate font-bold ${primaryTextClassName}`;

export default function OwnerMetricCard({metric, isLoading = false}) {
    return (
        <li aria-busy={isLoading} className={`flex h-[97.33px] min-w-0 flex-col gap-[4px] px-[16px] pt-[12px] ${glassCardClassName}`}>
            <p className={`text-[12px] leading-[18px] ${textClassName}`}>{metric.label}</p>
            {isLoading ? (
                <>
                    <div className="flex h-[28px] items-center"><Skeleton className="h-[20px] w-[64px] rounded-[6px]"/></div>
                    <div className="flex h-[18px] items-center justify-end"><Skeleton className="h-[12px] w-[72px] rounded-[4px]"/></div>
                </>
            ) : (
                <>
                    <p className={`min-h-[28px] text-[24px] leading-[28px] ${textClassName}`}>{metric.value}</p>
                    <p className={`min-h-[18px] truncate text-right text-[12px] leading-[18px] font-normal ${secondaryTextClassName}`}>{metric.note}</p>
                </>
            )}
        </li>
    );
}
