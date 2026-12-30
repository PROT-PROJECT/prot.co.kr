import {useEffect, useRef, useState} from "react";
import {useMutation} from "@tanstack/react-query";
import contactVerificationsApi from "@/lib/api/contactVerificationsApi";
import useCountdown from "@/hooks/useCountdown";
import Regex from "@/lib/util/regex";
import {showConfirm} from "@/lib/util/dialog";
import {sanitizeContact} from "@/lib/util/utils";

// 인증번호 자리 수 (서버가 보내는 인증번호 100000 ~ 999999)
export const verificationCodeLength = 6;

// 입력을 다 채우면 다음 단계로 넘어가는 화면(autoAdvance)이 인증번호를 바로 보내는 휴대폰 번호 자리 수. 010 번호가 11자리다
//   10자리 번호(예전 011 등)는 한 자리를 더 넣을 수도 있어 바로 보내지 않고 아래 버튼으로 보낸다
const completeContactLength = 11;

// 인증번호 유효 시간(초). 백엔드 ContactVerification::CODE_TTL_MINUTES 3분, 회원가입 안내 "인증은 3분간 유효해요" (정해야할것 01-C)
const codeValidSeconds = 3 * 60;

// 로그인의 가입 정보 없음에서 회원가입으로 인증을 마친 번호를 넘기는 sessionStorage 키. 주소에 실으면 서버 요청 주소와 방문 기록에 번호가 남아서 주소로 넘기지 않는다
const handedOverContactKey = 'prot-verified-contact';

// 로그인 화면이 회원가입으로 가기 전에 인증을 마친 번호를 남긴다
export const handOverVerifiedContact = (contact) => sessionStorage.setItem(handedOverContactKey, contact);

// 가입 화면이 넘겨받은 번호를 읽고 지운다. 없으면 null (useContactVerification 의 onHandedOverContact)
const takeHandedOverContact = () => {
    const contact = sessionStorage.getItem(handedOverContactKey);
    sessionStorage.removeItem(handedOverContactKey);
    return contact;
};

/**
 * 회원앱, 트레이너앱 휴대폰 인증 (로그인, 회원가입). 아래 버튼의 단계를 맡는다
 *   인증번호 받기(POST /api/contact-verifications) → 인증번호 칸 → 확인(/verify) 뒤 submitMutation (로그인, 가입)
 *   트레이너앱은 같은 순서로 트레이너 인증 경로(/api/trainer/contact-verifications)를 부른다 (verificationApi)
 *   대표 웹(센터 가입 1단계, 비밀번호 찾기)도 대표 인증 경로(/api/owner/contact-verifications)로 같은 순서를 쓴다. 인증번호 받기는 휴대폰 칸 옆 버튼(sendCode)이고 아래 버튼은 확인 뒤 submitMutation 이다
 * 단계는 입력칸 번호로 정한다. 보낸 뒤나 확인한 뒤에 번호를 바꾸면 보내기 전 단계로 돌아간다
 * 확인을 마친 번호는 다시 확인하지 않는다. 가입, 로그인 요청이 실패해도 서버는 확인한 인증을 30분 동안 남겨 둔다 (VERIFIED_TTL_MINUTES)
 * 요청이 거절되면(403) 서버 문구가 알림으로 뜨고 단계는 그대로다. 요청이 많아 거절돼도 서버는 인증을 소비하지 않아서, 단계를 돌리면 남은 인증만 잃는다
 *   인증이 정말 만료됐으면 인증번호 칸의 재발송으로 다시 받는다 (확인한 뒤에도 인증번호 칸이 남는다)
 *   다만 로그인에서 넘겨받은 인증은 이 화면에서 확인한 것이 아니라 인증번호 칸이 없다. 거절되면 넘겨받은 인증을 버리고 인증번호 받기 단계로 돌린다 (넘겨받은 인증이 30분이 지나 서버에 없으면 다시 받을 길이 없어서)
 * @param {object} options
 * @param {string} options.contact 지금 입력칸의 휴대폰 번호 (숫자만)
 * @param {string} options.code 지금 인증번호 칸의 값
 * @param {function} options.onResetCode 인증번호를 다시 보낼 때 인증번호 칸을 비우는 함수
 * @param {object} options.submitMutation 인증을 마친 뒤 부를 요청 (useMutation 반환값. submit 에 넘긴 값으로 mutate 한다)
 * @param {object} options.verificationApi 인증번호 보내기(store), 확인(verify) API. 기본은 회원앱 경로 (트레이너앱은 trainerContactVerificationsApi)
 * @param {string|null} [options.initialVerifiedContact] 이 화면을 다시 열기 전에 확인을 마친 번호 (대표 웹 센터 가입 1단계: 계정 만들기에서 뒤로가기로 돌아왔을 때). 같은 번호면 다시 확인하지 않는다
 * @param {boolean} [options.autoAdvance] 로그인과 가입(회원, 트레이너)이 준다. 입력을 다 채우면 아래 버튼을 누르지 않아도 다음 단계로 넘어간다 (사용자 지시 12-07)
 *   휴대폰 번호를 11자리까지 넣으면 인증번호를 보내고, 인증번호 6자리를 넣으면 확인한 뒤 submitMutation 을 부른다
 *   가입은 성함, 필수 약관처럼 아래 버튼을 누를 수 있는 조건을 다 채웠을 때만 true 를 넘긴다. 휴대폰 번호나 인증번호를 다 넣는 순간 조건이 채워져 있어야 넘어가고, 조건을 나중에 채웠으면 아래 버튼으로 넘어간다
 *   보내기나 확인이 거절되면 알림이 뜨고 휴대폰 번호 칸이나 인증번호 칸에 머문다. 한 번 보낸 번호와 인증번호는 (버튼으로 보냈어도) 저절로 다시 보내지 않고, 고쳐서 다시 다 채우면 보낸다
 * @param {function} [options.getSubmitVariables] autoAdvance 로 submitMutation 을 부를 때 넘길 값을 돌려주는 함수 (가입은 폼 값). 없으면 값 없이 부른다 (로그인)
 * @param {function} [options.onHandedOverContact] 가입 화면만 준다. 로그인의 가입 정보 없음에서 넘겨받은 번호가 있으면 화면을 그린 뒤 이 함수로 휴대폰 칸을 채우고(번호, 숫자만), 그 번호를 확인한 번호로 둔다
 */
