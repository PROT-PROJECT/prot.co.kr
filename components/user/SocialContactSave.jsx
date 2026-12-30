'use client';

import {useEffect, useId, useRef, useState} from "react";
import {useForm} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import NameField from "@/components/app/NameField";
import {StateModalHeading, modalButtonClassName, modalPrimaryButtonClassName, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {disabledPrimaryButtonClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import ContactRequiredModal, {defaultName} from "@/components/user/ContactRequiredModal";
import socialAuthApi from "@/lib/api/socialAuthApi";
import {tokenRequestConfig} from "@/lib/util/socialLink";

// 번호 로그인의 '가입된 정보가 없어요' 에서 카카오, Apple 로 온 회원의 계정에 인증한 번호를 저장한다. 그래야 다음에 번호로도 들어온다
// 로그인 정보를 저장하기 전이라 받은 토큰을 직접 싣는다. 저장하지 못해도 로그인은 한다 (번호는 헬스장을 연결할 때 다시 받는다)
// 이름이 기본값("회원")이면 성함을 같이 받는다. 번호가 저장되면 헬스장 연결에서 성함을 받는 단계(ContactRequiredModal)를 건너뛴다. 성함 창은 시안이 없는 예비 화면이다
// contact: 인증한 번호, data: 로그인 응답 {user, token}, onDone(user): 로그인을 이어 간다
export default function SocialContactSave({contact, data, onDone}) {
    const titleId = useId();
    const isNameNeeded = data.user.name === defaultName;
    const {register, setValue, watch, handleSubmit} = useForm({defaultValues: {name: ''}});
    const name = watch('name').trim();
    // 그 번호의 계정이 이미 있을 때의 서버 응답
    const [link, setLink] = useState(null);
    const [isLinkClosed, setIsLinkClosed] = useState(false);
    const isStartedRef = useRef(false);

    const saveMutation = useMutation({
        mutationFn: (params) => socialAuthApi.saveContact(params, tokenRequestConfig(data.token)),
        onSuccess: (response) => {
            const saved = response.data.data;
            if (saved.result === 'link_required') return setLink(saved);

            return onDone(saved.user);
        },
        onError: () => onDone(data.user),
    });

    useEffect(() => {
        if (isNameNeeded || isStartedRef.current) return;
        isStartedRef.current = true;
        saveMutation.mutate({contact});
    // 화면을 열 때 한 번만 부른다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (link) {
        return <ContactRequiredModal isOpen={!isLinkClosed} initialLink={link} token={data.token} onClose={() => {
            setIsLinkClosed(true);
            onDone(data.user);
        }}/>;
    }

    if (!isNameNeeded) return <p aria-busy="true" className="px-[24px] pt-[80px] text-center text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">로그인하고 있어요</p>;

    const isBusy = saveMutation.isPending || saveMutation.isSuccess;
    const isDisabled = name === '' || isBusy;

    return (
        <CenterModal isOpen onClose={() => {}} dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={stateModalPanelClassName}>
            <StateModalHeading titleId={titleId} title="성함을 알려 주세요" gapClassName="gap-[8px]">인증한 번호를 저장해 다음부터 번호로도 로그인할 수 있어요.</StateModalHeading>
            <form onSubmit={handleSubmit(() => !isDisabled && saveMutation.mutate({contact, name}))} className="w-full">
                <NameField id="social-contact-name" label="성함" autoComplete="name" maxLength={50} registration={register('name')} onClear={() => setValue('name', '')}/>
                <div className={`mt-[16px] ${stateModalButtonRowClassName}`}>
                    <button type="button" onClick={() => onDone(data.user)} disabled={isBusy} className={`${modalButtonClassName} ${secondaryButtonClassName}`}>나중에</button>
                    <button type="submit" disabled={isDisabled} className={`${modalButtonClassName} ${isDisabled ? disabledPrimaryButtonClassName : modalPrimaryButtonClassName}`}>저장</button>
                </div>
            </form>
        </CenterModal>
    );
}
