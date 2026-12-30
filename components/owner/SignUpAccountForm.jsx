'use client';

import {useEffect, useId} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useForm, useWatch} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import AuthCheckBox from "@/components/owner/AuthCheckBox";
import AuthPasswordFields from "@/components/owner/AuthPasswordFields";
import {useSignUpDraft} from "@/components/owner/SignUpDraftProvider";
import {OWNER_PRIVACY_PATH, OWNER_TERMS_PATH} from "@/lib/util/constants";
import {authInputBoxClassName, authInputClassName, authLabelClassName, authSubmitClassName} from "@/components/owner/authClassNames";
import {bodySmallClassName, captionClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import useAuth from "@/hooks/useAuth";
import ownerAuthApi from "@/lib/api/owner/ownerAuthApi";
import {CENTER_LOCATION_MISSING_ALERT, CONTACT_VERIFICATION_REQUIRED_MESSAGE} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";
import {findCenterLocation} from "@/lib/util/kakaoMap";
import Regex from "@/lib/util/regex";
import {addHyphen, isRejectedWith} from "@/lib/util/utils";

// 대표 웹 센터 가입 2단계 계정 만들기 입력. 대표자 이름, 이메일, 비밀번호, 비밀번호 확인, 약관 동의
// 입력칸, 칸 이름, 제출 버튼은 센터 가입 헬스장 정보(SignUpGymForm)와 같은 모양이고, 칸은 비워 두고 시작한다
// 약관 동의: 회원앱 회원가입(components/user/SignUpForm.jsx)의 짜임(전체 동의 아래 항목을 들여 쓰고 오른쪽에 보기)에
//   대표 웹 로그인의 네모 체크 표시(AuthCheckBox)를 쓰고, 바탕은 로그인 아래 회색 링크 줄(AuthLinkCard)과 같은 색, 모서리다
// 가입 완료는 이름, 이메일 모양, 비밀번호 규칙, 비밀번호 확인이 맞고 필수 약관에 모두 동의해야 누를 수 있다
//   이메일 모양은 브라우저 type="email" 검증보다 느슨하지 않은 Regex.EMAIL, 비밀번호 규칙은 백엔드와 같은 Regex.PASSWORD 다
// 1단계 헬스장 정보 값은 가입 중인 입력값(SignUpDraftProvider, useSignUpDraft 의 gymInfo)으로 읽는다
//   새로고침이나 주소로 바로 열어 1단계 값이 없으면 가입할 수 없어 1단계로 기록을 바꿔(replace) 보낸다

// href: 보기가 여는 글. 개인정보 수집 및 이용은 수집 목적, 항목, 보유 기간과 거부할 권리가 있는 개인정보처리방침을 연다
const agreements = [
    {key: 'terms', label: '서비스 이용약관', href: OWNER_TERMS_PATH},
    {key: 'privacy', label: '개인정보 수집 및 이용', href: OWNER_PRIVACY_PATH},
];

const emptyValues = {
    name: '',
    email: '',
    password: '',
    passwordConfirm: '',
    agrees: {terms: false, privacy: false},
};

// 회원앱 회원가입 약관 보기와 같은 글자
const viewLinkClassName = `flex-none font-normal whitespace-nowrap ${captionClassName} ${tertiaryTextClassName}`;

// Figma 01 · 로그인·센터 등록의 센터 가입 / 계정 만들기. 시안에 없는 이메일 칸과 약관 동의는 가입 요청(서버)이 요구해서 둔다
export default function SignUpAccountForm() {
    const fieldId = useId();
    const router = useRouter();
    const {gymInfo, setVerifiedContact, clearDraft} = useSignUpDraft();
    const {login} = useAuth('owner');
    const {register, handleSubmit, control, setValue} = useForm({defaultValues: emptyValues});
    const values = useWatch({control});
    const isAllAgreed = agreements.every(agreement => values.agrees[agreement.key]);
    const isFilled = values.name.trim() !== ''
        && Regex.EMAIL.test(values.email.trim())
        && Regex.PASSWORD.test(values.password)
        && values.passwordConfirm === values.password
        && isAllAgreed;

    const changeAllAgreed = (event) => {
        agreements.forEach(agreement => setValue(`agrees.${agreement.key}`, event.target.checked));
    };

    const isDraftEmpty = gymInfo.gymName === '';

    useEffect(() => {
        if (isDraftEmpty) router.replace('/owner/sign-up');
    // 화면을 열 때 한 번만 본다 (가입을 마치며 비울 때는 보내지 않는다)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // 가입 완료: POST /api/owner/sign-up (01). 1단계 헬스장 정보와 이 계정 값을 같이 보낸다. 서버가 사업자를 다시 확인하고 1단계에서 확인한 휴대폰 인증을 소비한다
    //   이미 쓰는 이메일, 이미 가입된 휴대폰, 계속사업자가 아닌 번호는 서버 문구가 알림으로 뜨고 이 화면에 머문다
    //   1단계에서 확인한 인증이 30분이 지나 '휴대폰 인증을 완료해 주세요.' 로 거절되면, 알림 뒤 확인한 번호를 지우고 1단계로 돌아가 인증번호를 다시 받게 한다 (1단계 입력값은 남는다)
    // 가입하면 응답의 대표와 토큰으로 로그인하고 센터 가입 · 코드 발급 완료(1:14519)로 간다. 가입을 마치는 이동이라 기록을 바꿔(replace) 이 화면 기록을 코드 발급 완료로 바꾼다
    //   그래서 코드 발급 완료에서 뒤로가기를 누르면 이 화면이 아니라 1단계 헬스장 정보로 간다
    //   가입 중인 입력값(SignUpDraftProvider)은 여기서 비워서, 그때 1단계는 빈 입력으로 새 가입을 시작한다
    // 센터 좌표는 보내기 직전에 헬스장 정보의 주소로 찾아 같이 보낸다 (findCenterLocation, 카카오 주소 검색). 찾지 못하면 좌표 없이 가입하고 가입 뒤 알림으로 알린다
    const signUpMutation = useMutation({
        mutationFn: async (accountValues) => {
            const address = gymInfo.address.trim();
            const location = await findCenterLocation(address);
            const response = await ownerAuthApi.signUp({
                center_name: gymInfo.gymName.trim(),
                business_number: gymInfo.businessNumber,
                contact: gymInfo.contact,
                address,
                latitude: location.latitude,
                longitude: location.longitude,
                name: accountValues.name.trim(),
                email: accountValues.email.trim(),
                password: accountValues.password,
                password_confirmation: accountValues.passwordConfirm,
                agrees: {terms: 1, privacy: 1},
            });
            return {response, isLocationMissing: location.latitude === null};
        },
        onSuccess: ({response, isLocationMissing}) => {
            clearDraft();
            if (isLocationMissing) showAlert(CENTER_LOCATION_MISSING_ALERT);
            return login(response.data.data.owner, response.data.data.token, '/owner/sign-up/complete', {replace: true});
        },
        onError: (error) => {
            if (!isRejectedWith(error, CONTACT_VERIFICATION_REQUIRED_MESSAGE)) return;
            setVerifiedContact(null);
            // 계정 만들기는 늘 1단계의 다음으로(push)에서 들어온다 (1단계 값이 없으면 위에서 1단계로 보낸다)
            router.back();
        },
    });

    return (
        <form onSubmit={handleSubmit(accountValues => signUpMutation.mutate(accountValues))} className="mt-[22.13px]">
            <label htmlFor={`${fieldId}-name`} className={authLabelClassName}>대표자 이름</label>
            <input id={`${fieldId}-name`} type="text" autoComplete="name" {...register('name')} className={`mt-[4.33px] ${authInputClassName}`}/>

            <label htmlFor={`${fieldId}-email`} className={`mt-[11px] ${authLabelClassName}`}>이메일</label>
            <input id={`${fieldId}-email`} type="email" autoComplete="email" {...register('email')} className={`mt-[4.33px] ${authInputClassName}`}/>

            <AuthPasswordFields register={register} control={control} label="비밀번호"/>

            {/* 1단계에서 인증한 헬스장 */}
            <p className={`mt-[11px] flex items-center gap-[10px] px-[15.67px] ${authInputBoxClassName}`}>
                <span className={`min-w-0 truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{gymInfo.gymName}</span>
                <span className={`flex-none font-medium ${captionClassName} ${tertiaryTextClassName}`}>{addHyphen(gymInfo.contact)} · 인증 완료</span>
            </p>

            {/* 약관 동의. 전체 동의는 두 항목을 한 번에 켜고 끈다 */}
            <div className="mt-[8.34px] rounded-[12px] bg-[var(--prot-color-surface-canvas)] px-[14px] py-[12px] dark:bg-[var(--prot-dark-background-secondary)]">
                <label className="flex cursor-pointer items-start gap-[6px]">
                    <input type="checkbox" checked={isAllAgreed} onChange={changeAllAgreed} className="peer sr-only"/>
                    <AuthCheckBox checked={isAllAgreed}/>
                    <span className={`min-w-0 font-bold ${bodySmallClassName} ${primaryTextClassName}`}>전체 동의</span>
                </label>
                {/* 항목 체크 표시는 전체 동의 글자 자리(체크 20px + 간격 6px)에 맞춰 들여 쓴다 */}
                <ul className="mt-[8px] flex flex-col gap-[8px] pl-[26px]">
                    {agreements.map(agreement => (
                        <li key={agreement.key} className="flex items-center gap-[12px]">
                            <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-[6px]">
                                <input type="checkbox" {...register(`agrees.${agreement.key}`)} className="peer sr-only"/>
                                <AuthCheckBox checked={values.agrees[agreement.key]}/>
                                <span className={`flex min-w-0 flex-1 items-start gap-[4px] ${bodySmallClassName}`}>
                                    <span className="flex-none font-bold whitespace-nowrap text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]">[필수]</span>
                                    <span className={`min-w-0 font-normal ${secondaryTextClassName}`}>{agreement.label}</span>
                                </span>
                            </label>
                            {/* 이 화면을 떠나면 입력한 계정 값이 사라져서 새 탭으로 연다 */}
                            <Link href={agreement.href} target="_blank" aria-label={`${agreement.label} 보기`} className={viewLinkClassName}>보기</Link>
                        </li>
                    ))}
                </ul>
            </div>

            {/* 성공한 뒤에도(isSuccess) 코드 발급 완료로 넘어갈 때까지 막는다 */}
            <button type="submit" disabled={!isFilled || isDraftEmpty || signUpMutation.isPending || signUpMutation.isSuccess} className={`mt-[24px] ${authSubmitClassName}`}>가입 완료</button>
            {/* 1단계는 늘 이 화면 바로 앞 기록이다 (위에서 1단계 값이 없으면 1단계로 보낸다) */}
            <button type="button" onClick={() => router.back()} className={`mt-[14px] block w-full cursor-pointer text-center font-bold ${captionClassName} ${tertiaryTextClassName}`}>헬스장 정보 수정</button>
        </form>
    );
}
