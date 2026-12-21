import SignUpDraftProvider from "@/components/owner/SignUpDraftProvider";

export const metadata = {
    title: '센터 가입',
};

export default function SignUpLayout({children}) {
    return <SignUpDraftProvider>{children}</SignUpDraftProvider>;
}
