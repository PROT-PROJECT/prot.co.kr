import AuthShell from "@/components/owner/AuthShell";
import AuthLoginForm from "@/components/owner/AuthLoginForm";
import AuthLoginHero from "@/components/owner/AuthLoginHero";

export const metadata = {
    title: '로그인',
};

// 대표 웹 로그인. Figma 로그인 · 헬스장 코드(1:14414, 다크 31:32217)
// Figma 프레임 폭이 1442 다 (다른 화면 1440). 입력 묶음은 화면 가운데 선에서 69px 떨어진 자리라 1442 에서 Figma x 790 에 온다
// 세로: 소개 글은 가운데보다 12.16px 아래, 입력 묶음은 가운데보다 39.71px 위에 있다 (높이 960 기준)
// 페이지 아래 메모(로그인01_계정 만들기 ONB-002-5 비고 A5, 로그인02 ONB-001-7 비고 A1)는 요구사항 문서 참조다

export default function Page() {
    return (
        <AuthShell
            hero={<AuthLoginHero/>}
            heroClassName="pt-[24.32px]"
            formAreaClassName="pt-[24px] pb-[103.42px] pl-[69px]"
            formClassName="max-w-[422px]"
        >
            <AuthLoginForm/>
        </AuthShell>
    );
}
