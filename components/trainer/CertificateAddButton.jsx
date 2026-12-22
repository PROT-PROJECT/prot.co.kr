import ThemeImg from "@/components/ThemeImg";

// 자격증 추가 버튼. Figma 자격증 · 추가 버튼(1:8724), 다크(31:31259) 402x52 기준
// 띄우거나 가리키는 연결이 없고 쓰는 화면이 정해지지 않아 모양만 컴포넌트로 만들어 둔다 (사용자 지시 11-23). 폭은 쓰는 자리를 채운다
// 프로필 편집 자격증 시트의 [+ 추가하기](브랜드색 테두리)와는 다른 모양이다
// Figma 는 + 와 글자 묶음을 위 16.13px, 가운데보다 0.5px 왼쪽에 두었다
// onClick: 눌렀을 때, className: 바깥 여백
export default function CertificateAddButton({onClick, className = ''}) {
    return (
        <button type="button" onClick={onClick} className={`flex h-[52px] w-full cursor-pointer items-start justify-center gap-[6px] rounded-[16.568px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[16.13px] pr-[1px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-main)] ${className}`}>
            <ThemeImg className="mt-[3px] flex-none" src="/images/trainer-profile/icon_plus_muted.svg" darkSrc="/images/trainer-profile/icon_plus_muted_dark.svg" width={18} height={18} alt=""/>
            <span className="font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">자격증 추가하기</span>
        </button>
    );
}
