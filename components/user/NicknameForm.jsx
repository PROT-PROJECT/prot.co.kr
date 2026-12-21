'use client';

import {useRouter} from "next/navigation";
import {useForm} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import NameField from "@/components/app/NameField";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import useAuth from "@/hooks/useAuth";
import usersApi from "@/lib/api/usersApi";
import {NICKNAME_MAX_LENGTH} from "@/lib/util/constants";
import {getSignedInPath} from "@/lib/util/utils";

const defaultValues = {nickname: ''};

export default function NicknameForm() {
    const {register, setValue, setFocus, watch, handleSubmit} = useForm({defaultValues});
    const nickname = watch('nickname');
    const {updateUser} = useAuth();
    const router = useRouter();

    const updateMutation = useMutation({
        mutationFn: (form) => usersApi.update({nickname: form.nickname}),
        onSuccess: (response) => {
            const user = response.data.data;
            updateUser(user);
            router.replace(getSignedInPath(user));
        },
    });

    const isDisabled = nickname.trim() === '' || updateMutation.isPending || updateMutation.isSuccess;

    const clearNickname = () => {
        setValue('nickname', '');
        setFocus('nickname');
    };

    return (
        <form onSubmit={handleSubmit(form => updateMutation.mutate(form))}>
            <NameField id="sign-up-nickname" label="닉네임" autoComplete="nickname" maxLength={NICKNAME_MAX_LENGTH} registration={register('nickname')} onClear={clearNickname} className="mt-[34px] mr-[8px]"/>

            <div className={`px-[var(--prot-shared-paddingleft-20,20px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[calc(var(--prot-shared-paddingbottom-24,24px)+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <button type="submit" disabled={isDisabled} className={`h-[52px] w-full ${isDisabled ? disabledPrimaryButtonClassName : primaryButtonClassName} ${labelClassName}`}>
                    프로티 시작하기
                </button>
            </div>
        </form>
    );
}
