// 가입 단계 화면(센터 선택, 닉네임작성, 트레이너 등록)의 큰 제목과 설명 문구. 머리줄(SignUpStepHeader) 아래에 온다
// children: 큰 제목 (줄바꿈은 <br/>), description: 설명 문구
export default function SignUpStepTitle({children, description}) {
    return (
        <>
            <h2 className="mt-[18px] font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                {children}
            </h2>
            <p className="mt-[16px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                {description}
            </p>
        </>
    );
}
