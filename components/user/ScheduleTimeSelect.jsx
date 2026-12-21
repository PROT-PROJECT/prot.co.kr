import ThemeImg from "@/components/ThemeImg";
import ChoiceButton from "@/components/app/ChoiceButton";
import EmptyNotice from "@/components/app/EmptyNotice";

const sectionTitleClassName = 'font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function ScheduleTimeSelect({times, selectedTime, onSelect, onRefresh, isRefreshing = false}) {
    return (
        <section>
            <div className="flex items-center justify-between gap-[12px]">
                <h2 className={`whitespace-nowrap ${sectionTitleClassName}`}>시간 선택</h2>
                <button type="button" onClick={onRefresh} disabled={isRefreshing} className="relative flex flex-none cursor-pointer items-center gap-[4px] disabled:cursor-default before:absolute before:-inset-x-[4px] before:-top-[12px] before:-bottom-[7px]">
                    <ThemeImg className="flex-none" src="/images/app-common/icon_refresh.svg" darkSrc="/images/app-common/icon_refresh_dark.svg" width={12} height={12} alt=""/>
                    <span className="font-medium whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">새로고침</span>
                </button>
            </div>
            {times.length === 0 ? (
                <EmptyNotice className="mt-[12px]">날짜를 먼저 선택해 주세요</EmptyNotice>
            ) : (
                <div role="radiogroup" aria-label="시간" className="mt-[12px] grid grid-cols-3 gap-[8px]">
                    {times.map(time => (
                        <ChoiceButton key={time} isSelected={time === selectedTime} onSelect={() => onSelect(time)}>
                            {time}
                        </ChoiceButton>
                    ))}
                </div>
            )}
        </section>
    );
}
