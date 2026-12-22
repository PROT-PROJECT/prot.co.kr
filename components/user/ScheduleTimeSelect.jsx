import ThemeImg from "@/components/ThemeImg";
import ChoiceButton from "@/components/app/ChoiceButton";
import EmptyNotice from "@/components/app/EmptyNotice";

// 시간 선택 제목, 새로고침과 시간 버튼. 예약(일정)_회원(1:8162)과 상담신청_회원(1:6850)이 같은 Figma 부품을 쓴다
// 시간 값은 'HH:MM' 글자다. 예약 단위가 60분이 아닐 수 있어 정수 시가 아니라 API 가 내려 준 글자를 그대로 쓴다 (00 공통 규칙 시간 칸 값)
// 새로고침은 Figma 에 연결이 없고, 그 화면의 시간 API 를 다시 부른다 (상담 available-times, 예약 slots)
// 시간 버튼은 고른 날짜의 시간이라 날짜를 고르기 전에는 버튼 대신 안내 한 줄을 둔다

const sectionTitleClassName = 'font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// times: 고를 수 있는 시각 ['07:00', ...], selectedTime: 고른 시각 (고르기 전 null), onSelect: 시간을 눌렀을 때 그 시각을 넘긴다
// onRefresh: 새로고침을 눌렀을 때 (시간 API 를 다시 부른다), isRefreshing: 다시 부르는 중이면 새로고침을 막는다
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
                // 날짜를 고르기 전 시간 자리는 Figma 에 빈 화면 시안이 없어 안내 한 줄로 둔다 (예약(일정)_회원 1:8162, 상담신청_회원 1:6850. 사용자 지시 11-27, 정해야할것 확정된 것 연동-7)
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
