import BackButton from "@/components/app/BackButton";
import {fixedBottomClassName} from "@/components/app/commonClassNames";

// 회원앱 나의 성장(1030:3214), 칭호 보관함(1030:3289)이 같이 쓰는 화면 바탕, 머리줄, 아래 버튼
// 두 화면은 바탕이 따뜻한 흰색(#faf8f6, Figma 에 색 이름이 없는 값)이고 다크 시안은 다른 화면과 같은 바탕이다
// 머리줄 뒤로가기는 Figma 44px 누르는 칸 가운데(왼쪽 32px, 위 22px)에 22px 아이콘을 둔다

export const growthScreenClassName = 'min-h-dvh bg-[#faf8f6] dark:bg-[var(--prot-dark-background-main)]';

export const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

// 흰 카드 (Figma 다음 칭호까지, 나의 출석, 칭호 행)
export const growthCardClassName = 'border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 화면 아래 고정 버튼 줄. 낮은 화면에서 본문이 버튼 옆과 아래 틈으로 비치지 않게 화면 바탕색을 깐다. 아래 여백은 화면마다 Figma 값이 달라 쓰는 쪽이 더한다
export const growthBottomBarClassName = `${fixedBottomClassName} bg-[#faf8f6] px-[20px] pt-[12px] dark:bg-[var(--prot-dark-background-main)]`;

// 화면 아래 고정 주 버튼 (칭호 보관함 보기, 대표 칭호 변경). 다크 시안은 글자가 검정에 가깝다(#171717)
export const growthBottomButtonClassName = 'flex h-[52px] w-full cursor-pointer items-center justify-center bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-inverse)] disabled:cursor-default disabled:opacity-40 dark:text-[#171717]';

// title: 가운데 제목, titleClassName: 제목 글자 모양, action: 오른쪽 버튼 (없으면 빈 칸), fallbackHref: 돌아갈 기록이 없을 때 갈 곳
// paddingTopClassName: 머리줄 위 여백. Figma 제목과 뒤로가기 가운데가 화면마다 1~2px 달라 둘 다 1px 안쪽에 오게 화면마다 정한다
export function GrowthScreenHeader({title, titleClassName, action = null, fallbackHref, paddingTopClassName}) {
    return (
        <header className={`grid grid-cols-[22px_minmax(0,1fr)_22px] items-center gap-x-[12px] px-[21px] ${paddingTopClassName}`}>
            <BackButton fallbackHref={fallbackHref}/>
            <h1 className={`text-center whitespace-nowrap ${titleClassName}`}>{title}</h1>
            {action}
        </header>
    );
}
