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

// 마이 닉네임 수정 모달. Figma 수정본 닉네임 수정 모달(1:5685), 다크(31:26026) 342x252 기준. 수정본은 제목이 Title SemiBold 다 (버튼은 그대로)
// Figma 에는 연필에서 띄우는 연결이 없지만 사용자 지시(11-21, 정해야할것 정책-2)로 마이 닉네임 옆 연필이 띄운다. 딤과 전환은 다른 가운데 모달과 같다 (검정 65%, 누르면 닫힘)
// 수정하기는 PATCH /api/users/me (nickname). 닉네임은 언제든 바꿀 수 있다 (닉네임 수정 주기 제한 없음, 확정된 것 정책-2, 사용자 지시 12-05)
//   그래서 Figma 부제 '닉네임 수정 후 일주일 뒤에 바꿀 수 있어요' 는 사실과 달라 그리지 않고, 입력칸은 제목 아래 32px(Figma 부제 아래 간격)에 둔다
// 입력칸은 지금 닉네임으로 시작한다 (Figma 의 이름과 커서는 입력 예시다). 비었거나 지금 닉네임과 같으면 수정하기를 누를 수 없다
// isOpen: 열림 여부, onClose: 닫기, nickname: 지금 닉네임 (없으면 null)

const panelClassName = 'flex flex-col rounded-[var(--prot-shared-cornerradius-24,24px)] bg-[var(--prot-color-surface-default)] px-[22px] py-[21px] shadow-[0px_20px_50px_0px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none';

export default function NicknameEditModal({isOpen, onClose, nickname}) {
    const titleId = useId();
    const inputId = useId();
    const queryClient = useQueryClient();
    const {updateUser} = useAuth();
    const {register, setValue, setFocus, watch, reset, handleSubmit} = useForm({defaultValues: {nickname: nickname ?? ''}});
    const editingNickname = watch('nickname');

    // 열 때마다 지금 닉네임으로 다시 채우고 입력칸에 초점을 둔다 (Figma 는 입력 중인 칸으로 그렸다)
    // reset 은 기본으로 입력칸 참조를 비워 바로 뒤 setFocus 가 아무것도 하지 않아서 참조를 남긴다 (keepFieldsRef)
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
