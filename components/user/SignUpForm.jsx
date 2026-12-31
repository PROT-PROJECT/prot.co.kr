'use client';

import useLeaveConfirm from "@/hooks/useLeaveConfirm";
import {showConfirm} from "@/lib/util/dialog";
import {useState, useRef} from "react";
import {useRouter} from "next/navigation";
import {useForm} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import NameField from "@/components/app/NameField";
import ContactField from "@/components/app/ContactField";
import InfoCard from "@/components/app/InfoCard";
import LocationTermsPolicy from "@/components/app/LocationTermsPolicy";
import MarketingPolicy from "@/components/app/MarketingPolicy";
import SignUpAgreements from "@/components/app/SignUpAgreements";
import VerificationCodeButton from "@/components/app/VerificationCodeButton";
import VerificationCodeField from "@/components/app/VerificationCodeField";
import UserSignUpPrivacyNotice from "@/components/user/UserSignUpPrivacyNotice";
import UserTermsPolicy from "@/components/user/UserTermsPolicy";
import useAuth from "@/hooks/useAuth";
import useContactVerification from "@/hooks/useContactVerification";
import authApi from "@/lib/api/authApi";
import Regex from "@/lib/util/regex";

// 회원가입 이름, 휴대폰, 약관 입력. Figma 회원가입 이름, 휴대폰, 약관 프레임(1:3717), 다크(31:21652) 기준
// 입력칸과 동의는 비어 있는 상태로 시작한다. Figma 에 그려진 이름, 번호, 체크는 입력 예시라 초기값으로 넣지 않는다
// 아래 버튼: 인증번호 받기(POST /api/contact-verifications) → 인증번호 칸이 나오고 가입하기(/verify 뒤 POST /api/sign-up)
// 성함과 필수 약관을 다 채우기 전에는 아래 버튼을 누를 수 없다 (퍼블리싱 결정 제출 버튼)
// 성함과 필수 약관을 채운 상태에서 휴대폰 번호를 11자리까지 넣으면 인증번호를 바로 보내고, 인증번호 6자리를 넣으면 바로 가입한다 (autoAdvance, 사용자 지시 12-07)
//   휴대폰 번호나 인증번호를 다 넣는 순간 성함과 필수 약관이 채워져 있어야 넘어간다. 성함과 필수 약관을 나중에 채웠으면 아래 버튼으로 넘어간다
// 가입하면 계정이 생기고 로그인한다. 다음은 닉네임작성(/sign-up/nickname) 이다 (닉네임작성으로 들어오는 Figma 연결이 없어 가입 바로 뒤에 둔다. 01 프론트 연동 때 바꿀 것)
// 로그인에서 가입 정보 없음으로 넘어오면 인증을 마친 번호(sessionStorage, handOverVerifiedContact)로 시작해 인증번호를 다시 받지 않는다
// 약관 보기는 Figma 에 연결이 없어 같은 이름의 약관 글을 가입 화면 위에 겹쳐 띄운다 (Policy, SignUpAgreements). 만 14세 확인은 보여줄 글이 없어 보기를 두지 않는다
export const agreements = [
    {key: 'age', tag: '[필수]', label: '만 14세 이상이에요', isRequired: true, rowClassName: 'pt-[14px] pb-[6px]'},
    {key: 'terms', tag: '[필수]', label: '서비스 이용약관 동의', isRequired: true, rowClassName: 'py-[6px]', Policy: UserTermsPolicy},
    {key: 'privacy', tag: '[필수]', label: '개인정보 처리 안내 확인', isRequired: true, rowClassName: 'py-[6px]', Policy: UserSignUpPrivacyNotice},
    {key: 'marketing', tag: '[선택]', label: '마케팅 정보 수신 동의', isRequired: false, rowClassName: 'py-[6px]', Policy: MarketingPolicy},
    {key: 'location', tag: '[선택]', label: '위치기반서비스 이용약관 동의', isRequired: false, rowClassName: 'py-[6px]', Policy: LocationTermsPolicy, hint: '위치에 동의하지 않아도 가입하고 헬스장 이름으로 검색할 수 있어요.'},
];

const requiredAgreements = agreements.filter(agreement => agreement.isRequired);

// 가입 뒤 갈 화면
const nicknamePath = '/sign-up/nickname';

const registeredContactMessage = '이미 가입된 휴대폰 번호입니다.';

// 성함 최대 글자 수 (백엔드 AuthRequest@signUp name max:50)
const nameMaxLength = 50;

