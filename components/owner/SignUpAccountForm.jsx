'use client';

import {useEffect, useId, useState} from "react";
import {useRouter} from "next/navigation";
import {useForm, useWatch} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import AuthPasswordFields from "@/components/owner/AuthPasswordFields";
import {useSignUpDraft} from "@/components/owner/SignUpDraftProvider";
import SignUpTermsModal from "@/components/owner/SignUpTermsModal";
import {authInputBoxClassName, authInputClassName, authLabelClassName, authSubmitClassName} from "@/components/owner/authClassNames";
import {bodySmallClassName, captionClassName, primaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import useAuth from "@/hooks/useAuth";
import ownerAuthApi from "@/lib/api/owner/ownerAuthApi";
import {CENTER_LOCATION_MISSING_ALERT, CONTACT_VERIFICATION_REQUIRED_MESSAGE} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {findCenterLocation} from "@/lib/util/kakaoMap";
import Regex from "@/lib/util/regex";
import {addHyphen, isRejectedWith} from "@/lib/util/utils";

// 대표 웹 센터 가입 2단계 계정 만들기 입력. 대표자 이름, 비밀번호, 비밀번호 확인. 약관 동의는 '약관 확인하고 계속하기' 가 띄우는 창(SignUpTermsModal)에서 한다
// 입력칸, 칸 이름, 제출 버튼은 센터 가입 헬스장 정보(SignUpGymForm)와 같은 모양이고, 칸은 비워 두고 시작한다
// 약관 확인하고 계속하기는 이름, 비밀번호 규칙, 비밀번호 확인이 맞아야 누를 수 있고, 가입은 창에서 필수 약관에 모두 동의해야 누를 수 있다
//   비밀번호 규칙은 백엔드와 같은 Regex.PASSWORD 다
// 1단계 헬스장 정보 값은 가입 중인 입력값(SignUpDraftProvider, useSignUpDraft 의 gymInfo)으로 읽는다
//   새로고침이나 주소로 바로 열어 1단계 값이 없으면 가입할 수 없어 1단계로 기록을 바꿔(replace) 보낸다


// 서버 BusinessNumberChecker 의 불일치 문구 첫머리
const BUSINESS_MISMATCH_PREFIX = '사업자 등록 정보가 일치하지 않습니다.';

const emptyValues = {
    name: '',
    password: '',
    passwordConfirm: '',
    agrees: {terms: false, privacy: false},
};

// Figma 01 · 로그인·센터 등록의 센터 가입 / 계정 만들기.
export default function SignUpAccountForm() {
    const fieldId = useId();
    const router = useRouter();
    const {gymInfo, setVerifiedContact, clearDraft} = useSignUpDraft();
    const {login} = useAuth('owner');
    const {register, handleSubmit, control, setValue} = useForm({defaultValues: emptyValues});
    const values = useWatch({control});
    const [isTermsOpen, setIsTermsOpen] = useState(false);
    const isAllAgreed = values.agrees.terms && values.agrees.privacy;
    const isFilled = values.name.trim() !== ''
        && Regex.PASSWORD.test(values.password)
        && values.passwordConfirm === values.password;

    const isDraftEmpty = gymInfo.gymName === '';

    useEffect(() => {
        if (isDraftEmpty) router.replace('/owner/sign-up');
    // 화면을 열 때 한 번만 본다 (가입을 마치며 비울 때는 보내지 않는다)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // 가입 완료: POST /api/owner/sign-up (01). 1단계 헬스장 정보와 이 계정 값을 같이 보낸다. 서버가 사업자를 다시 확인하고 1단계에서 확인한 휴대폰 인증을 소비한다
    //   이미 가입된 휴대폰, 계속사업자가 아닌 번호는 서버 문구가 알림으로 뜨고 이 화면에 머문다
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
                opened_on: gymInfo.openedOn,
                contact: gymInfo.contact,
                address,
                latitude: location.latitude,
                longitude: location.longitude,
                name: accountValues.name.trim(),
                password: accountValues.password,
                password_confirmation: accountValues.passwordConfirm,
                agrees: {terms: 1, privacy: 1},
            }, {skipAlert: true});
            return {response, isLocationMissing: location.latitude === null};
        },
        onSuccess: ({response, isLocationMissing}) => {
            clearDraft();
            if (isLocationMissing) showAlert(CENTER_LOCATION_MISSING_ALERT);
            return login(response.data.data.owner, response.data.data.token, '/owner/sign-up/complete', {replace: true});
        },
        onError: (error) => {
            setIsTermsOpen(false);
            if (!(error.response?.status < 500)) {
                showConfirm({title: '가입 결과를 확인하고 있습니다', description: '저장 중 연결이 끊겼습니다. 가입을 다시 신청하기 전에 등록 여부를 확인해 주세요.', confirmLabel: '등록 여부 확인', cancelLabel: '돌아가기'})
                    .then(isCheck => isCheck && router.push('/owner/login'));
                return;
            }
            // Figma '센터 가입 / 사업자번호 중복' (1836:24812). 정보 수정은 1단계(입력값은 남는다)로 돌아간다
            if (error.response.data.message === '이미 등록된 센터입니다.') {
                showConfirm({title: '이미 등록된 센터입니다', description: '기존 대표 계정으로 로그인해 센터 정보를 확인해 주세요. 사업자등록번호를 잘못 입력했다면 수정할 수 있습니다.', cancelLabel: '정보 수정', confirmLabel: '로그인'})
                    .then(isLogin => (isLogin ? router.push('/owner/login') : router.back()));
                return;
            }
            // 진위확인 불일치(대표자 이름은 이 화면, 사업자 등록번호와 개업일은 1단계)
            if (error.response.data.message?.startsWith(BUSINESS_MISMATCH_PREFIX)) {
                showConfirm({title: '사업자 정보를 확인해 주세요', description: error.response.data.message, cancelLabel: '이름 수정', confirmLabel: '헬스장 정보 수정'})
                    .then(isBack => isBack && router.back());
                return;
            }
            showAlert({title: error.response.data.message});
            if (!isRejectedWith(error, CONTACT_VERIFICATION_REQUIRED_MESSAGE)) return;
            setVerifiedContact(null);
            router.back();
        },
    });

    return (
        <form onSubmit={handleSubmit(() => {
            if (isFilled && !isDraftEmpty) setIsTermsOpen(true);
        })} className="mt-[22.13px]">
            <label htmlFor={`${fieldId}-name`} className={authLabelClassName}>대표자 이름</label>
            <input id={`${fieldId}-name`} type="text" autoComplete="name" {...register('name')} className={`mt-[4.33px] ${authInputClassName}`}/>

            <AuthPasswordFields register={register} control={control} label="비밀번호"/>

            {/* 1단계에서 인증한 헬스장 */}
            <p className={`mt-[11px] flex items-center gap-[10px] px-[15.67px] ${authInputBoxClassName}`}>
                <span className={`min-w-0 truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{gymInfo.gymName}</span>
                <span className={`flex-none font-medium ${captionClassName} ${tertiaryTextClassName}`}>{addHyphen(gymInfo.contact)} · 인증 완료</span>
            </p>

            <p className={`mt-[10px] break-keep ${captionClassName} ${tertiaryTextClassName}`}>가입 약관을 확인해 주세요.</p>

            <div onClick={() => {
                if (values.passwordConfirm === '' || values.passwordConfirm === values.password) return;
                showAlert({title: '비밀번호가 서로 다릅니다', description: '처음 입력한 비밀번호와 동일하게 입력해 주세요.', buttonLabel: '다시 입력'});
            }} className="mt-[14px]">
            <button type="submit" disabled={!isFilled || isDraftEmpty} aria-haspopup="dialog" className={`disabled:pointer-events-none ${authSubmitClassName}`}>약관 확인하고 계속하기</button>
            </div>
            {/* 1단계는 늘 이 화면 바로 앞 기록이다 (위에서 1단계 값이 없으면 1단계로 보낸다) */}
            <button type="button" onClick={() => router.back()} className={`mt-[14px] block w-full cursor-pointer text-center font-bold ${captionClassName} ${tertiaryTextClassName}`}>헬스장 정보 수정</button>
            {/* 성공한 뒤에도(isSuccess) 코드 발급 완료로 넘어갈 때까지 막는다 */}
            <SignUpTermsModal
                isOpen={isTermsOpen}
                onClose={() => setIsTermsOpen(false)}
                agrees={values.agrees}
                onChangeAgree={(key, checked) => setValue(`agrees.${key}`, checked)}
                onSubmit={handleSubmit(accountValues => {
                    if (isFilled && isAllAgreed) signUpMutation.mutate(accountValues);
                })}
                isSubmitting={signUpMutation.isPending || signUpMutation.isSuccess}
            />
        </form>
    );
}
