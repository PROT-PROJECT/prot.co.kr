// 휴대폰 번호 로그인, 가입 화면의 제목과 설명. 회원앱 로그인(1:4790), 회원가입(1:3717)과 같은 배치로 그린 트레이너앱 로그인, 가입이 같이 쓴다
// title, description: 문구 (줄바꿈은 <br/>), className: 제목 위 여백
export default function PhoneAuthTitle({title, description, className = ''}) {
    return (
        <>
            <h1 className={`font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${className}`}>
                {title}
            </h1>
            <p className="mt-[10px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                {description}
            </p>
        </>
    );
}
