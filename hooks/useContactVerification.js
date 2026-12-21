import {useEffect, useRef, useState} from "react";
import {useMutation} from "@tanstack/react-query";
import contactVerificationsApi from "@/lib/api/contactVerificationsApi";
import useCountdown from "@/hooks/useCountdown";
import Regex from "@/lib/util/regex";
import {sanitizeContact} from "@/lib/util/utils";

export const verificationCodeLength = 6;

const completeContactLength = 11;

const codeValidSeconds = 3 * 60;

const handedOverContactKey = 'prot-verified-contact';

export const handOverVerifiedContact = (contact) => sessionStorage.setItem(handedOverContactKey, contact);

const takeHandedOverContact = () => {
    const contact = sessionStorage.getItem(handedOverContactKey);
    sessionStorage.removeItem(handedOverContactKey);
    return contact;
};

export default function useContactVerification({contact, code, onResetCode, submitMutation, verificationApi = contactVerificationsApi, initialVerifiedContact = null, autoAdvance = false, getSubmitVariables, onHandedOverContact}) {
    const [sentContact, setSentContact] = useState(null);
    const [verifiedContact, setVerifiedContact] = useState(initialVerifiedContact);
    const [handedOverContact, setHandedOverContact] = useState(null);
    const {remainingSeconds, start: startCountdown} = useCountdown();
    const lastSentContactRef = useRef(null);
    const lastVerifiedCodeRef = useRef(null);

    const isVerified = verifiedContact !== null && verifiedContact === contact;
    const hasSentCode = sentContact !== null && sentContact === contact;
    const isHandedOver = isVerified && handedOverContact === contact && !hasSentCode;

    const sendMutation = useMutation({
        mutationFn: (sendingContact) => verificationApi.store({contact: sendingContact}),
        onSuccess: (response, sendingContact) => {
            setSentContact(sendingContact);
            setVerifiedContact(null);
            startCountdown(codeValidSeconds);
        },
    });

    const verifyMutation = useMutation({
        mutationFn: ({contact: verifyingContact, code: verifyingCode}) => verificationApi.verify({contact: verifyingContact, code: verifyingCode}),
        onSuccess: (response, {contact: verifyingContact}) => setVerifiedContact(verifyingContact),
    });

    const isCodeStep = hasSentCode || isVerified;
    const isPending = sendMutation.isPending || verifyMutation.isPending || submitMutation.isPending;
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
            },
        });
    };

    const submit = (variables) => {
        if (isVerified) {
            submitVerified(variables);
            return;
        }
        if (hasSentCode) {
            lastVerifiedCodeRef.current = code;
            verifyMutation.mutate({contact, code}, {onSuccess: () => submitVerified(variables)});
            return;
        }
        sendCode();
    };

    useEffect(() => {
        if (!autoAdvance || contact.length !== completeContactLength || isCodeStep || isPending || lastSentContactRef.current === contact) return;
        sendCode();
    }, [contact, isPending]);

    useEffect(() => {
        if (!autoAdvance || !hasSentCode || isVerified || !canSubmit || isPending || lastVerifiedCodeRef.current === code) return;
        submit(getSubmitVariables?.());
    }, [code, isPending]);

    useEffect(() => {
        if (!onHandedOverContact) return;
        const takenContact = takeHandedOverContact();
        if (!takenContact) return;

        const acceptedContact = sanitizeContact(takenContact);
        onHandedOverContact(acceptedContact);
        lastSentContactRef.current = acceptedContact;
        setHandedOverContact(acceptedContact);
        setVerifiedContact(acceptedContact);
    }, []);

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
