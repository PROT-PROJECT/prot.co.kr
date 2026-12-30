'use client';

import {useId} from "react";
import {useWatch} from "react-hook-form";
import {authErrorClassName, authHintClassName, authInputClassName, authInvalidInputClassName, authLabelClassName} from "@/components/owner/authClassNames";
import Regex from "@/lib/util/regex";
import PasswordInput from "@/components/app/PasswordInput";

// 대표 웹 새 비밀번호와 비밀번호 확인 칸 (센터 가입 계정 만들기, 비밀번호 찾기). 값 이름은 password, passwordConfirm 이다
// 비밀번호 규칙은 백엔드 App\Utils\Regex PASSWORD_RULE 과 같은 Regex.PASSWORD 다 (8~16자, 영문 대문자, 소문자, 숫자, 특수문자 중 세 가지)
// 비밀번호 칸 아래에 규칙 안내를 늘 두고, 규칙에 맞지 않는 글자를 넣으면 같은 문구를 오류 색으로 바꾸고 입력칸 테두리도 오류 색으로 바꾼다
// 비밀번호 확인 칸은 다르게 넣었을 때 아래에 안내가 나오고 테두리가 오류 색이 된다. 안내가 나타날 때 아래 칸이 밀리지 않게 한 줄 자리를 늘 비워 둔다
//   오류 색은 편의시설 추가 모달의 같은 이름과 같다 (ownerClassNames 의 errorBorderClassName, errorTextClassName)
// 칸 사이 간격은 센터 가입 헬스장 정보(SignUpGymForm) 값이다 (칸 이름 위 11px, 안내 문구 아래 8.34px)
// register, control: react-hook-form 의 값, label: 칸 이름 ('비밀번호', '새 비밀번호'). 확인 칸 이름은 confirmLabel 이 없으면 뒤에 ' 확인' 을 붙인다
export default function AuthPasswordFields({register, control, label, confirmLabel = `${label} 확인`}) {
    const fieldId = useId();
    const [password, passwordConfirm] = useWatch({control, name: ['password', 'passwordConfirm']});
    const isPasswordInvalid = password !== '' && !Regex.PASSWORD.test(password);
    const isMismatched = passwordConfirm !== '' && passwordConfirm !== password;

    return (
        <>
            <label htmlFor={`${fieldId}-password`} className={`mt-[11px] ${authLabelClassName}`}>{label}</label>
            <PasswordInput
                id={`${fieldId}-password`}
                buttonLabel={`${label} 보기`}
                autoComplete="new-password"
                aria-invalid={isPasswordInvalid}
                aria-describedby={`${fieldId}-rule`}
                {...register('password')}
                wrapperClassName="mt-[4.33px]"
                className={isPasswordInvalid ? authInvalidInputClassName : authInputClassName}
            />
            <p id={`${fieldId}-rule`} className={`mt-[2px] ${isPasswordInvalid ? authErrorClassName : authHintClassName}`}>영문 대소문자, 숫자, 특수문자 중 3가지를 섞어 8~16자로 입력해 주세요.</p>

            <label htmlFor={`${fieldId}-confirm`} className={`mt-[8.34px] ${authLabelClassName}`}>{confirmLabel}</label>
            <PasswordInput
                id={`${fieldId}-confirm`}
                buttonLabel={`${confirmLabel} 보기`}
                autoComplete="new-password"
                aria-invalid={isMismatched}
                aria-describedby={`${fieldId}-mismatch`}
                {...register('passwordConfirm')}
                wrapperClassName="mt-[4.33px]"
                className={isMismatched ? authInvalidInputClassName : authInputClassName}
            />
            <p id={`${fieldId}-mismatch`} aria-live="polite" className={`mt-[2px] min-h-[var(--prot-bodysmall-lineheight)] ${authErrorClassName}`}>
                {isMismatched && '비밀번호가 일치하지 않아요.'}
            </p>
        </>
    );
}
