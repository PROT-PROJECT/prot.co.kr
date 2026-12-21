'use client';

import {useId} from "react";
import {useForm} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import ChoiceButton from "@/components/app/ChoiceButton";
import ContactField from "@/components/app/ContactField";
import InfoCard from "@/components/app/InfoCard";
import NameField from "@/components/app/NameField";
import SignUpAgreements from "@/components/app/SignUpAgreements";
import VerificationCodeButton from "@/components/app/VerificationCodeButton";
import VerificationCodeField from "@/components/app/VerificationCodeField";
import {fieldLabelClassName} from "@/components/app/inputClassNames";
import TrainerProfileSharingPolicy from "@/components/trainer/TrainerProfileSharingPolicy";
import TrainerSignUpPrivacyNotice from "@/components/trainer/TrainerSignUpPrivacyNotice";
import TrainerTermsPolicy from "@/components/trainer/TrainerTermsPolicy";
import useAuth from "@/hooks/useAuth";
import useContactVerification from "@/hooks/useContactVerification";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";
import trainerContactVerificationsApi from "@/lib/api/trainer/trainerContactVerificationsApi";
import {FormatGender, Gender} from "@/enums/types";
import {TRAINER_GYM_ADD_PATH, TRAINER_NAME_MAX_LENGTH} from "@/lib/util/constants";

const agreements = [
    {key: 'terms', tag: '[필수]', label: '서비스 이용약관 동의', isRequired: true, rowClassName: 'pt-[14px] pb-[6px]', Policy: TrainerTermsPolicy},
    {key: 'privacy', tag: '[필수]', label: '개인정보 처리 안내 확인', isRequired: true, rowClassName: 'py-[6px]', Policy: TrainerSignUpPrivacyNotice},
    {key: 'profile', tag: '[필수]', label: '프로필 공개 및 개인정보 제3자 제공 동의', isRequired: true, rowClassName: 'py-[6px]', Policy: TrainerProfileSharingPolicy},
];

export default function TrainerSignUpForm() {
    const genderLabelId = useId();
    const {register, control, getValues, setValue, setFocus, watch, resetField, handleSubmit} = useForm({
        defaultValues: {
            name: '',
            gender: null,
            contact: '',
            code: '',
            agrees: {terms: false, privacy: false, profile: false},
        },
    });
    const name = watch('name');
    const gender = watch('gender');
    const contact = watch('contact');
    const code = watch('code');
    const agrees = watch('agrees');
    const {login} = useAuth('trainer');

    const signUpMutation = useMutation({
        mutationFn: (form) => trainerAuthApi.signUp({name: form.name, gender: form.gender, contact: form.contact, agrees: form.agrees}),
        onSuccess: (response) => login(response.data.data.trainer, response.data.data.token, TRAINER_GYM_ADD_PATH, {replace: true}),
    });

    const isFilled = name.trim() !== '' && gender !== null && agreements.every(agreement => agrees[agreement.key]);

    const verification = useContactVerification({contact, code, onResetCode: () => resetField('code'), submitMutation: signUpMutation, verificationApi: trainerContactVerificationsApi, autoAdvance: isFilled, getSubmitVariables: () => structuredClone(getValues()), onHandedOverContact: (handedOverContact) => setValue('contact', handedOverContact)});

    const isDisabled = !isFilled || !verification.canSubmit || verification.isPending || signUpMutation.isSuccess;

    const clearField = (fieldName) => {
        setValue(fieldName, '');
        setFocus(fieldName);
    };

    return (
        <form onSubmit={handleSubmit(form => verification.submit(form))}>
            <NameField id="trainer-sign-up-name" label="성함" autoComplete="name" maxLength={TRAINER_NAME_MAX_LENGTH} registration={register('name')} onClear={() => clearField('name')} className="mt-[32px]"/>

            <div className="mt-[14px]">
                <p id={genderLabelId} className={fieldLabelClassName}>성별</p>
                <div role="radiogroup" aria-labelledby={genderLabelId} className="mt-[8.01px] grid grid-cols-2 gap-[8px]">
                    {Object.values(Gender).map(genderValue => (
                        <ChoiceButton key={genderValue} isSelected={genderValue === gender} onSelect={() => setValue('gender', genderValue)}>
                            {FormatGender[genderValue]}
                        </ChoiceButton>
                    ))}
                </div>
            </div>

            <ContactField id="trainer-sign-up-contact" control={control} name="contact" onClear={() => clearField('contact')} className="mt-[14px]"/>

            {verification.hasSentCode && (
                <VerificationCodeField id="trainer-sign-up-code" control={control} name="code" remainingSeconds={verification.remainingSeconds} isVerified={verification.isVerified} onResend={verification.sendCode} isResending={verification.isSending} className="mt-[14px]"/>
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
