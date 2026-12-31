import AuthShell from "@/components/owner/AuthShell";
import AuthLoginHero from "@/components/owner/AuthLoginHero";
import AuthLoginForm from "@/components/owner/AuthLoginForm";
import FindCodeModal from "@/components/owner/FindCodeModal";

export const metadata = {
    title: '헬스장 코드 찾기',
};

// 대표 웹 헬스장 코드 찾기. 로그인 화면(/owner/login)의 코드 찾기에서 들어온다
// Figma 17 은 창으로 그렸다. 로그인 화면을 그대로 두고 그 위에 창(FindCodeModal)을 띄운다
export default function Page() {
    return (
        <AuthShell
            hero={<AuthLoginHero/>}
            heroClassName="pt-[24.32px]"
            formAreaClassName="pt-[24px] pb-[103.42px] pl-[69px]"
            formClassName="max-w-[422px]"
        >
            <AuthLoginForm/>
            <FindCodeModal/>
        </AuthShell>
    );
}
