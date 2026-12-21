'use client';

import {useEffect, useId} from "react";
import {useForm} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import {disabledPrimaryButtonClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import {modalBrandButtonClassName, modalButtonClassName, modalButtonRowClassName, stateModalTitleClassName} from "@/components/app/DoneModalParts";
import NameField from "@/components/app/NameField";
import useAuth from "@/hooks/useAuth";
import usersApi from "@/lib/api/usersApi";
import {NICKNAME_MAX_LENGTH} from "@/lib/util/constants";

const panelClassName = 'flex flex-col rounded-[var(--prot-shared-cornerradius-24,24px)] bg-[var(--prot-color-surface-default)] px-[22px] py-[21px] shadow-[0px_20px_50px_0px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none';

export default function NicknameEditModal({isOpen, onClose, nickname}) {
    const titleId = useId();
    const inputId = useId();
    const queryClient = useQueryClient();
    const {updateUser} = useAuth();
    const {register, setValue, setFocus, watch, reset, handleSubmit} = useForm({defaultValues: {nickname: nickname ?? ''}});
    const editingNickname = watch('nickname');

    useEffect(() => {
        if (!isOpen) return;

        reset({nickname: nickname ?? ''}, {keepFieldsRef: true});
        setFocus('nickname');
    }, [isOpen, nickname, reset, setFocus]);

    const updateMutation = useMutation({
        mutationFn: (form) => usersApi.update({nickname: form.nickname}),
        onSuccess: (response) => {
            updateUser(response.data.data);
            onClose();

            return queryClient.invalidateQueries({queryKey: ['mypage']});
        },
    });

    const clearNickname = () => {
        setValue('nickname', '');
        setFocus('nickname');
    };

    const trimmedNickname = editingNickname.trim();
    const isSubmitDisabled = trimmedNickname === '' || trimmedNickname === nickname || updateMutation.isPending;

    return (
        <CenterModal isOpen={isOpen} onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={panelClassName}>
            <form onSubmit={handleSubmit(form => updateMutation.mutate({nickname: form.nickname.trim()}))}>
                <h2 id={titleId} className={stateModalTitleClassName}>닉네임을 입력해주세요</h2>

                <NameField id={inputId} label="닉네임" autoComplete="nickname" maxLength={NICKNAME_MAX_LENGTH} registration={register('nickname')} onClear={clearNickname} isLabelHidden className="mt-[32px]"/>

                <div className={`mt-[18px] ${modalButtonRowClassName}`}>
                    <button type="button" onClick={onClose} className={`${modalButtonClassName} ${secondaryButtonClassName}`}>취소하기</button>
                    <button type="submit" disabled={isSubmitDisabled} className={`${modalButtonClassName} disabled:cursor-default ${isSubmitDisabled ? disabledPrimaryButtonClassName : modalBrandButtonClassName}`}>수정하기</button>
                </div>
            </form>
        </CenterModal>
    );
}
