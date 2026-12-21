'use client';

import {useForm} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import NameField from "@/components/app/NameField";
import ContactField from "@/components/app/ContactField";
import InfoCard from "@/components/app/InfoCard";
import MarketingPolicy from "@/components/app/MarketingPolicy";
import SignUpAgreements from "@/components/app/SignUpAgreements";
import VerificationCodeButton from "@/components/app/VerificationCodeButton";
import VerificationCodeField from "@/components/app/VerificationCodeField";
import UserSignUpPrivacyNotice from "@/components/user/UserSignUpPrivacyNotice";
import UserTermsPolicy from "@/components/user/UserTermsPolicy";
import useAuth from "@/hooks/useAuth";
import useContactVerification from "@/hooks/useContactVerification";
import authApi from "@/lib/api/authApi";

const agreements = [
    {key: 'age', tag: '[필수]', label: '만 14세 이상이에요', isRequired: true, rowClassName: 'pt-[14px] pb-[6px]'},
    {key: 'terms', tag: '[필수]', label: '서비스 이용약관 동의', isRequired: true, rowClassName: 'py-[6px]', Policy: UserTermsPolicy},
    {key: 'privacy', tag: '[필수]', label: '개인정보 처리 안내 확인', isRequired: true, rowClassName: 'py-[6px]', Policy: UserSignUpPrivacyNotice},
    {key: 'marketing', tag: '[선택]', label: '마케팅 정보 수신 동의', isRequired: false, rowClassName: 'py-[6px]', Policy: MarketingPolicy},
];

const requiredAgreements = agreements.filter(agreement => agreement.isRequired);

const nicknamePath = '/sign-up/nickname';

const nameMaxLength = 50;

export default function SignUpForm() {
    const {register, control, getValues, setValue, setFocus, watch, resetField, handleSubmit} = useForm({
        defaultValues: {
            name: '',
            contact: '',
            code: '',
            agrees: {age: false, terms: false, privacy: false, marketing: false},
        },
    });
    const name = watch('name');
    const contact = watch('contact');
    const code = watch('code');
    const agrees = watch('agrees');
    const {login} = useAuth();

    const signUpMutation = useMutation({
        mutationFn: (form) => authApi.signUp({name: form.name, contact: form.contact, agrees: form.agrees}),
        onSuccess: (response) => login(response.data.data.user, response.data.data.token, nicknamePath, {replace: true}),
    });

    const isFilled = name.trim() !== '' && requiredAgreements.every(agreement => agrees[agreement.key]);

    const verification = useContactVerification({contact, code, onResetCode: () => resetField('code'), submitMutation: signUpMutation, autoAdvance: isFilled, getSubmitVariables: () => structuredClone(getValues()), onHandedOverContact: (handedOverContact) => setValue('contact', handedOverContact)});

    const isDisabled = !isFilled || !verification.canSubmit || verification.isPending || signUpMutation.isSuccess;

    const clearField = (fieldName) => {
        setValue(fieldName, '');
        setFocus(fieldName);
    };

    return (
        <form onSubmit={handleSubmit(form => verification.submit(form))}>
            <NameField id="sign-up-name" label="성함" autoComplete="name" maxLength={nameMaxLength} registration={register('name')} onClear={() => clearField('name')} className="mt-[32px]"/>

            <ContactField id="sign-up-contact" control={control} name="contact" onClear={() => clearField('contact')} className="mt-[14px]"/>

            {verification.hasSentCode && (
                <VerificationCodeField id="sign-up-code" control={control} name="code" remainingSeconds={verification.remainingSeconds} isVerified={verification.isVerified} onResend={verification.sendCode} isResending={verification.isSending} className="mt-[14px]"/>
            )}

            <SignUpAgreements agreements={agreements} register={register} setValue={setValue} agrees={agrees}/>

            <InfoCard>
                받지 못한 경우 통신사 차단 설정을 확인해주세요.<br/>
                인증은 3분간 유효해요.
            </InfoCard>

            <VerificationCodeButton disabled={isDisabled}>
                {verification.isCodeStep ? '가입하기' : '인증번호 받기'}
            </VerificationCodeButton>
        </form>
    );
}
