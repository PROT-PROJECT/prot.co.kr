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
import {linkPendingTrainerSocial} from "@/lib/util/trainerSocialLink";

// 트레이너 가입 이름, 성별, 휴대폰, 약관 입력. Figma 에 트레이너 가입 화면이 없어 회원가입(SignUpForm, 1:3717)과 같은 부품으로 그린다 (정해야할것 00-2)
// 서버가 받는 값(POST /api/trainer/sign-up): 성함(name), 성별(gender), 인증을 마친 휴대폰(contact), 서비스 이용약관, 개인정보 처리방침, 프로필 공개 및 개인정보 제공 동의(agrees.terms, agrees.privacy, agrees.profile)
// 프로필 공개 및 개인정보 제공 동의는 회원과 소속 헬스장에 트레이너 정보를 제공하는 동의라, 다른 동의와 나누어 받는다
// 성별은 회원가입에 없는 칸이라 고르는 버튼(ChoiceButton, 시간 버튼과 같은 PROT / Controls)으로 두고 라벨은 enum 라벨(남, 여)을 쓴다
// 만 14세, 마케팅 정보 수신 동의는 트레이너 가입 API 가 받지 않아 넣지 않는다
// 아래 버튼: 인증번호 받기(POST /api/trainer/contact-verifications) → 인증번호 칸이 나오고 가입하기(/verify 뒤 가입)
// 성함, 성별, 필수 약관을 다 채우기 전에는 아래 버튼을 누를 수 없다
// 성함, 성별, 필수 약관을 채운 상태에서 휴대폰 번호를 11자리까지 넣으면 인증번호를 바로 보내고, 인증번호 6자리를 넣으면 바로 가입한다 (autoAdvance, 사용자 지시 12-07)
//   휴대폰 번호나 인증번호를 다 넣는 순간 성함, 성별, 필수 약관이 채워져 있어야 넘어간다. 성함, 성별, 필수 약관을 나중에 채웠으면 아래 버튼으로 넘어간다
// 가입하면 계정이 생기고 로그인한다. 소속 센터가 없어 헬스장 추가(TRAINER_GYM_ADD_PATH, 센터를 고른 뒤 초대 코드 입력)로 간다 (회원가입 뒤 센터 선택과 같은 순서)
// 성별은 선택이다. 고르면 수집·이용과 공개 동의(선택)가 나오고, 둘 다 동의해야 서버가 성별을 저장한다
// 로그인에서 가입 정보 없음으로 넘어오면 인증을 마친 번호(sessionStorage, handOverVerifiedContact)로 시작해 인증번호를 다시 받지 않는다
const agreements = [
    {key: 'terms', tag: '[필수]', label: '서비스 이용약관 동의', isRequired: true, rowClassName: 'pt-[14px] pb-[6px]', Policy: TrainerTermsPolicy},
    {key: 'privacy', tag: '[필수]', label: '개인정보 처리 안내 확인', isRequired: true, rowClassName: 'py-[6px]', Policy: TrainerSignUpPrivacyNotice},
    {key: 'profile', tag: '[필수]', label: '프로필 공개 및 개인정보 제3자 제공 동의', isRequired: true, rowClassName: 'py-[6px]', Policy: TrainerProfileSharingPolicy},
];

const genderAgreements = [
    {key: 'gender_collect', tag: '[선택]', label: '프로티가 프로필 표시와 검색 필터 적용을 위해 성별을 수집·이용하는 데 동의합니다.', isRequired: false, rowClassName: 'py-[6px]', Policy: TrainerProfileSharingPolicy},
    {key: 'gender_public', tag: '[선택]', label: '성별을 회원용 프로필에 공개하고 성별 검색 필터에 이용하는 데 동의합니다.', isRequired: false, rowClassName: 'py-[6px]', Policy: TrainerProfileSharingPolicy},
];

