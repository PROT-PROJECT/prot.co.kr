import SignUpDraftProvider from "@/components/owner/SignUpDraftProvider";

// 센터 가입 세 단계 화면의 탭 제목 (센터 가입 - PROT Admin)
export const metadata = {
    title: '센터 가입',
};

// 센터 가입 흐름(헬스장 정보, 계정 만들기, 코드 발급 완료)이 가입 중인 입력값을 같이 쓰게 감싼다
export default function SignUpLayout({children}) {
    return <SignUpDraftProvider>{children}</SignUpDraftProvider>;
}