// 연결 끊김과 서버 오류를 알리는 창 (Figma 1836:24112, 24124, 1837:44835). 회원앱 로그인, 가입만 쓴다
const networkDialogs = {
    send: {title: '문자를 보내지 못했어요', description: '인터넷 연결을 확인한 뒤\n같은 번호로 다시 요청해 주세요.', cancelLabel: '번호 변경', confirmLabel: '다시 보내기'},
    verify: {title: '인증을 마치지 못했어요', description: '입력한 번호는 그대로 있어요.\n인터넷 연결을 확인한 뒤 다시 시도해 주세요.', cancelLabel: '돌아가기', confirmLabel: '다시 시도'},
    signUp: {title: '연결이 끊겼어요', description: '입력한 정보는 이 화면에 남아 있어요.\n연결을 확인하고 다시 시도해 주세요.', cancelLabel: '돌아가기', confirmLabel: '다시 시도'},
};

// 서버가 거절한 문구를 시안 창으로 바꾼다 (Figma 1836:24136, 1837:44811). 열쇠는 서버 문구 그대로다. 회원앱 로그인, 가입만 쓴다
const rejectionDialogs = {
    '잠시 후 다시 시도해주세요.': {title: '요청이 너무 많아요', description: '잠시 후 다시 요청해 주세요.\n문자 차단 설정도 확인해 주세요.', cancelLabel: '번호 변경', confirmLabel: '확인'},
    '입력 횟수를 초과했습니다. 인증번호를 다시 발송해주세요.': {title: '다시 인증해 주세요', description: '잘못된 번호를 여러 번 입력했어요.\n새 인증번호를 받아 다시 시도해 주세요.', cancelLabel: '번호 변경', confirmLabel: '인증번호 받기', isResend: true},
};

