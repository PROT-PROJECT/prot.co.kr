'use client';

import {useId, useState} from "react";
import {useForm} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import ContactField from "@/components/app/ContactField";
import VerificationCodeField from "@/components/app/VerificationCodeField";
import NameField from "@/components/app/NameField";
import {StateModalHeading, modalButtonClassName, modalPrimaryButtonClassName, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {disabledPrimaryButtonClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import useAuth from "@/hooks/useAuth";
import useContactVerification from "@/hooks/useContactVerification";
import socialAuthApi from "@/lib/api/socialAuthApi";
import {tokenRequestConfig} from "@/lib/util/socialLink";
import {LAST_PROVIDER_KEY} from "@/lib/util/socialLogin";
import {getSignedInPath} from "@/lib/util/utils";

// 번호 없는 회원(카카오, Apple 로 가입)이 헬스장을 연결하기 전에 휴대폰 번호를 인증한다
// 이름을 받지 못하고 가입한 회원(기본값 "회원")은 헬스장 명부에 올라갈 성함도 받는다
// 첫 안내는 Figma 로그인 / 첫 인증 안내, 이미 있는 번호는 Figma 로그인 / 기존 계정 연결. 번호 입력은 시안이 없어 로그인의 입력칸을 모달에 둔다

export const defaultName = '회원';

function ContactForm({onVerified, onLinkRequired}) {
    const {control, register, setValue, setFocus, watch, resetField, handleSubmit} = useForm({defaultValues: {name: '', contact: '', code: ''}});
    const name = watch('name').trim();
    const contact = watch('contact');
    const code = watch('code');
    const {user, updateUser, logout} = useAuth();
    const isNameNeeded = user?.name === defaultName;

    const saveMutation = useMutation({
        mutationFn: () => socialAuthApi.saveContact({contact, ...(isNameNeeded ? {name} : {})}),
        onSuccess: (response) => {
            const data = response.data.data;
            if (data?.result === 'link_required') return onLinkRequired(data);

            updateUser({contact, ...(isNameNeeded ? {name} : {})});
            onVerified();
        },
    });

    const verification = useContactVerification({contact, code, onResetCode: () => resetField('code'), submitMutation: saveMutation, autoAdvance: !isNameNeeded || name !== ''});
    const isDisabled = !verification.canSubmit || verification.isPending || (isNameNeeded && name === '');

    const clearContact = () => {
        setValue('contact', '');
        setFocus('contact');
    };

    return (
        <form onSubmit={handleSubmit(() => verification.submit())} className="w-full">
            {isNameNeeded && (
                <NameField id="gym-name" label="성함" autoComplete="name" maxLength={50} registration={register('name')} onClear={() => setValue('name', '')} className="mb-[14px]"/>
            )}
            <ContactField id="gym-contact" control={control} name="contact" onClear={clearContact}/>
            {/* 이미 다른 계정이 쓰는 번호면 저장이 거절된다. 계정을 합치지 않아 그 계정으로 로그인할 길을 준다 */}
            {saveMutation.isError && (
                <button type="button" onClick={() => logout({replace: true})} className={`mt-[14px] w-full ${modalButtonClassName} ${secondaryButtonClassName}`}>
                    기존 계정으로 로그인
                </button>
            )}
            {verification.hasSentCode && (
                <VerificationCodeField id="gym-code" control={control} name="code" remainingSeconds={verification.remainingSeconds} isVerified={verification.isVerified} onResend={verification.sendCode} isResending={verification.isSending} className="mt-[14px]"/>
            )}
            <button type="submit" disabled={isDisabled} className={`mt-[16px] w-full ${modalButtonClassName} ${isDisabled ? disabledPrimaryButtonClassName : modalPrimaryButtonClassName}`}>
                {verification.isCodeStep ? '인증 완료' : '인증번호 받기'}
            </button>
        </form>
    );
}

// initialLink, token: 로그인 정보를 저장하기 전에 합치기 확인만 띄울 때 (SocialContactSave)
export default function ContactRequiredModal({isOpen, onClose, onVerified, initialLink = null, token = null}) {
    const titleId = useId();
    const [isFormShown, setIsFormShown] = useState(false);
    // 인증한 번호의 계정이 이미 있을 때 서버 응답 {masked_contact, link_ticket, name(없을 수 있음)}
    const [link, setLink] = useState(initialLink);
    const {login} = useAuth();

    const mergeMutation = useMutation({
        mutationFn: () => socialAuthApi.mergeContact({link_ticket: link.link_ticket}, token ? tokenRequestConfig(token) : {}),
        onSuccess: (response) => {
            const {user, token} = response.data.data;
            return login(user, token, getSignedInPath(user, null), {replace: true});
        },
    });

    const close = () => {
        setIsFormShown(false);
        setLink(initialLink);
        onClose();
    };

    const isLinkShown = isOpen && link !== null;
    const providerName = isLinkShown && localStorage.getItem(LAST_PROVIDER_KEY) === 'apple' ? 'Apple' : '카카오';
    // 성공한 뒤에도 다음 화면으로 넘어갈 때까지 막는다
    const isMerging = mergeMutation.isPending || mergeMutation.isSuccess;

    return (
        <CenterModal isOpen={isOpen} onClose={close} dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={stateModalPanelClassName}>
            {isLinkShown ? (
                <>
                    <StateModalHeading titleId={titleId} title="기존 계정에 연결할까요?" gapClassName="gap-[8px]">{link.name && `${link.name} · `}{link.masked_contact}<br/>인증한 {providerName} 계정으로 로그인할 수 있어요.</StateModalHeading>
                    <div className={stateModalButtonRowClassName}>
                        <button type="button" onClick={close} disabled={isMerging} className={`${modalButtonClassName} ${secondaryButtonClassName}`}>취소</button>
                        <button type="button" onClick={() => mergeMutation.mutate()} disabled={isMerging} className={`${modalButtonClassName} ${isMerging ? disabledPrimaryButtonClassName : modalPrimaryButtonClassName}`}>연결하기</button>
                    </div>
                </>
            ) : (
                <>
                <StateModalHeading titleId={titleId} title="휴대폰 인증이 필요해요" gapClassName="gap-[8px]">처음 한 번만 휴대전화 인증이 필요해요. 다음에는 연결한 계정으로 바로 로그인해요.</StateModalHeading>

                {isOpen && isFormShown ? (
                    <>
                        <ContactForm onLinkRequired={setLink} onVerified={() => {
                            setIsFormShown(false);
                            onVerified();
                        }}/>
                        <button type="button" onClick={close} className={`w-full ${modalButtonClassName} ${secondaryButtonClassName}`}>취소</button>
                    </>
                ) : (
                    <div className={stateModalButtonRowClassName}>
                        <button type="button" onClick={close} className={`${modalButtonClassName} ${secondaryButtonClassName}`}>취소</button>
                        <button type="button" onClick={() => setIsFormShown(true)} className={`${modalButtonClassName} ${modalPrimaryButtonClassName}`}>휴대폰 인증</button>
                    </div>
                )}
                </>
            )}
        </CenterModal>
    );
}