export default function TrainerSignUpForm() {
    const genderLabelId = useId();
    const {register, control, getValues, setValue, setFocus, watch, resetField, handleSubmit} = useForm({
        defaultValues: {
            name: '',
            gender: null,
            contact: '',
            code: '',
            agrees: {terms: false, privacy: false, profile: false, gender_collect: false, gender_public: false},
        },
    });
    const name = watch('name');
    const gender = watch('gender');
    const contact = watch('contact');
    const code = watch('code');
    const agrees = watch('agrees');
    const {login} = useAuth('trainer');

    // 이미 가입된 번호, 탈퇴 뒤 7일, 인증 만료 같은 거절은 서버 문구가 알림으로 뜨고 단계는 그대로다 (useContactVerification)
    // 가입하면 useAuth.login 이 조금 기다린 뒤 이동해서, 성공한 뒤에도(isSuccess) 이동할 때까지 버튼을 막는다
    const signUpMutation = useMutation({
        mutationFn: (form) => trainerAuthApi.signUp({name: form.name, gender: form.gender, contact: form.contact, agrees: form.agrees}),
        onSuccess: async (response) => {
            const {trainer, token} = response.data.data;
            await linkPendingTrainerSocial(token);
            return login(trainer, token, TRAINER_GYM_ADD_PATH, {replace: true});
        },
    });

    const isFilled = name.trim() !== '' && agreements.every(agreement => agrees[agreement.key]);

    const verification = useContactVerification({contact, code, onResetCode: () => resetField('code'), submitMutation: signUpMutation, verificationApi: trainerContactVerificationsApi, autoAdvance: isFilled, getSubmitVariables: () => structuredClone(getValues()), onHandedOverContact: (handedOverContact) => setValue('contact', handedOverContact)});

    const isDisabled = !isFilled || !verification.canSubmit || verification.isPending || signUpMutation.isSuccess;

    const clearField = (fieldName) => {
        setValue(fieldName, '');
        setFocus(fieldName);
    };

    return (
        <form onSubmit={handleSubmit(form => verification.submit(form))}>
            <NameField id="trainer-sign-up-name" label="성함" autoComplete="name" maxLength={TRAINER_NAME_MAX_LENGTH} registration={register('name')} onClear={() => clearField('name')} className="mt-[32px]"/>

            {/* 성별 칸은 Figma 에 없어 넣었다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 00-2 일부) */}
            <div className="mt-[14px]">
                <p id={genderLabelId} className={fieldLabelClassName}>성별 (선택)</p>
                <div role="radiogroup" aria-labelledby={genderLabelId} className="mt-[8.01px] grid grid-cols-2 gap-[8px]">
                    {Object.values(Gender).map(genderValue => (
                        <ChoiceButton key={genderValue} isSelected={genderValue === gender} onSelect={() => setValue('gender', genderValue === gender ? null : genderValue)}>
                            {FormatGender[genderValue]}
                        </ChoiceButton>
                    ))}
                </div>
            </div>

            <ContactField id="trainer-sign-up-contact" control={control} name="contact" onClear={() => clearField('contact')} className="mt-[14px]"/>

            {verification.hasSentCode && (
                <VerificationCodeField id="trainer-sign-up-code" control={control} name="code" remainingSeconds={verification.remainingSeconds} isVerified={verification.isVerified} onResend={verification.sendCode} isResending={verification.isSending} className="mt-[14px]"/>
            )}

            {gender !== null && <p className="px-[20px] text-[12px] text-[color:var(--prot-color-text-secondary)]">성별은 아래 선택 항목 두 개에 모두 동의해야 저장돼요.</p>}
            <SignUpAgreements agreements={gender === null ? agreements : [...agreements, ...genderAgreements]} register={register} setValue={setValue} agrees={agrees}/>

            <InfoCard>
                받지 못한 경우 통신사 차단 설정을 확인해주세요.<br/>
                인증은 3분간 유효해요.
            </InfoCard>

            {/* 트레이너 가입 화면은 Figma 에 없어 회원가입과 같은 모양과 버튼 문구([인증번호 받기], [가입하기])로 둔다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 00-2 일부) */}
            <VerificationCodeButton disabled={isDisabled}>
                {verification.isCodeStep ? '가입하기' : '인증번호 받기'}
            </VerificationCodeButton>
        </form>
    );
}