export default function SignUpForm() {
    const {register, control, getValues, setValue, setFocus, watch, resetField, handleSubmit} = useForm({
        defaultValues: {
            name: '',
            contact: '',
            code: '',
            agrees: {age: false, terms: false, privacy: false, marketing: false, location: false},
        },
    });
    const name = watch('name');
    const contact = watch('contact');
    const code = watch('code');
    const agrees = watch('agrees');
    const {login} = useAuth();
    const router = useRouter();
    const [isContactLeft, setIsContactLeft] = useState(false);

    // 이미 가입된 번호, 탈퇴 뒤 7일, 인증 만료 같은 거절은 서버 문구가 알림으로 뜨고 단계는 그대로다 (useContactVerification)
    // 가입하면 useAuth.login 이 조금 기다린 뒤 이동해서, 성공한 뒤에도(isSuccess) 이동할 때까지 버튼을 막는다
    // 안내가 끼어들며 누르던 약관 줄이 밀리지 않게 조금 뒤에 띄운다
    const contactLeaveTimerRef = useRef(null);
    const signUpMutation = useMutation({
        networkMode: 'always',
        mutationFn: (form) => authApi.signUp({name: form.name, contact: form.contact, agrees: form.agrees}, {skipErrorPage: true, skipAlertMessages: [registeredContactMessage]}),
        // Figma '계정 확인 / 중복 계정' (1836:24100)
        onError: (error) => {
            if (error.response?.data?.message !== registeredContactMessage) return;
            showConfirm({title: '이미 가입한 번호예요', description: '이 번호로 만든 계정이 있어요.\n기존 계정으로 로그인할까요?', cancelLabel: '번호 변경', confirmLabel: '로그인'}).then(answer => {
                if (answer) router.replace('/sign-in');
                if (answer === false) clearField('contact');
            });
        },
        onSuccess: (response) => login(response.data.data.user, response.data.data.token, nicknamePath, {replace: true}),
    });

    useLeaveConfirm((name !== '' || contact !== '') && !signUpMutation.isSuccess, () => showConfirm({
        title: '회원가입을 그만할까요?',
        description: '이 화면에 입력한 정보는 저장되지 않아요.',
        confirmLabel: '그만하기',
        cancelLabel: '계속 작성',
    }));

    const isFilled = name.trim() !== '' && requiredAgreements.every(agreement => agrees[agreement.key]);

    const verification = useContactVerification({contact, code, submitDialog: 'signUp', onChangeContact: () => clearField('contact'), onResetCode: () => resetField('code'), submitMutation: signUpMutation, autoAdvance: isFilled, getSubmitVariables: () => structuredClone(getValues()), onHandedOverContact: (handedOverContact) => setValue('contact', handedOverContact)});

    const isDisabled = !isFilled || !verification.canSubmit || verification.isPending || signUpMutation.isSuccess;

    const clearField = (fieldName) => {
        setValue(fieldName, '');
        setFocus(fieldName);
    };

    return (
        <form onSubmit={handleSubmit(form => verification.submit(form))}>
            <NameField id="sign-up-name" label="성함" autoComplete="name" maxLength={nameMaxLength} registration={register('name')} onClear={() => clearField('name')} className="mt-[32px]"/>
            {!name.trim() && Regex.MOBILE.test(contact) && <InfoCard variant="signIn" className="mt-[8px]">이름을 입력해 주세요.</InfoCard>}

            <div
                onBlur={() => { contactLeaveTimerRef.current = setTimeout(() => setIsContactLeft(true), 300); }}
                onFocus={() => { clearTimeout(contactLeaveTimerRef.current); setIsContactLeft(false); }}
            >
                <ContactField id="sign-up-contact" control={control} name="contact" onClear={() => clearField('contact')} className="mt-[14px]"/>
            </div>
            {isContactLeft && contact !== '' && !Regex.MOBILE.test(contact) && <InfoCard variant="signIn" className="mt-[8px]">휴대폰 번호를 끝까지 입력해 주세요.</InfoCard>}

            {verification.hasSentCode && (
                <VerificationCodeField id="sign-up-code" control={control} name="code" remainingSeconds={verification.remainingSeconds} isVerified={verification.isVerified} onResend={verification.sendCode} isResending={verification.isSending} className="mt-[14px]"/>
            )}

            {/* PROT / Card / Patterns (Kind=Content 39). 전체 동의는 선택 항목까지 한 번에 켜고 끈다. 위치 동의는 약관 동의일 뿐 휴대폰 위치 권한은 묻지 않는다 */}
            <SignUpAgreements agreements={agreements} register={register} setValue={setValue} agrees={agrees} allLabel="전체 동의 (선택 항목 포함)"/>

            {/* PROT / Card / Patterns (Kind=Content 15). Figma 의 아래 여백 20px 은 페이지 아래 여백에 합쳤다 */}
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
