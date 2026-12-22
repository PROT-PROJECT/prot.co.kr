import ThemeImg from "@/components/ThemeImg";

// 메뉴 행 안의 글자와 오른쪽 화살표 (PROT / Controls Kind=Menu row). 행 자체는 commonClassNames 의 menuRowClassName 을 쓴다
// 회원앱 마이(1:5194), 트레이너앱 마이(1:8441)가 같이 쓴다
const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// label: 메뉴 이름, detail: 화살표 왼쪽 보조 문구 (트레이너 마이 회원 만족도의 신규 2)
export default function MenuRowContent({label, detail}) {
    return (
        <>
            <span className={`font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${primaryTextClassName}`}>{label}</span>
            <span className="flex flex-none items-center gap-[2.8px]">
                {detail && <span className={`font-normal whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>{detail}</span>}
                <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
            </span>
        </>
    );
}
