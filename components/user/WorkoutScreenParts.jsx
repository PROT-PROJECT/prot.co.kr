import BackButton from "@/components/app/BackButton";

// 회원앱 나의 운동(860:17069), 운동 기록(860:17030) 화면이 같이 쓰는 머리줄과 글자 모양. 홈 운동 카드, 운동 타이머 카드도 흰 글자를 같이 쓴다
// 좌표는 상태바(44px) 아래 본문(y 47) 기준이다. Figma 제목(18px, 줄 26px)은 위 11px, 뒤로가기(22px)는 위 13px 에 있어 가운데가 맞는다

// 본문. 아래 버튼 줄(위 12px + 버튼 52px + 아래 28px) 뒤로 본문이 가리지 않게 비운다
export const workoutMainClassName = 'px-[20px] pb-[calc(92px+env(safe-area-inset-bottom))]';

// 브랜드색 카드 위 흰 글자 (홈 운동 카드, 운동 타이머 카드, 나의 운동 경과 시간)
export const inverseTextClassName = 'text-[color:var(--prot-color-text-inverse)]';

export const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export const titleSmallClassName = 'text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)]';

export const labelClassName = 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

// 흰 카드 (Figma 측정 시간, 루틴 열기, 운동 부위 행). 테두리 #e8e8e8 은 Figma 에 색 이름이 없는 값이다
export const outlinedCardClassName = 'border border-[#e8e8e8] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 아래 버튼 줄의 주 버튼 (PROT / Button, Kind=Primary, Size=Medium, 높이 52px)
export const workoutPrimaryButtonClassName = `flex h-[52px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] disabled:cursor-default dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] ${labelClassName}`;

// title: 가운데 제목, fallbackHref: 돌아갈 기록이 없을 때 갈 곳
export function WorkoutScreenHeader({title, fallbackHref}) {
    return (
        <header className="grid grid-cols-[22px_minmax(0,1fr)_22px] items-center gap-x-[12px] px-[20px] pt-[11px]">
            <BackButton fallbackHref={fallbackHref}/>
            <h1 className={`text-center font-bold whitespace-nowrap ${titleSmallClassName} ${primaryTextClassName}`}>{title}</h1>
        </header>
    );
}