export default function useContactVerification({contact, code, onResetCode, submitMutation, verificationApi = contactVerificationsApi, submitDialog = null, onChangeContact, initialVerifiedContact = null, autoAdvance = false, getSubmitVariables, onHandedOverContact, onSendError, onVerifyError, onExpire}) {
    const [sentContact, setSentContact] = useState(null);
    const [verifiedContact, setVerifiedContact] = useState(initialVerifiedContact);
    // 로그인에서 넘겨받은 인증을 마친 번호 (onHandedOverContact)
    const [handedOverContact, setHandedOverContact] = useState(null);
    const {remainingSeconds, start: startCountdown} = useCountdown();
    // 마지막으로 보낸 휴대폰 번호와 확인을 보낸 인증번호 (버튼과 autoAdvance 모두). autoAdvance 가 거절된 값을 저절로 다시 보내지 않으려고 둔다
    const lastVariablesRef = useRef();
    const lastSentContactRef = useRef(null);
    const lastVerifiedCodeRef = useRef(null);

    const isVerified = verifiedContact !== null && verifiedContact === contact;
    // 이 화면에서 인증번호를 보냈는지. 확인한 뒤에도 인증번호 칸과 재발송이 남는다
    const hasSentCode = sentContact !== null && sentContact === contact;
    const isHandedOver = isVerified && handedOverContact === contact && !hasSentCode;
    // submitDialog 를 준 화면(회원앱)은 오류 화면 대신 창을 띄우고 같은 요청을 다시 보낼 수 있게 한다
    const requestConfig = submitDialog === null ? {} : {skipErrorPage: true, skipAlertMessages: Object.keys(rejectionDialogs)};
    const offerRetry = (error, kind, retry) => {
        if (submitDialog === null) return;
        const rejection = rejectionDialogs[error.response?.data?.message];
        if (rejection) {
            showConfirm(rejection).then(answer => {
                if (answer === false) onChangeContact?.();
                if (answer && rejection.isResend) sendCode();
            });
            return;
        }
        if (error.response && error.response.status < 500) return;
        showConfirm(networkDialogs[kind]).then(answer => {
            if (answer) retry();
            if (answer === false && kind === 'send') onChangeContact?.();
        });
    };

    // 같은 번호로 다시 보내면 서버가 앞서 보낸 인증번호와 확인한 인증을 새 인증번호로 바꾼다
    // 실패 창이 있는 화면은 기기가 끊긴 것을 알아도 멈추지 않고 보낸다
    const networkMode = submitDialog !== null || onSendError ? 'always' : 'online';
    // 화면을 나간 뒤에 실패하면 창을 띄우지 않는다
    const isMountedRef = useRef(true);
    useEffect(() => {
        isMountedRef.current = true;
        return () => { isMountedRef.current = false; };
    }, []);
    const sendMutation = useMutation({
        networkMode,
        // 대표 웹은 onSendError 로, 회원앱은 submitDialog 로 실패 창을 띄운다
        mutationFn: (sendingContact) => verificationApi.store({contact: sendingContact}, onSendError ? {skipAlert: true} : requestConfig),
        onError: (error, sendingContact) => {
            if (!isMountedRef.current) return;
            const retry = () => sendMutation.mutate(sendingContact);
            if (onSendError) onSendError(error, retry);
            else offerRetry(error, 'send', retry);
        },
        onSuccess: (response, sendingContact) => {
            setSentContact(sendingContact);
            setVerifiedContact(null);
            startCountdown(codeValidSeconds);
        },
    });

    // 틀린 번호, 만료, 입력 횟수 초과는 서버 문구가 알림으로 뜨고 인증번호 칸에 머문다
    const verifyMutation = useMutation({
        networkMode,
        mutationFn: ({contact: verifyingContact, code: verifyingCode}) => verificationApi.verify({contact: verifyingContact, code: verifyingCode}, onVerifyError ? {skipAlert: true} : requestConfig),
        onError: (error, variables) => {
            if (!isMountedRef.current) return;
            if (onVerifyError) onVerifyError(error, {resend: () => sendCode(), retry: () => verifyAndSubmit(lastVariablesRef.current)});
            else offerRetry(error, 'verify', () => verifyAndSubmit(lastVariablesRef.current));
        },
        onSuccess: (response, {contact: verifyingContact}) => setVerifiedContact(verifyingContact),
    });

    // 아래 버튼 문구가 인증번호 받기가 아니라 다음 단계(로그인, 가입하기)인지
    const isCodeStep = hasSentCode || isVerified;
    const isPending = sendMutation.isPending || verifyMutation.isPending || submitMutation.isPending;
    // 인증 쪽에서 아래 버튼을 누를 수 있는지 (가입의 성함, 약관은 쓰는 쪽이 본다)
    const canSubmit = isVerified
        || (hasSentCode ? code.length === verificationCodeLength && remainingSeconds > 0 : Regex.MOBILE.test(contact));

    const sendCode = () => {
        lastSentContactRef.current = contact;
        lastVerifiedCodeRef.current = null;
        onResetCode();
        sendMutation.mutate(contact);
    };

    const submitVerified = (variables) => {
        submitMutation.mutate(variables, {
            onError: (error) => {
                if (isHandedOver && error.response?.status === 403) setVerifiedContact(null);
                offerRetry(error, submitDialog, () => submitVerified(variables));
            },
        });
    };

    const verifyAndSubmit = (variables = getSubmitVariables?.()) => {
        lastVerifiedCodeRef.current = code;
        lastVariablesRef.current = variables;
        verifyMutation.mutate({contact, code}, {onSuccess: () => submitVerified(variables)});
    };

    // 아래 버튼. 단계에 맞춰 인증번호를 보내거나, 확인한 뒤 submitMutation 을 부른다. variables 는 submitMutation 에 넘길 값이다
    const submit = (variables) => {
        if (isVerified) {
            submitVerified(variables);
            return;
        }
        if (hasSentCode) {
            verifyAndSubmit(variables);
            return;
        }
        sendCode();
    };

    // 휴대폰 번호를 다 채우면 인증번호를 보낸다 (autoAdvance). 이 번호로 이미 보냈거나 확인했으면 보내지 않는다
    //   다른 요청이 도는 중에 번호를 다 채웠으면 그 요청이 끝난 뒤 보낸다. 한 번 보낸 번호는 거절돼도 저절로 다시 보내지 않는다
    useEffect(() => {
        if (!autoAdvance || contact.length !== completeContactLength || isCodeStep || isPending || lastSentContactRef.current === contact) return;
        sendCode();
    // 번호와 요청 상태가 바뀔 때만 본다. 가입의 성함, 약관을 나중에 채웠을 때는 넘어가지 않는다 (autoAdvance 는 보지 않는다)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [contact, isPending]);

    // 인증번호를 다 채우면 확인하고 submitMutation 을 부른다 (autoAdvance). 아래 버튼을 누를 수 있을 때(인증번호 6자리, 남은 시간)만 보낸다
    //   다른 요청이 도는 중에 다 채웠으면 그 요청이 끝난 뒤 보낸다. 한 번 확인을 보낸 인증번호는 틀려도 저절로 다시 보내지 않는다
    useEffect(() => {
        if (!autoAdvance || !hasSentCode || isVerified || !canSubmit || isPending || lastVerifiedCodeRef.current === code) return;
        submit(getSubmitVariables?.());
    // 인증번호와 요청 상태가 바뀔 때만 본다. 가입의 성함, 약관을 나중에 채웠을 때는 넘어가지 않는다 (autoAdvance 는 보지 않는다)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [code, isPending]);

    // 가입 화면은 로그인의 가입 정보 없음에서 넘겨받은 번호로 시작해 인증번호를 다시 받지 않는다 (서버가 로그인에서 인증을 소비하지 않는다)
    // sessionStorage 는 화면을 그린 뒤에만 읽을 수 있다
    useEffect(() => {
        if (!onHandedOverContact) return;
        const takenContact = takeHandedOverContact();
        if (!takenContact) return;

        const acceptedContact = sanitizeContact(takenContact);
        onHandedOverContact(acceptedContact);
        // 넘겨받은 인증이 가입에서 거절되면 확인한 번호가 지워지는데, 그때 이 번호로 인증번호를 저절로 보내지 않게 보낸 번호로 둔다 (다시 받을 때는 아래 버튼)
        lastSentContactRef.current = acceptedContact;
        setHandedOverContact(acceptedContact);
        setVerifiedContact(acceptedContact);
    // 화면을 열 때 한 번만 읽는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // 인증 시간이 끝나면 다시 받을지 묻는다 (onExpire 를 준 화면만)
    const isExpired = hasSentCode && !isVerified && remainingSeconds === 0;
    useEffect(() => {
        if (isExpired) onExpire?.(sendCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isExpired]);

    return {
        hasSentCode,
        isVerified,
        isCodeStep,
        isPending,
        canSubmit,
        remainingSeconds,
        isSending: sendMutation.isPending,
        sendCode,
        submit,
    };
}
