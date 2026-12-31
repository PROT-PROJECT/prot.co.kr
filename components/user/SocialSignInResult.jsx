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
import TrainerDialog from "@/components/trainer/TrainerDialog";
import {disabledPrimaryButtonClassName, labelClassName, primaryButtonClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import {agreements} from "@/components/user/SignUpForm";
import SocialContactSave from "@/components/user/SocialContactSave";
import useAuth from "@/hooks/useAuth";
import socialAuthApi from "@/lib/api/socialAuthApi";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";
import {AUTH_GUARDS, SIGN_IN_SIGNED_IN} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";
import {clearPendingLink, savePendingLink} from "@/lib/util/socialLink";
import {LAST_PROVIDER_KEY, SOCIAL_PROVIDERS, getRedirectUri, isTrainerState, startSocialLogin, takeSocialRequest} from "@/lib/util/socialLogin";
import {getLoginPath, getSignedInPath} from "@/lib/util/utils";

// 카카오, Apple 에서 돌아온 화면. 서버가 로그인시키거나, 처음이면 약관 동의를 받고 계정을 만든다. 트레이너앱의 요청도 이 주소로 돌아온다
// 실패 모달은 Figma 로그인 / 간편 인증 실패. 동의 화면은 시안이 없어 가입 화면의 동의 카드를 쓴다
const textClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const LINK_SETTINGS_PATH = '/mypage/social-login';
const TRAINER_SIGN_IN_PATH = '/trainer/sign-in';

const failedMessage = '다시 시도하거나 휴대폰 번호로 로그인해 주세요.';

const readReturnedValues = (provider) => {
    const query = new URLSearchParams(window.location.search);
    if (provider === 'apple') {
        const data = JSON.parse(Cookies.get('prot_apple_login') ?? '{}');
        Cookies.remove('prot_apple_login', {path: '/sign-in'});
        // 새로고침하면 쿠키가 없어, 주소에 남겨 둔 state 로 트레이너앱인지 안다
        return {state: query.get('state'), ...data};
    }
    return {code: query.get('code'), state: query.get('state')};
};

const getTrainerPath = (path) => {
    const redirect = new URLSearchParams(window.location.search).get('redirect');
    return redirect ? `${path}?redirect=${encodeURIComponent(redirect)}` : path;
};

export default function SocialSignInResult({provider}) {
    const {login} = useAuth();
    const {login: loginTrainer} = useAuth('trainer');
    // 번호 로그인의 '가입된 정보가 없어요' 에서 온 경우 인증한 번호
    const contactRef = useRef(null);
    // 그 번호를 계정에 저장하는 단계 {contact, data, isNew}
    const [saving, setSaving] = useState(null);
    // 트레이너앱에서 보낸 요청인지
    const [isTrainer, setIsTrainer] = useState(false);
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
    const {register, setValue, watch, handleSubmit} = useForm({defaultValues: {agrees: {age: false, terms: false, privacy: false, marketing: false, location: false}}});
    const agrees = watch('agrees');

    const finish = (user, token, isNew) => login(user, token, isNew ? '/sign-up/nickname' : getSignedInPath(user, null), {replace: true, provider});

    const enter = async (data, isNew = false) => {
        setIsLeaving(true);
        localStorage.setItem(LAST_PROVIDER_KEY, provider);
        // 서버가 같은 이메일(번호)의 기존 계정에 이은 경우
        if (data.auto_linked) {
            const {name} = SOCIAL_PROVIDERS[provider];
            await showAlert({title: `쓰던 계정에 ${name} 로그인을 연결했어요`, description: `다음부터 ${name}로도 이 계정에 로그인돼요.`});
        }
        const contact = contactRef.current;
        contactRef.current = null;
        if (contact && !data.user.contact) return setSaving({contact, data, isNew});
        return finish(data.user, data.token, isNew);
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

    // 트레이너는 이어 둔 계정이면 로그인하고, 아니면 번호로 로그인(가입)한 뒤에 잇는다
    const trainerSignInMutation = useMutation({
        mutationFn: (params) => trainerAuthApi.socialSignIn(provider, params, {skipAlert: true, skipRedirect: true}),
        onSuccess: (response) => {
            const data = response.data.data;

            if (data.result === SIGN_IN_SIGNED_IN) {
                localStorage.setItem(LAST_PROVIDER_KEY, provider);
                return loginTrainer(data.trainer, data.token, null, {replace: true, provider});
            }
            if (data.result !== 'link_required') return setFailure(failedMessage);

            savePendingLink('trainer', provider, data.link_ticket);
            router.replace(getTrainerPath(TRAINER_SIGN_IN_PATH));
        },
        onError: (error) => setFailure(error.response?.data?.message ?? failedMessage),
    });

    // 인가 코드는 한 번만 쓸 수 있다
    useEffect(() => {
        if (isStartedRef.current) return;
        isStartedRef.current = true;

        const {code, state, name} = readReturnedValues(provider);
        const saved = takeSocialRequest(provider, state);
        const fromTrainer = isTrainerState(state);
        setIsTrainer(fromTrainer);
        contactRef.current = saved?.contact ?? null;
        // 로그인 첫 화면에서 받은 redirect 를 이 주소에 다시 싣는다. 로그인 뒤 이동(useAuth.login 이 외부 주소를 거른다), 재시도, 다른 방법으로 로그인이 이어받는다
        // 트레이너는 state 도 남겨, 새로고침해도 트레이너 로그인으로 돌아간다
        const kept = new URLSearchParams({...(fromTrainer ? {state} : {}), ...(saved?.redirect ? {redirect: saved.redirect} : {})});
        // URLSearchParams.size 는 iOS 17 부터라 쓰지 않는다 (앱은 16.4 부터)
        if (kept.toString() !== '') window.history.replaceState(null, '', `?${kept}`);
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
        const signInParams = {...params, ...(provider === 'apple' && name ? {name} : {})};
        (fromTrainer ? trainerSignInMutation : signInMutation).mutate(signInParams);
    // 화면을 열 때 한 번만 부른다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (saving) return <SocialContactSave contact={saving.contact} data={saving.data} onDone={(user) => finish(user, saving.data.token, saving.isNew)}/>;

    // 트레이너 시안 '로그인 / 본인 확인 실패'는 버튼을 위아래로 둔다
    if (failure !== null && isTrainer && !isLinking) {
        return <TrainerDialog isOpen onClose={() => {}} dialog={{
            title: '인증을 마치지 못했어요',
            description: failure === failedMessage ? '잠시 후 다시 시도하거나 휴대전화 번호로\n로그인할 수 있어요.' : failure,
            confirmLabel: '다시 시도',
            cancelLabel: '다른 방법으로 로그인',
            onConfirm: () => startSocialLogin(provider, {trainer: true, contact: contactRef.current}),
            onCancel: () => router.replace(getTrainerPath(AUTH_GUARDS.trainer.loginPath)),
        }}/>;
    }

    if (failure !== null) {
        return (
            <CenterModal isOpen onClose={() => {}} dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={stateModalPanelClassName}>
                <StateModalHeading titleId={titleId} title={isLinking ? '계정을 연결하지 못했어요' : '인증을 마치지 못했어요'} gapClassName="gap-[8px]">{failure}</StateModalHeading>
                <div className={stateModalButtonRowClassName}>
                    <Link href={isLinking ? LINK_SETTINGS_PATH : isTrainer ? getTrainerPath(AUTH_GUARDS.trainer.loginPath) : getLoginPath()} replace className={`${modalButtonClassName} ${secondaryButtonClassName}`}>{isLinking ? '돌아가기' : '다른 방법으로 로그인'}</Link>
                    <button type="button" onClick={() => startSocialLogin(provider, {link: isLinking, trainer: isTrainer, contact: contactRef.current})} className={`${modalButtonClassName} ${modalPrimaryButtonClassName}`}>재시도</button>
                </div>
            </CenterModal>
        );
    }

    if (withdrawn) {
        return <AccountRestoreModal closeLabel="돌아가기" restoreLabel="계정 복구하기" isOpen onClose={() => router.replace(getLoginPath())} withdrawnUser={{...withdrawn.withdrawn_user, restorable_until: withdrawn.restorable_until}} onRestore={() => restoreMutation.mutate()} isRestoring={restoreMutation.isPending || isLeaving}/>;
    }

    if (!signupTicket) return <p aria-busy="true" className={`px-[24px] pt-[80px] text-center ${textClassName}`}>{isLinking ? '계정을 연결하고 있어요' : '로그인하고 있어요'}</p>;

    const isDisabled = agreements.some(agreement => agreement.isRequired && !agrees[agreement.key]) || signInMutation.isPending || isLeaving;

    return (
        <form onSubmit={handleSubmit(form => {
            // 새 계정을 고르면 남아 있던 연결은 버린다
            clearPendingLink('api');
            signInMutation.mutate({signup_ticket: signupTicket, agrees: form.agrees});
        })} className="px-[24px] pt-[40px]">
            <h1 className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">약관에 동의해 주세요</h1>
            <SignUpAgreements agreements={agreements} register={register} setValue={setValue} agrees={agrees} allLabel="전체 동의 (선택 항목 포함)"/>
            <button type="submit" disabled={isDisabled} className={`mt-[24px] h-[52px] w-full ${isDisabled ? disabledPrimaryButtonClassName : `cursor-pointer ${primaryButtonClassName}`}`}>가입하기</button>
            {/* 다른 방법으로 이미 가입한 회원. 쓰던 방법으로 로그인하면 지금 계정을 거기에 잇는다. 시안이 없는 예비 버튼이다 */}
            <button type="button" disabled={signInMutation.isPending || isLeaving} onClick={() => {
                savePendingLink('api', provider, signupTicket);
                router.replace(getLoginPath());
            }} className={`mt-[10px] h-[52px] w-full ${secondaryButtonClassName} ${labelClassName}`}>이미 쓰던 계정이 있어요</button>
        </form>
    );
}
