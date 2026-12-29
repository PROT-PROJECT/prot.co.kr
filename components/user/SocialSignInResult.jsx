'use client';

import {useEffect, useId, useRef, useState} from "react";
import Link from "next/link";
import Cookies from "js-cookie";
import {useRouter} from "next/navigation";
import {useForm} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import {StateModalHeading, modalButtonClassName, modalPrimaryButtonClassName, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {AccountRestoreModal} from "@/components/app/SignInResultModals";
import SignUpAgreements from "@/components/app/SignUpAgreements";
import {disabledPrimaryButtonClassName, primaryButtonClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import {agreements} from "@/components/user/SignUpForm";
import useAuth from "@/hooks/useAuth";
import socialAuthApi from "@/lib/api/socialAuthApi";
import {LAST_PROVIDER_KEY, getRedirectUri, startSocialLogin, takeSocialRequest} from "@/lib/util/socialLogin";
import {getLoginPath, getSignedInPath} from "@/lib/util/utils";

// 카카오, Apple 에서 돌아온 화면. 서버가 로그인시키거나, 처음이면 약관 동의를 받고 계정을 만든다
// 실패 모달은 Figma 로그인 / 간편 인증 실패. 동의 화면은 시안이 없어 가입 화면의 동의 카드를 쓴다
const textClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const LINK_SETTINGS_PATH = '/mypage/social-login';

const failedMessage = '다시 시도하거나 휴대폰 번호로 로그인해 주세요.';

const readReturnedValues = (provider) => {
    if (provider === 'apple') {
        const data = JSON.parse(Cookies.get('prot_apple_login') ?? '{}');
        Cookies.remove('prot_apple_login', {path: '/sign-in'});
        return data;
    }
    const query = new URLSearchParams(window.location.search);
    return {code: query.get('code'), state: query.get('state')};
};

export default function SocialSignInResult({provider}) {
    const {login} = useAuth();
    const titleId = useId();
    const [signupTicket, setSignupTicket] = useState(null);
    // 실패 모달에 띄울 문구. 서버 문구(정지된 계정 등)가 있으면 그대로 보여 준다. null 이면 실패하지 않은 것
    const [failure, setFailure] = useState(null);
    const [isLeaving, setIsLeaving] = useState(false);
    // 탈퇴한 계정 {restore_ticket, withdrawn_user}. 번호 없는 계정도 있어 번호가 아니라 티켓으로 복구한다
    const [withdrawn, setWithdrawn] = useState(null);
    const router = useRouter();
    const isStartedRef = useRef(false);
    // 마이에서 계정을 잇다가 돌아온 것인지
    const [isLinking, setIsLinking] = useState(false);
    const {register, setValue, watch, handleSubmit} = useForm({defaultValues: {agrees: {age: false, terms: false, privacy: false, marketing: false}}});
    const agrees = watch('agrees');

    const enter = (data, isNew = false) => {
        setIsLeaving(true);
        localStorage.setItem(LAST_PROVIDER_KEY, provider);
        return login(data.user, data.token, isNew ? '/sign-up/nickname' : getSignedInPath(data.user, null), {replace: true});
    };

    const restoreMutation = useMutation({
        mutationFn: () => socialAuthApi.restore({restore_ticket: withdrawn.restore_ticket}),
        onSuccess: (response) => enter(response.data.data),
    });

    const signInMutation = useMutation({
        mutationFn: (params) => socialAuthApi.signIn(provider, params, {skipAlert: true}),
        onSuccess: (response) => {
            const data = response.data.data;

            if (data.result === 'agree_required') return setSignupTicket(data.signup_ticket);
            if (data.result === 'withdrawn') return setWithdrawn(data);
            if (data.result !== 'signed_in') return setFailure(failedMessage);

            return enter(data, data.is_new);
        },
        onError: (error) => setFailure(error.response?.data?.message ?? failedMessage),
    });

    const linkMutation = useMutation({
        mutationFn: (params) => socialAuthApi.link(provider, params, {skipAlert: true}),
        onSuccess: () => router.replace(LINK_SETTINGS_PATH),
        onError: (error) => setFailure(error.response?.data?.message ?? '잠시 후 다시 시도해 주세요.'),
    });

    // 인가 코드는 한 번만 쓸 수 있다
    useEffect(() => {
        if (isStartedRef.current) return;
        isStartedRef.current = true;

        const {code, state, name} = readReturnedValues(provider);
        const saved = takeSocialRequest(provider, state);
        // 로그인 첫 화면에서 받은 redirect 를 이 주소에 다시 싣는다. 로그인 뒤 이동(useAuth.login 이 외부 주소를 거른다), 재시도, 다른 방법으로 로그인이 이어받는다
        if (saved?.redirect) window.history.replaceState(null, '', `?redirect=${encodeURIComponent(saved.redirect)}`);
        if (!code || !saved) {
            setFailure(failedMessage);
            return;
        }
        const params = {code, redirect_uri: getRedirectUri(provider), ...(provider === 'apple' ? {nonce: saved.nonce} : {})};
        if (saved.link) {
            setIsLinking(true);
            linkMutation.mutate(params);
            return;
        }
        signInMutation.mutate({...params, ...(provider === 'apple' && name ? {name} : {})});
    // 화면을 열 때 한 번만 부른다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (failure !== null) {
        return (
            <CenterModal isOpen onClose={() => {}} dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={stateModalPanelClassName}>
                <StateModalHeading titleId={titleId} title={isLinking ? '계정을 연결하지 못했어요' : '인증을 마치지 못했어요'} gapClassName="gap-[8px]">{failure}</StateModalHeading>
                <div className={stateModalButtonRowClassName}>
                    <Link href={isLinking ? LINK_SETTINGS_PATH : getLoginPath()} replace className={`${modalButtonClassName} ${secondaryButtonClassName}`}>{isLinking ? '돌아가기' : '다른 방법으로 로그인'}</Link>
                    <button type="button" onClick={() => startSocialLogin(provider, {link: isLinking})} className={`${modalButtonClassName} ${modalPrimaryButtonClassName}`}>재시도</button>
                </div>
            </CenterModal>
        );
    }

    if (withdrawn) {
        return <AccountRestoreModal isOpen onClose={() => router.replace(getLoginPath())} withdrawnUser={withdrawn.withdrawn_user} onRestore={() => restoreMutation.mutate()} isRestoring={restoreMutation.isPending || isLeaving}/>;
    }

    if (!signupTicket) return <p aria-busy="true" className={`px-[24px] pt-[80px] text-center ${textClassName}`}>{isLinking ? '계정을 연결하고 있어요' : '로그인하고 있어요'}</p>;

    const isDisabled = agreements.some(agreement => agreement.isRequired && !agrees[agreement.key]) || signInMutation.isPending || isLeaving;

    return (
        <form onSubmit={handleSubmit(form => signInMutation.mutate({signup_ticket: signupTicket, agrees: form.agrees}))} className="px-[24px] pt-[40px]">
            <h1 className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">약관에 동의해 주세요</h1>
            <SignUpAgreements agreements={agreements} register={register} setValue={setValue} agrees={agrees}/>
            <button type="submit" disabled={isDisabled} className={`mt-[24px] h-[52px] w-full ${isDisabled ? disabledPrimaryButtonClassName : `cursor-pointer ${primaryButtonClassName}`}`}>가입하기</button>
        </form>
    );
}
