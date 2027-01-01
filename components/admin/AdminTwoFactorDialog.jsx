'use client';

import {useEffect, useId, useRef, useState} from "react";
import {useMutation, useQuery} from "@tanstack/react-query";
import QRCode from "qrcode";
import {adminAuthInputClassName, adminAuthLabelClassName, adminAuthPrimaryButtonClassName} from "@/components/admin/AdminLoginScreen";
import {getErrorText} from "@/components/admin/AdminPasswordResetDialog";
import AdminNavIcon from "@/components/admin/AdminNavIcon";
import {primaryTextClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";
import adminAuthApi from "@/lib/api/admin/adminAuthApi";
import {extractNumber, limitString} from "@/lib/util/utils";
import PasswordInput from "@/components/app/PasswordInput";

const smallTextClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// 내 계정의 2단계 인증 등록 창 (시안 없음. 비밀번호 재설정 창의 모양을 따른다)
export default function AdminTwoFactorDialog({onClose}) {
    const fieldId = useId();
    const dialogRef = useRef(null);
    const [password, setPassword] = useState('');
    const [code, setCode] = useState('');

    useEffect(() => {
        if (!dialogRef.current.open) dialogRef.current.showModal();
    }, []);

    const statusQuery = useQuery({
        queryKey: ['admin', 'two-factor'],
        queryFn: () => adminAuthApi.twoFactor({skipAlert: true}).then(response => response.data.data),
        gcTime: 0,
    });
    const startMutation = useMutation({
        mutationFn: async () => {
            const {secret, uri} = (await adminAuthApi.startTwoFactor({password}, {skipAlert: true})).data.data;
            // QR 은 이 브라우저 안에서 그린다 (비밀키를 밖으로 보내지 않는다)
            return {secret, image: await QRCode.toDataURL(uri, {width: 200, margin: 1})};
        },
    });
    const confirmMutation = useMutation({
        mutationFn: () => adminAuthApi.confirmTwoFactor({code}, {skipAlert: true}),
    });

    const isDone = statusQuery.data?.enabled || confirmMutation.isSuccess;
    const setup = startMutation.data;
    const errorText = getErrorText(confirmMutation.error ?? startMutation.error ?? statusQuery.error);

    return (
        <dialog ref={dialogRef} aria-labelledby={`${fieldId}-title`} onClose={onClose} className={`m-auto w-[440px] max-w-[calc(100%-32px)] rounded-[20px] p-[24px] backdrop:bg-black/40 ${surfaceClassName} ${primaryTextClassName}`}>
            <div className="flex items-start justify-between gap-[12px]">
                <h2 id={`${fieldId}-title`} className="text-[20px] leading-[28px] font-bold">2단계 인증</h2>
                <button type="button" aria-label="닫기" onClick={onClose} className={`flex size-[26px] flex-none cursor-pointer items-center justify-center ${secondaryTextClassName}`}><AdminNavIcon name="close" className="size-[26px]"/></button>
            </div>
            <p className={`mt-[15px] ${smallTextClassName} ${secondaryTextClassName}`}>
                {isDone ? '사용 중이에요. 다음 로그인부터 인증 앱의 코드를 함께 입력해요. 휴대폰을 바꾸거나 잃어버렸으면 개발 담당자에게 해제를 요청해 주세요.'
                    : setup ? '인증 앱(Google Authenticator 등)으로 QR 을 찍고, 앱에 뜬 6자리 코드를 입력해 주세요.'
                        : '로그인할 때 비밀번호와 함께 휴대폰 인증 앱의 코드를 입력해요. 시작하려면 비밀번호를 다시 입력해 주세요.'}
            </p>

            {statusQuery.data && !isDone && (
                <form onSubmit={event => {
                    event.preventDefault();
                    if (!setup) startMutation.mutate();
                    else confirmMutation.mutate();
                }}>
                    {setup ? (
                        <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={setup.image} width={200} height={200} alt="인증 앱 등록 QR" className="mx-auto mt-[16px]"/>
                            <p className={`mt-[12px] text-center break-all select-all ${smallTextClassName} ${secondaryTextClassName}`}>{setup.secret}</p>
                            <label htmlFor={`${fieldId}-code`} className={`mt-[20px] ${adminAuthLabelClassName}`}>6자리 코드</label>
                            <input key="code" id={`${fieldId}-code`} inputMode="numeric" autoComplete="one-time-code" autoFocus value={code} onChange={event => setCode(limitString(extractNumber(event.target.value), 6))} className={`mt-[8px] ${adminAuthInputClassName}`}/>
                        </>
                    ) : (
                        <>
                            <label htmlFor={`${fieldId}-password`} className={`mt-[24px] ${adminAuthLabelClassName}`}>비밀번호</label>
                            <PasswordInput id={`${fieldId}-password`} autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} wrapperClassName="mt-[8px]" className={adminAuthInputClassName}/>
                        </>
                    )}
                    <button type="submit" disabled={setup ? code.length !== 6 || confirmMutation.isPending : password === '' || startMutation.isPending} className={`mt-[24px] h-[46px] w-full ${adminAuthPrimaryButtonClassName}`}>{setup ? '켜기' : '시작'}</button>
                </form>
            )}
            {errorText && <p role="alert" className={`mt-[16px] font-semibold text-[#c52f25] dark:text-[#ff8075] ${smallTextClassName}`}>{errorText}</p>}
        </dialog>
    );
}
