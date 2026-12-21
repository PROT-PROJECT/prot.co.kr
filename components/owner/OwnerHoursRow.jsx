import SwitchTrack from "@/components/app/SwitchTrack";
import Skeleton from "@/components/app/Skeleton";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";

export default function OwnerHoursRow({day, onChangeTime, onToggleClosed, className, labelClassName, timesClassName, timeInputClassName, dashClassName = '', closedClassName = ''}) {
    return (
        <div className={`flex items-center ${className}`}>
            <span className={`font-bold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName} ${labelClassName}`}>{day.label}</span>
            <div className={`flex items-center ${timesClassName}`}>
                <input
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    name={`${day.key}-start`}
                    aria-label={`${day.label} 시작 시간`}
                    value={day.start}
                    disabled={day.isClosed}
                    onChange={event => onChangeTime(day.key, 'start', event.target.value)}
                    className={timeInputClassName}
                />
                <span className={`font-normal text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${tertiaryTextClassName} ${dashClassName}`}>–</span>
                <input
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    name={`${day.key}-end`}
                    aria-label={`${day.label} 끝 시간`}
                    value={day.end}
                    disabled={day.isClosed}
                    onChange={event => onChangeTime(day.key, 'end', event.target.value)}
                    className={timeInputClassName}
                />
            </div>
            <div className={`ml-auto flex items-center gap-[var(--prot-shared-itemspacing-8,8px)] ${closedClassName}`}>
                <span className={`font-semibold whitespace-nowrap ${secondaryTextClassName} ${bodySmallClassName}`}>휴무</span>
                <button type="button" role="switch" aria-checked={day.isClosed} aria-label={`${day.label} 휴무`} onClick={() => onToggleClosed(day.key)} className="cursor-pointer rounded-full">
                    <SwitchTrack isOn={day.isClosed} size="small"/>
                </button>
            </div>
        </div>
    );
}

export function OwnerHoursRowSkeleton({label, className, labelClassName, timesClassName, timeSkeletonClassName, dashClassName = '', closedClassName = ''}) {
    return (
        <div className={`flex items-center ${className}`}>
            <span className={`font-bold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName} ${labelClassName}`}>{label}</span>
            <div className={`flex items-center ${timesClassName}`}>
                <Skeleton className={timeSkeletonClassName}/>
                <span className={`font-normal text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${tertiaryTextClassName} ${dashClassName}`}>–</span>
                <Skeleton className={timeSkeletonClassName}/>
            </div>
            <div className={`ml-auto flex items-center gap-[var(--prot-shared-itemspacing-8,8px)] ${closedClassName}`}>
                <span className={`font-semibold whitespace-nowrap ${secondaryTextClassName} ${bodySmallClassName}`}>휴무</span>
                <Skeleton className="h-[24px] w-[42px] rounded-full"/>
            </div>
        </div>
    );
}
