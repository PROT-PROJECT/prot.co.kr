'use client';

import {getVerificationDialogs} from "@/components/owner/ownerAuthDialogs";
import {showAlert} from "@/lib/util/dialog";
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
import {todayText} from "@/lib/util/pause";
import ownerAuthApi from "@/lib/api/owner/ownerAuthApi";
import ownerContactVerificationsApi from "@/lib/api/owner/ownerContactVerificationsApi";
import {BUSINESS_NUMBER_LENGTH, CENTER_ADDRESS_MAX_LENGTH, CENTER_NAME_MAX_LENGTH} from "@/lib/util/constants";

// 대표 웹 센터 가입 헬스장 정보 입력. Figma 센터 가입 · 헬스장 정보(1:14450, 다크 31:32253) 오른쪽 입력칸부터 로그인 글자까지
// 입력칸 초기값: Figma 의 스트롱핏 강남점, 220-88-12345, 010-2345-6789, 주소는 입력 예시라 비워 두고, 인증번호의 회색 • • • • • • 는 안내 문구로 둔다
//   입력칸은 가입 중인 입력값(SignUpDraftProvider)으로 시작한다. 처음 들어오면 빈 값이고, 계정 만들기에서 뒤로가기로 돌아오면 다음으로를 누를 때 저장한 값이다
// 다음으로는 다섯 칸을 다 채우고 인증번호를 받기 전에 누를 수 없다 (퍼블리싱 결정 공통 제출 버튼). Figma 에 필수 표시는 없지만 가입 정보라 모두 채워야 하는 칸으로 봤다
// [인증번호 받기](AuthSendCodeButton)는 대표자 휴대폰 칸 옆에 둔다. 인증번호 칸은 숫자 6자리 입력칸이고 보낸 뒤(확인을 마치고 돌아온 때 포함)에 보인다
//   인증번호 받기: POST /api/owner/contact-verifications (01). 보낸 뒤 3분 동안 남은 시간을 보이고 지나면 재발송이다
// 인증번호를 보내는 조작(버튼 자리, 남은 시간, 재발송)은 Figma 에 없다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 대표연동-1 일부)
// 주소 칸의 검색은 다음 우편번호 팝업에서 고른 주소를 주소 칸에 넣는다 (useAddress, 설정 헬스장 정보와 같다)
// 센터 좌표는 2단계 가입 완료(SignUpAccountForm)가 보내기 직전에 이 주소로 찾는다 (카카오 주소 검색, findCenterLocation)

const contactMinLength = 10;
// 헬스장 이름, 주소는 서버가 받는 최대 글자 수(CENTER_NAME_MAX_LENGTH, CENTER_ADDRESS_MAX_LENGTH)를 넘지 않게 칸에서 막는다. 가입 API 는 2단계에서 불러서 1단계 칸에서 미리 막는다

