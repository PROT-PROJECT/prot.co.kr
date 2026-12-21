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
import {authInputClassName, authLabelClassName, authSubmitClassName} from "@/components/owner/authClassNames";
import {bodySmallClassName, captionClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import useAuth from "@/hooks/useAuth";
import ownerAuthApi from "@/lib/api/owner/ownerAuthApi";
import {CENTER_LOCATION_MISSING_ALERT, CONTACT_VERIFICATION_REQUIRED_MESSAGE} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";
import {findCenterLocation} from "@/lib/util/kakaoMap";
import Regex from "@/lib/util/regex";
import {isRejectedWith} from "@/lib/util/utils";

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

const viewLinkClassName = `flex-none font-normal whitespace-nowrap ${captionClassName} ${tertiaryTextClassName}`;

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
    }, []);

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

            <div className="mt-[8.34px] rounded-[12px] bg-[var(--prot-color-surface-canvas)] px-[14px] py-[12px] dark:bg-[var(--prot-dark-background-secondary)]">
                <label className="flex cursor-pointer items-start gap-[6px]">
                    <input type="checkbox" checked={isAllAgreed} onChange={changeAllAgreed} className="peer sr-only"/>
                    <AuthCheckBox checked={isAllAgreed}/>
                    <span className={`min-w-0 font-bold ${bodySmallClassName} ${primaryTextClassName}`}>전체 동의</span>
                </label>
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
                            <Link href={agreement.href} target="_blank" aria-label={`${agreement.label} 보기`} className={viewLinkClassName}>보기</Link>
                        </li>
                    ))}
                </ul>
            </div>

            <button type="submit" disabled={!isFilled || isDraftEmpty || signUpMutation.isPending || signUpMutation.isSuccess} className={`mt-[24px] ${authSubmitClassName}`}>가입 완료</button>
        </form>
    );
}
