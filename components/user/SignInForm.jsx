'use client';

import {useState} from "react";
import {useForm} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import ContactField from "@/components/app/ContactField";
import InfoCard from "@/components/app/InfoCard";
import VerificationCodeButton from "@/components/app/VerificationCodeButton";
import VerificationCodeField from "@/components/app/VerificationCodeField";
import {AccountRestoreModal, NotRegisteredModal} from "@/components/app/SignInResultModals";
import useAuth from "@/hooks/useAuth";
import useContactVerification from "@/hooks/useContactVerification";
import authApi from "@/lib/api/authApi";
import {showConfirm} from "@/lib/util/dialog";
import {SIGN_IN_NOT_REGISTERED, SIGN_IN_SIGNED_IN} from "@/lib/util/constants";
import {LAST_PROVIDER_KEY, SOCIAL_PROVIDERS} from "@/lib/util/socialLogin";
import {getSafeRedirectPath, getSignedInPath} from "@/lib/util/utils";

// 로그인 휴대폰 번호 입력과 인증. Figma 로그인 · 기존 회원 프레임(1:4790), 다크(31:21582) 기준
// 입력칸은 비어 있는 상태로 시작한다. Figma 에 그려진 번호는 입력 예시라 초기값으로 넣지 않는다
// 휴대폰 번호 칸, 안내 카드, 아래 버튼은 회원가입(SignUpForm)과 같은 Figma 부품이라 같은 컴포넌트를 쓴다
// 아래 버튼: 인증번호 받기(POST /api/contact-verifications) → 인증번호 칸이 나오고 로그인(/verify 뒤 POST /api/sign-in). 단계는 useContactVerification 이 맡는다
// 휴대폰 번호를 11자리까지 넣으면 인증번호를 바로 보내고, 인증번호 6자리를 넣으면 바로 로그인한다. 아래 버튼도 그대로 누를 수 있다 (autoAdvance, 사용자 지시 12-07)
// 로그인 결과 (01-B): 로그인이면 센터가 없는 회원은 센터 선택, 있으면 홈(로그인 전에 보던 화면). 가입 정보 없음, 탈퇴한 계정은 모달을 띄운다
// 퍼블리싱 결정의 "인증번호 받기는 센터 선택으로 간다" 는 API 연동 전 처리라 로그인 결과로 바꿨다

const defaultValues = {
    contact: '',
    code: '',
};

export default function SignInForm() {
    const {control, setValue, setFocus, watch, resetField, handleSubmit} = useForm({defaultValues});
    const contact = watch('contact');
    const code = watch('code');
    const {login} = useAuth();

    const [isNotRegisteredOpen, setIsNotRegisteredOpen] = useState(false);
    // 가입 정보 없음일 때 권할, 이 기기에서 로그인한 적 있는 간편 로그인
    const [socialProvider, setSocialProvider] = useState(null);
    // 탈퇴한 계정 모달. 닫는 전환 동안 카드가 남게 탈퇴한 계정 값은 지우지 않는다
    const [isRestoreOpen, setIsRestoreOpen] = useState(false);
    const [withdrawnUser, setWithdrawnUser] = useState(null);
    // 로그인하고 다음 화면으로 넘어가는 중인지. useAuth.login 은 조금 기다린 뒤 이동해서, 그동안 버튼을 다시 누르면 이미 쓴 인증으로 다시 부르게 된다
    const [isLeaving, setIsLeaving] = useState(false);

    const signIn = (user, token) => {
        setIsLeaving(true);
        return login(user, token, getSignedInPath(user, null), {replace: true});
    };

    const signInMutation = useMutation({
        mutationFn: () => authApi.signIn({contact}, {skipErrorPage: true}),
        networkMode: 'always',
        onSuccess: (response) => {
            const signInData = response.data.data;

            if (signInData.result === SIGN_IN_SIGNED_IN) return signIn(signInData.user, signInData.token);

            if (signInData.result === SIGN_IN_NOT_REGISTERED) {
                const lastProvider = localStorage.getItem(LAST_PROVIDER_KEY);
                setSocialProvider(SOCIAL_PROVIDERS[lastProvider]?.clientId ? lastProvider : null);
                setIsNotRegisteredOpen(true);
                return;
            }
            setWithdrawnUser({...signInData.withdrawn_user, restorable_until: signInData.restorable_until});
            setIsRestoreOpen(true);
        },
    });

    // 복구할 수 없는 계정, 요청이 많아 거절된 경우는 서버 문구가 알림으로 뜨고 모달에 머문다. 복구 완료, 실패 창은 Figma 1836:24160, 24172
    const restoreMutation = useMutation({
        mutationFn: () => authApi.restore({contact}, {skipErrorPage: true}),
        networkMode: 'always',
        onSuccess: async (response) => {
            const {user, token} = response.data.data;
            setIsLeaving(true);
            // signIn 이 실제로 가는 화면 (센터가 없으면 센터 선택, 있으면 로그인 전에 보던 화면이나 홈)
            const isHome = (getSignedInPath(user, null) ?? getSafeRedirectPath(new URLSearchParams(window.location.search).get('redirect'), '/home')) === '/home';
            await showConfirm({
                title: '계정을 복구했어요',
                description: isHome ? '기존 계정으로 로그인했어요.\n홈에서 센터 정보를 확인해 주세요.' : '기존 계정으로 로그인했어요.',
                confirmLabel: isHome ? '홈으로' : '확인',
                cancelLabel: null,
            });
            signIn(user, token);
        },
        onError: (error) => {
            if (error.response && error.response.status < 500) return;
            showConfirm({title: '계정을 복구하지 못했어요', description: '연결 상태를 확인하고 다시 시도해 주세요.', cancelLabel: '돌아가기', confirmLabel: '다시 시도'})
                .then(isRetry => isRetry && restoreMutation.mutate());
        },
    });

    const verification = useContactVerification({contact, code, submitDialog: 'verify', onChangeContact: () => clearContact(), onResetCode: () => resetField('code'), submitMutation: signInMutation, autoAdvance: true});

    const clearContact = () => {
        setValue('contact', '');
        setFocus('contact');
    };

    return (
        <form onSubmit={handleSubmit(() => verification.submit())}>
            <ContactField id="sign-in-contact" control={control} name="contact" onClear={clearContact} className="mt-[32px]"/>

            {verification.hasSentCode && (
                <VerificationCodeField id="sign-in-code" control={control} name="code" remainingSeconds={verification.remainingSeconds} isVerified={verification.isVerified} onResend={verification.sendCode} isResending={verification.isSending} className="mt-[14px]"/>
            )}

            {/* Figma 의 아래 여백 20px 은 페이지 아래 여백에 합쳤다 */}
            <InfoCard variant="signIn" className="mt-[14px]">
                받지 못한 경우 통신사 차단 설정을 확인해주세요.
            </InfoCard>

            <VerificationCodeButton disabled={!verification.canSubmit || verification.isPending || restoreMutation.isPending || isLeaving}>
                {verification.isCodeStep ? '로그인' : '인증번호 받기'}
            </VerificationCodeButton>

            <NotRegisteredModal isOpen={isNotRegisteredOpen} onClose={() => setIsNotRegisteredOpen(false)} contact={contact} socialProvider={socialProvider}/>
            <AccountRestoreModal closeLabel="돌아가기" restoreLabel="계정 복구하기" isOpen={isRestoreOpen} onClose={() => setIsRestoreOpen(false)} withdrawnUser={withdrawnUser} onRestore={() => restoreMutation.mutate()} isRestoring={restoreMutation.isPending || isLeaving}/>
        </form>
    );
}
