'use client';

import Regex from "@/lib/util/regex";
import {formatRemainingTime} from "@/lib/util/utils";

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
