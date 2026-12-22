import ThemeImg from "@/components/ThemeImg";

// 대표 웹 로그인, 센터 가입의 네모 체크 표시 (로그인 상태 유지, 계정 만들기 약관 동의). Figma 로그인 · 헬스장 코드(1:14414) 로그인 상태 유지
// 바로 앞에 sr-only 체크박스(peer 클래스)를 두고 그 켜짐을 checked 로 받아 그린다. 글자(Body small) 첫 줄 가운데에 오게 1.66px 내린다
// 꺼진 모습이 Figma 에 없어 대표 웹 공지 작성(1:14114) 노출 대상 체크박스의 꺼진 테두리 색을 쓴다
// 키보드로 체크박스에 초점이 오면 브랜드 색 테두리를 둘러 보이게 한다 (Figma 에 초점 모습이 없어 제출 버튼 Focus 색을 쓴다)
export default function AuthCheckBox({checked}) {
    return (
        <span className={`relative mt-[1.66px] h-[18px] w-[20px] flex-none rounded-[5px] border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[rgba(245,67,54,0.4)] ${checked
            ? 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]'
            : 'border-[#8a8a8a] dark:border-[#777]'}`}>
            {checked && <ThemeImg className="absolute top-[0.34px] left-[0.33px] size-[16px]" src="/images/owner-auth/icon_check.svg" darkSrc="/images/owner-auth/icon_check_dark.svg" width={16} height={16} alt=""/>}
        </span>
    );
}
