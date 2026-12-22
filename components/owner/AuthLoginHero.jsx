// 대표 웹 로그인 왼쪽 소개 글. Figma 로그인 · 헬스장 코드(1:14414, 다크 31:32217)
// 로그인(/owner/login)과 비밀번호 찾기(/owner/password-reset)가 같이 쓴다
export default function AuthLoginHero() {
    return (
        <>
            <h2 className="text-[length:var(--prot-displaylarge-fontsize)] leading-[var(--prot-displaylarge-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                회원과 트레이너를<br/>하나의 흐름으로
            </h2>
            <p className="mt-[20.67px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                PROT Admin은 헬스장 대표를 위한 운영 대시보드입니다.<br/>앱에서 일어나는 모든 활동을 한 화면에서 확인하세요.
            </p>
        </>
    );
}
