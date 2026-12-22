import AuthShell from "@/components/owner/AuthShell";
import AuthLoginHero from "@/components/owner/AuthLoginHero";
import PasswordResetForm from "@/components/owner/PasswordResetForm";

export const metadata = {
    title: '비밀번호 찾기',
};

// 대표 웹 비밀번호 찾기. 로그인 화면(/owner/login)의 비밀번호 찾기에서 들어온다
// 화면 틀과 왼쪽 소개 글, 입력 묶음 가로 자리(가운데 선에서 69px), 최대 폭은 로그인과 같다. 소개 글 세로 자리도 로그인과 같게 둔다
// 입력 묶음은 로그인보다 길어서 세로 가운데 정렬로 둔다 (위아래 24px 는 낮은 화면에서 화면 끝에 붙지 않게 둔 최소 여백)

// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
export default function Page() {
    return (
        <AuthShell
            hero={<AuthLoginHero/>}
            heroClassName="pt-[24.32px]"
            formAreaClassName="py-[24px] pl-[69px]"
            formClassName="max-w-[422px]"
        >
            <PasswordResetForm/>
        </AuthShell>
    );
}
