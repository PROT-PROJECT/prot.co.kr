'use client';

import {useId} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useForm, useWatch} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import BusinessNumberInput from "@/components/BusinessNumberInput";
import ContactInput from "@/components/ContactInput";
import AuthSendCodeButton from "@/components/owner/AuthSendCodeButton";
import {useSignUpDraft} from "@/components/owner/SignUpDraftProvider";
import {authHintClassName, authInputBoxClassName, authInputClassName, authInputTextClassName, authLabelClassName, authSubmitClassName} from "@/components/owner/authClassNames";
import {extractNumber, limitString} from "@/lib/util/utils";
import {bodySmallClassName} from "@/components/owner/ownerClassNames";
import useContactVerification, {verificationCodeLength} from "@/hooks/useContactVerification";
import useAddress from "@/hooks/useAddress";
import ownerAuthApi from "@/lib/api/owner/ownerAuthApi";
import ownerContactVerificationsApi from "@/lib/api/owner/ownerContactVerificationsApi";
import {BUSINESS_NUMBER_LENGTH, CENTER_ADDRESS_MAX_LENGTH, CENTER_NAME_MAX_LENGTH} from "@/lib/util/constants";

const contactMinLength = 10;

export default function SignUpGymForm() {
    const fieldId = useId();
    const router = useRouter();
    const {gymInfo, setGymInfo, verifiedContact, setVerifiedContact} = useSignUpDraft();
    const {register, handleSubmit, control, setValue} = useForm({defaultValues: gymInfo});
    const values = useWatch({control});
    const {open: openAddressSearch, isReady: isAddressSearchReady} = useAddress();
    const isFilled = values.gymName.trim() !== ''
        && values.businessNumber.length === BUSINESS_NUMBER_LENGTH
        && values.contact.length >= contactMinLength
        && values.address.trim() !== '';

    const searchAddress = async () => {
        const result = await openAddressSearch();
        if (result) setValue('address', result.address);
    };

    const nextMutation = useMutation({
        mutationFn: (gymValues) => ownerAuthApi.verifyBusinessNumber({business_number: gymValues.businessNumber}),
        onSuccess: (response, gymValues) => {
            setGymInfo(gymValues);
            setVerifiedContact(gymValues.contact);
            router.push('/owner/sign-up/account');
        },
    });

    const verification = useContactVerification({
        contact: values.contact,
        code: values.verifyCode,
        onResetCode: () => setValue('verifyCode', ''),
        submitMutation: nextMutation,
        verificationApi: ownerContactVerificationsApi,
        initialVerifiedContact: verifiedContact,
    });
    const isNextDisabled = !isFilled || !verification.isCodeStep || !verification.canSubmit || verification.isPending || nextMutation.isSuccess;

    return (
        <form onSubmit={handleSubmit(gymValues => verification.submit(gymValues))} className="mt-[22.13px]">
            <label htmlFor={`${fieldId}-name`} className={authLabelClassName}>헬스장 이름</label>
            <input id={`${fieldId}-name`} type="text" autoComplete="organization" maxLength={CENTER_NAME_MAX_LENGTH} {...register('gymName')} className={`mt-[4.33px] ${authInputClassName}`}/>

            <label htmlFor={`${fieldId}-business`} className={`mt-[11px] ${authLabelClassName}`}>사업자 등록번호</label>
            <BusinessNumberInput control={control} name="businessNumber" id={`${fieldId}-business`} labelClassName="mt-[4.33px] block" className={authInputClassName}/>
            <p className={`mt-[2px] ${authHintClassName}`}>사업자 진위 확인 후 가입이 완료됩니다.</p>

            <div className="mt-[8.34px] flex gap-[10px]">
                <div className="min-w-0 flex-1">
                    <label htmlFor={`${fieldId}-contact`} className={authLabelClassName}>대표자 휴대폰</label>
                    <div className={`mt-[4.33px] flex items-center ${authInputBoxClassName}`}>
                        <ContactInput control={control} name="contact" id={`${fieldId}-contact`} labelClassName="block h-full min-w-0 flex-1" className={`h-full w-full bg-transparent pr-[2px] pl-[15.67px] ${authInputTextClassName}`}/>
                        <AuthSendCodeButton verification={verification} contact={values.contact} disabledClassName="disabled:opacity-40" className={`h-full flex-none cursor-pointer pr-[9.42px] pl-[7.99px] font-semibold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}/>
                    </div>
                </div>
                <div className="w-[160px] flex-none">
                    <label htmlFor={`${fieldId}-code`} className={authLabelClassName}>인증번호</label>
                    <input
                        id={`${fieldId}-code`}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        placeholder="• • • • • •"
                        {...register('verifyCode', {onChange: event => setValue('verifyCode', limitString(extractNumber(event.target.value), verificationCodeLength))})}
                        readOnly={verification.isVerified}
                        className={`mt-[4.33px] px-[8px] text-center ${authInputBoxClassName} ${authInputTextClassName} placeholder:font-normal placeholder:text-[color:var(--prot-light-text-tertiary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}
                    />
                </div>
            </div>

            <label htmlFor={`${fieldId}-address`} className={`mt-[11px] ${authLabelClassName}`}>주소</label>
            <div className={`mt-[4.33px] flex items-center ${authInputBoxClassName}`}>
                <input id={`${fieldId}-address`} type="text" autoComplete="street-address" maxLength={CENTER_ADDRESS_MAX_LENGTH} {...register('address')} className={`h-full flex-1 bg-transparent pr-[2px] pl-[15.67px] ${authInputTextClassName}`}/>
                <button type="button" onClick={searchAddress} disabled={!isAddressSearchReady} className={`h-full flex-none cursor-pointer disabled:cursor-default pr-[9.42px] pl-[7.99px] font-semibold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                    검색
                </button>
            </div>

            <button type="submit" disabled={isNextDisabled} className={`mt-[24px] ${authSubmitClassName}`}>다음으로</button>

            <p className={`mt-[16px] text-center font-normal ${bodySmallClassName} text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                이미 계정이 있으신가요? <Link href="/owner/login" className="font-bold text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]">로그인</Link>
            </p>
        </form>
    );
}
