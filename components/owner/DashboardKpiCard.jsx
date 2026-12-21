import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {tooltipClassName} from "@/components/app/commonClassNames";
import {glassCardClassName} from "@/components/owner/ownerClassNames";

const iconPath = '/images/owner-dashboard';

const helpIconParts = [
    {name: 'help_circle', className: 'top-[1.283px] left-[1.283px] size-[11.433px]', width: 11, height: 11},
    {name: 'help_mark', className: 'top-[3.617px] left-[5.074px] h-[4.433px] w-[3.85px]', width: 4, height: 4},
    {name: 'help_dot', className: 'top-[9.333px] left-[6.416px] size-[1.167px]', width: 1, height: 1},
];

export default function DashboardKpiCard({kpi, isLoading = false}) {
    const tooltipId = `kpi-help-${kpi.key}`;

    return (
        <div className={`relative flex h-[132px] min-w-0 flex-col px-[17.67px] pt-[17.66px] ${glassCardClassName}`}>
            <div className="flex items-start">
                <span className="flex size-[32px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-9,9px)] bg-[var(--prot-color-brand-primary-alpha-4)] dark:bg-[var(--prot-dark-brand-tint)]">
                    <Img className="size-[20px]" src={`${iconPath}/${kpi.icon}.svg`} width={20} height={20} alt=""/>
                </span>
                <p className="mt-[6px] ml-[10px] min-w-0 flex-1 truncate pr-[8px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-semibold text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                    {kpi.label}
                </p>
                <span className="relative mt-[9px] flex-none">
                    <button type="button" aria-label={`${kpi.label} 도움말`} aria-describedby={tooltipId} className="peer relative block size-[14px] cursor-pointer">
                        {helpIconParts.map(part => (
                            <ThemeImg
                                key={part.name}
                                className={`absolute max-w-none ${part.className}`}
                                src={`${iconPath}/${part.name}.svg`}
                                darkSrc={`${iconPath}/${part.name}_dark.svg`}
                                width={part.width}
                                height={part.height}
                                alt=""
                            />
                        ))}
                    </button>
                    <span
                        id={tooltipId}
                        role="tooltip"
                        className={`invisible absolute top-[calc(100%+8px)] right-0 z-20 flex flex-col gap-[var(--prot-shared-itemspacing-4,4px)] whitespace-nowrap peer-hover:visible peer-focus:visible ${tooltipClassName}`}
                    >
                        <span className="font-bold">도움말</span>
                        <span className="font-medium">{kpi.help}</span>
                    </span>
                </span>
            </div>
            {!isLoading && kpi.value === null && (
                <>
                    <div className="mt-[11px] h-[var(--prot-metric-lineheight)]"/>
                    <div className="mt-[-1.33px] h-[var(--prot-bodysmall-lineheight)]"/>
                </>
            )}
            {isLoading && (
                <div aria-busy="true">
                    <div className="mt-[11px] flex h-[var(--prot-metric-lineheight)] items-center">
                        <Skeleton className="h-[60%] w-[96px] rounded-[6px]"/>
                    </div>
                    <div className="mt-[-1.33px] flex h-[var(--prot-bodysmall-lineheight)] items-center">
                        <Skeleton className="h-[70%] w-[110px] rounded-[4px]"/>
                    </div>
                </div>
            )}
            {!isLoading && kpi.value !== null && (
                <>
                    <p className="mt-[11px] truncate text-[length:var(--prot-metric-fontsize)] leading-[var(--prot-metric-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                        {kpi.value}
                    </p>
                    <p className="mt-[-1.33px] flex min-w-0 gap-[4px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] whitespace-nowrap">
                        {kpi.delta !== null && (
                            <span className={`flex-none font-bold ${kpi.isDecrease
                                ? 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]'
                                : 'text-[color:var(--prot-color-status-success)] dark:text-[color:var(--prot-dark-feedback-success)]'}`}>
                                {kpi.delta}
                            </span>
                        )}
                        {kpi.delta === null ? (
                            <span className="min-w-0 truncate font-medium text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">지난달 기록 없음</span>
                        ) : (
                            <span className="min-w-0 truncate font-medium text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">지난달 대비</span>
                        )}
                    </p>
                </>
            )}
        </div>
    );
}
