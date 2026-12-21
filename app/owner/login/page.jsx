import AuthShell from "@/components/owner/AuthShell";
import AuthLoginForm from "@/components/owner/AuthLoginForm";
import AuthLoginHero from "@/components/owner/AuthLoginHero";

export const metadata = {
    title: '로그인',
};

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
