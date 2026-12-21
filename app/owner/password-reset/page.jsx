import AuthShell from "@/components/owner/AuthShell";
import AuthLoginHero from "@/components/owner/AuthLoginHero";
import PasswordResetForm from "@/components/owner/PasswordResetForm";

export const metadata = {
    title: '비밀번호 찾기',
};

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
