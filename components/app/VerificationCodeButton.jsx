import {boldPrimaryButtonClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelLargeClassName} from "@/components/app/commonClassNames";

// 로그인(1:4790), 회원가입(1:3717) 화면 아래 24px 에 떠 있는 제출 버튼 (트레이너앱 로그인과 가입도 같이 쓴다). 뒤에 띠가 없어서 버튼 밖은 눌러도 아래 화면에 닿게 한다
// 폼 안에 두는 제출 버튼이다. 단계에 맞는 요청(인증번호 받기, 인증 확인과 가입, 로그인)은 쓰는 폼의 onSubmit 이 보낸다
// 인증번호를 보낸 뒤의 문구는 Figma 에 없어 로그인은 [로그인], 회원가입은 [가입하기] 로 정했다
// children: 버튼 문구, disabled: 누를 수 없는지 (PROT / Button 의 Disabled 모습)
export default function VerificationCodeButton({children, disabled}) {
    return (
        <div className={`pointer-events-none px-[24px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName}`}>
            <button type="submit" disabled={disabled} className={`pointer-events-auto h-[52px] w-full ${disabled ? disabledPrimaryButtonClassName : boldPrimaryButtonClassName} ${labelLargeClassName}`}>
                {children}
            </button>
        </div>
    );
}
