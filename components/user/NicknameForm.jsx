'use client';

import {useRouter} from "next/navigation";
import {useForm} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import NameField from "@/components/app/NameField";
import InfoCard from "@/components/app/InfoCard";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import useAuth from "@/hooks/useAuth";
import usersApi from "@/lib/api/usersApi";
import {NICKNAME_MAX_LENGTH} from "@/lib/util/constants";
import {getSignedInPath} from "@/lib/util/utils";

// 가입 흐름 닉네임 입력과 프로티 시작하기 버튼. Figma 닉네임작성(1:4195), 다크(31:21888) 기준
// 입력칸은 비어 있는 상태로 시작한다. Figma 에 그려진 이름(이지훈)과 커서는 입력 예시라 초기값으로 넣지 않는다
// 입력칸은 회원가입 성함과 같은 Figma 부품(PROT / Input / Core, Kind=Name)이라 NameField 를 같이 쓴다
// 프로티 시작하기는 닉네임을 저장하고(PATCH /api/users/me) 센터를 고르지 않은 회원은 센터 선택, 고른 회원은 홈으로 간다
//   Figma 연결은 길찾기(1:3831)지만 길찾기는 센터 선택에서 고른 센터를 보여 주는 화면이라, 회원가입 → 닉네임작성 → 센터 선택 → 길찾기 순서로 둔다
//   닉네임작성으로 돌아올 일이 없게 기록을 바꿔(replace) 간다
// 서버가 닉네임을 비워 둘 수 없게 받아서(required) 비어 있으면 누를 수 없다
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

    // 성공한 뒤에도(isSuccess) 다음 화면으로 넘어갈 때까지 막는다
    const isDisabled = nickname.trim() === '' || updateMutation.isPending || updateMutation.isSuccess;

    const clearNickname = () => {
        setValue('nickname', '');
        setFocus('nickname');
    };

    return (
        <form onSubmit={handleSubmit(form => updateMutation.mutate(form))}>
            {/* Figma 입력 묶음은 오른쪽 여백이 28px 이라 화면 여백(20px)보다 8px 안쪽에서 끝난다 */}
            <NameField id="sign-up-nickname" label="닉네임" autoComplete="nickname" maxLength={NICKNAME_MAX_LENGTH} registration={register('nickname')} onClear={clearNickname} className="mt-[34px] mr-[8px]"/>
            {nickname !== '' && nickname.trim() === '' && <InfoCard variant="signIn" className="mt-[8px]">공백 없이 닉네임을 입력해 주세요.</InfoCard>}

            {/* Figma 에서 화면 아래에 붙은 버튼 띠 */}
            <div className={`px-[var(--prot-shared-paddingleft-20,20px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[calc(var(--prot-shared-paddingbottom-24,24px)+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <button type="submit" disabled={isDisabled} className={`h-[52px] w-full ${isDisabled ? disabledPrimaryButtonClassName : primaryButtonClassName} ${labelClassName}`}>
                    프로티 시작하기
                </button>
            </div>
        </form>
    );
}