export default function SignUpGymForm() {
    const fieldId = useId();
    const router = useRouter();
    const {gymInfo, setGymInfo, verifiedContact, setVerifiedContact} = useSignUpDraft();
    const {register, handleSubmit, control, setValue} = useForm({defaultValues: gymInfo});
    const values = useWatch({control});
    const {open: openAddressSearch, isReady: isAddressSearchReady} = useAddress();
    // 사업자 등록번호는 10자리, 휴대폰은 10자리 이상을 다 채워야 한다. 인증번호 6자리는 인증 단계(useContactVerification 의 canSubmit)가 본다
    const isFilled = values.gymName.trim() !== ''
        && values.businessNumber.length === BUSINESS_NUMBER_LENGTH
        && values.openedOn !== ''
        && values.openedOn <= todayText()
        && values.contact.length >= contactMinLength
        && values.address.trim() !== '';

    const searchAddress = async () => {
        const result = await openAddressSearch();
        if (result) setValue('address', result.address);
    };

    // 다음으로 → 센터 가입 2단계 계정 만들기(/owner/sign-up/account). Figma 연결(31:76935)은 코드 발급 완료(1:14519)로 바로 가지만
    // 단계 표시의 계정 만들기 화면을 Figma 없이 새로 만들어 그 화면으로 간다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
    // 인증번호 확인(POST /api/owner/contact-verifications/verify) 뒤 사업자 등록 상태 확인(POST /api/owner/business-numbers/verify)을 부른다. 틀린 인증번호, 계속사업자가 아닌 번호는 서버 문구가 알림으로 뜬다
    //   가입 API 가 인증을 소비하고 사업자를 다시 확인하므로 이 단계는 미리 알려 주는 확인이다 (01)
    // 가입 중간 단계라 기록을 쌓아 계정 만들기에서 기기 뒤로가기로 이 화면에 돌아오게 한다. 가입을 마치는 replace 는 계정 만들기의 가입 완료가 한다
    // 입력값과 확인한 번호는 가입 중인 입력값(SignUpDraftProvider)에 저장해 돌아왔을 때 그 값으로 시작하고, 계정 만들기가 읽어 가입 API 에 같이 보낸다
    const nextMutation = useMutation({
        mutationFn: (gymValues) => ownerAuthApi.verifyBusinessNumber({business_number: gymValues.businessNumber}, {skipAlert: true}),
        onError: (error) => showAlert(error.response?.status < 500
            ? {title: '사업자 정보를 확인해 주세요', description: error.response.data.message, buttonLabel: '정보 수정'}
            : {title: '연결이 끊겼습니다', description: '네트워크 연결을 확인해 주세요. 입력한 정보는 유지됩니다.'}),
        onSuccess: async (response, gymValues) => {
            await showAlert({title: '휴대폰 인증이 완료됐습니다', description: '인증한 번호로 대표 계정을 만들 수 있습니다.', detail: `${gymValues.contact} · 인증 완료`, buttonLabel: '가입 계속하기'});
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
        ...getVerificationDialogs(() => setValue('contact', '')),
    });
    // 성공한 뒤에도(isSuccess) 계정 만들기로 넘어갈 때까지 막는다
    const isNextDisabled = !isFilled || !verification.isCodeStep || !verification.canSubmit || verification.isPending || nextMutation.isSuccess;

    return (
        <form onSubmit={handleSubmit(gymValues => verification.submit(gymValues))} className="mt-[22.13px]">
            <label htmlFor={`${fieldId}-name`} className={authLabelClassName}>헬스장 이름</label>
            {/* 헬스장 이름은 서버가 50자까지 받는다 (Owner\AuthRequest center_name) */}
            <input id={`${fieldId}-name`} type="text" autoComplete="organization" maxLength={CENTER_NAME_MAX_LENGTH} {...register('gymName')} className={`mt-[4.33px] ${authInputClassName}`}/>

            <label htmlFor={`${fieldId}-business`} className={`mt-[11px] ${authLabelClassName}`}>사업자 등록번호</label>
            {/* 사업자 등록번호는 숫자만 값으로 두고(10자리) 하이픈을 붙여 보여 준다 */}
            <BusinessNumberInput control={control} name="businessNumber" id={`${fieldId}-business`} labelClassName="mt-[4.33px] block" className={authInputClassName}/>
            <p className={`mt-[2px] ${authHintClassName}`}>사업자 진위 확인 후 가입이 완료됩니다.</p>

            {/* 피그마에 없는 칸 (예비 시안). 국세청 진위확인에 사업자 등록증의 개업연월일이 필요하다 */}
            <label htmlFor={`${fieldId}-opened`} className={`mt-[11px] ${authLabelClassName}`}>개업일</label>
            <input id={`${fieldId}-opened`} type="date" max={todayText()} {...register('openedOn')} className={`mt-[4.33px] dark:[color-scheme:dark] ${authInputClassName}`}/>

            {/* Figma 01: 휴대폰 칸 옆에 따로 선 [인증번호 받기]. 인증번호 칸은 시안에 없어 보낸 뒤 아래 줄에 둔다 */}
            <div className="mt-[8.34px] flex flex-wrap items-end gap-[10px]">
                <div className="min-w-0 flex-[1_1_180px]">
                    <label htmlFor={`${fieldId}-contact`} className={authLabelClassName}>대표자 휴대폰 번호</label>
                    <div className={`mt-[4.33px] flex items-center ${authInputBoxClassName}`}>
                        {/* 연락처는 숫자만 값으로 두고 하이픈을 붙여 보여 준다 */}
                        <ContactInput isMobile control={control} name="contact" id={`${fieldId}-contact`} labelClassName="block h-full min-w-0 flex-1" className={`h-full w-full bg-transparent px-[15.67px] ${authInputTextClassName}`}/>
                    </div>
                </div>
                <AuthSendCodeButton verification={verification} contact={values.contact} disabledClassName="disabled:opacity-40" className={`!w-[160px] max-w-full flex-none cursor-pointer font-bold whitespace-nowrap ${authInputBoxClassName} ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}/>
            </div>

            {/* 숫자만 6자리까지 남긴다 (붙여넣은 '123 456' 도 숫자 6자리가 된다. PC 에서는 inputMode 가 숫자 자판을 띄우지 않는다) */}
            {verification.isCodeStep && (
                <>
                    <label htmlFor={`${fieldId}-code`} className={`mt-[11px] ${authLabelClassName}`}>인증번호</label>
                    <input
                        id={`${fieldId}-code`}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        {...register('verifyCode', {onChange: event => setValue('verifyCode', limitString(extractNumber(event.target.value), verificationCodeLength))})}
                        readOnly={verification.isVerified}
                        className={`mt-[4.33px] w-full px-[15.67px] ${authInputBoxClassName} ${authInputTextClassName}`}
                    />
                </>
            )}

            <label htmlFor={`${fieldId}-address`} className={`mt-[11px] ${authLabelClassName}`}>주소</label>
            {/* PROT / Search (Kind=Search 8). 검색 글자는 테두리 안쪽 오른쪽에서 9.42px 떨어져 있다 */}
            <div className={`mt-[4.33px] flex items-center ${authInputBoxClassName}`}>
                <input id={`${fieldId}-address`} type="text" autoComplete="street-address" maxLength={CENTER_ADDRESS_MAX_LENGTH} {...register('address')} className={`h-full flex-1 bg-transparent pr-[2px] pl-[15.67px] ${authInputTextClassName}`}/>
                <button type="button" onClick={searchAddress} disabled={!isAddressSearchReady} className={`h-full flex-none cursor-pointer disabled:cursor-default pr-[9.42px] pl-[7.99px] font-semibold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                    검색
                </button>
            </div>

            <div onClick={() => {
                if (isFilled && verification.isCodeStep) return;
                showAlert({title: '입력하지 않은 정보가 있습니다', description: '센터명, 사업자 등록번호, 개업일, 주소를 입력하고 대표자 휴대폰 인증을 완료해 주세요.', buttonLabel: '정보 입력하기'});
            }} className="mt-[24px]">
                <button type="submit" disabled={isNextDisabled} className={`disabled:pointer-events-none ${authSubmitClassName}`}>다음으로</button>
            </div>

            {/* 로그인으로 가는 Figma 연결이 없지만 로그인 화면으로 들어오는 다른 연결이 없어 문구대로 로그인 화면에 링크한다 */}
            <p className={`mt-[16px] text-center font-normal ${bodySmallClassName} text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                이미 계정이 있으신가요? <Link href="/owner/login" className="font-bold text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]">로그인</Link>
            </p>
        </form>
    );
}
