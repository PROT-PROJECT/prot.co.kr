'use client';

import Regex from "@/lib/util/regex";
import {formatRemainingTime} from "@/lib/util/utils";

// 대표 웹 대표자 휴대폰 인증번호 받기 버튼 (센터 가입 1단계, 비밀번호 찾기). 보내는 요청과 단계는 useContactVerification 이 맡는다
// 보내기 전에는 [인증번호 받기], 보낸 뒤 남은 시간 동안은 남은 시간 '2:59' 를 누를 수 없게 보이고, 시간이 지나거나 확인을 마치면 [재발송] 이다
//   회원앱 인증번호 칸(VerificationCodeField)의 알약과 같은 순서다. 휴대폰 번호 모양이 아니면 누를 수 없다
//   인증번호 확인과 그 뒤 요청(사업자 확인, 비밀번호 변경)이 도는 동안에도 누를 수 없다. 그 사이 다시 보내면 서버가 확인한 인증을 지워서 다음 단계가 거절된다
// verification: useContactVerification 반환값, contact: 휴대폰 칸 값 (숫자만), className: 모양
// disabledClassName: 번호를 다 넣지 않았거나 보내는 중이라 누를 수 없을 때의 모양. 남은 시간을 보이는 동안에는 글자가 흐려지지 않게 주지 않는다
export default function AuthSendCodeButton({verification, contact, className = '', disabledClassName = ''}) {
    const isCounting = verification.hasSentCode && !verification.isVerified && verification.remainingSeconds > 0;
    const hasStarted = verification.hasSentCode || verification.isVerified;
    const label = isCounting ? formatRemainingTime(verification.remainingSeconds) : (hasStarted ? '재발송' : '인증번호 받기');

    return (
        <button
            type="button"
            onClick={verification.sendCode}
            disabled={isCounting || verification.isPending || !Regex.MOBILE.test(contact)}
            className={`tabular-nums disabled:cursor-default ${className} ${isCounting ? '' : disabledClassName}`}
        >
            {label}
        </button>
    );
}
