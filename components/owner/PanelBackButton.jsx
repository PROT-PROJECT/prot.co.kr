import ThemeImg from "@/components/ThemeImg";

// 대표 웹 패널 왼쪽 위 뒤로 버튼. Figma PROT / Icon Button (Kind=Back) 32px, 테두리 1.032px
// 문의 패널(1:1895), 상담 신청 확인 패널(1:1443) 이 같이 쓴다. 앱 뒤로가기(BackButton)와 모양이 달라 따로 둔다
// 키보드로 초점이 오면 Figma Focus 상태(테두리 brand primary 40%)가 된다
// onClick: 누를 때 (패널 닫기 등), ariaLabel: 버튼 이름, className: 자리(여백)
export default function PanelBackButton({onClick, ariaLabel, className = ''}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={ariaLabel}
            className={`flex size-[32.144px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-icon-button-cornerradius-8-25801944732666,8.258px)] border-[1.032px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] outline-none focus-visible:border-[rgba(245,67,54,0.4)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}
        >
            <ThemeImg className="size-[17.146px]" src="/images/owner-common/icon_back.svg" darkSrc="/images/owner-common/icon_back_dark.svg" width={17} height={17} alt=""/>
        </button>
    );
}
