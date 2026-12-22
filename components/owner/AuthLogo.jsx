import Img from "@/components/Img";

// 대표 웹 로그인 전 화면의 로고와 PROT Admin 글자. 로그인, 센터 가입 화면 틀(AuthShell)과 약관 화면(OwnerPolicyDocument)이 같이 쓴다
// className: 놓일 자리 여백
export default function AuthLogo({className = ''}) {
    return (
        <div className={`flex flex-none items-start ${className}`}>
            {/* PROT / Icon Button / Patterns (Kind=Icon Button 64). 다크 시안도 같은 그림이다 */}
            <Img className="h-[36.923px] w-[36px] flex-none" src="/images/owner-nav/logo.svg" width={36} height={37} alt="PROT"/>
            <p className="mt-[5.57px] ml-[8px] flex gap-[4px] text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] whitespace-nowrap">
                <span className="font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PROT</span>
                <span className="font-semibold text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">Admin</span>
            </p>
        </div>
    );
}
