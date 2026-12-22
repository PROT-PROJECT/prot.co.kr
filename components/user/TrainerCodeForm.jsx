'use client';

import {useRouter} from "next/navigation";
import {useForm} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CodeInputGroup, {codeDefaultValues, isCodeComplete} from "@/components/app/CodeInputGroup";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName} from "@/components/app/commonClassNames";
import trainerUsersApi from "@/lib/api/trainerUsersApi";

// 가입 흐름 트레이너 등록의 코드 입력칸(5칸)과 트레이너 등록하기 버튼. Figma 트레이너 등록_회원(1:4343), 다크(31:22614) 기준
// 코드 입력칸은 트레이너앱 헬스장 추가 · 코드 입력과 같은 Figma 묶음이라 CodeInputGroup 이 그린다
// 트레이너 등록하기는 5칸을 이어 붙여 트레이너 코드(trainer_code)로 등록하고(POST /api/trainer-users) Figma 연결대로 홈(1:5768, /home)으로 간다
//   화면 안내 문구는 "헬스장 코드" 지만 받는 값은 트레이너 코드다 (06 프론트 연동 때 바꿀 것). 소문자로 넣어도 서버가 대문자로 바꿔 찾는다
//   없는 코드, 지금 센터에서 활동 중이 아닌 트레이너, 이미 등록한 트레이너는 서버 문구가 알림으로 뜬다
// 5칸을 다 채우기 전에는 누를 수 없다 (퍼블리싱 결정 제출 버튼)
// 5칸을 다 채우면 누르지 않아도 등록한다 (CodeInputGroup 의 onComplete, 사용자 지시 12-07). 틀린 코드는 서버 문구가 알림으로 뜨고, 칸을 고쳐 다시 다 채우면 다시 보낸다

// 그림자 투명도가 15% 라 PROT / Button 묶음(primaryButtonClassName, 20%)과 달라서 클래스를 따로 둔다
const submitButtonClassName = 'flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none';

export default function TrainerCodeForm() {
    const form = useForm({defaultValues: codeDefaultValues});
    const codes = form.watch('codes');
    const queryClient = useQueryClient();
    const router = useRouter();

    const registerMutation = useMutation({
        mutationFn: (trainerCode) => trainerUsersApi.store({trainer_code: trainerCode}),
        onSuccess: () => {
            // 마이 트레이너 목록에 등록한 트레이너가 나온다 (06 회원 트레이너 쿼리 ['trainers', ...])
            queryClient.invalidateQueries({queryKey: ['trainers']});
            // 가입 흐름의 끝이라 기록을 바꿔서(replace) 홈에서 뒤로가기로 이 화면에 돌아오지 않게 한다
            router.replace('/home');
        },
    });

    // 성공한 뒤에도(isSuccess) 홈으로 넘어갈 때까지 막는다. 다시 누르면 이미 등록한 트레이너라고 거절된다
    const isRegistering = registerMutation.isPending || registerMutation.isSuccess;
    const isDisabled = !isCodeComplete(codes) || isRegistering;

    // 트레이너 등록. 버튼과 5칸을 다 채웠을 때(onComplete, 이어 붙인 코드를 넘긴다)가 같이 쓴다. 보내는 중이거나 등록을 마쳤으면 다시 보내지 않는다
    const registerTrainer = (trainerCode) => {
        if (isRegistering) return;
        registerMutation.mutate(trainerCode);
    };

    return (
        <form onSubmit={form.handleSubmit(() => registerTrainer(codes.join('')))}>
            <CodeInputGroup form={form} onComplete={registerTrainer}/>

            {/* Figma 에서 화면 아래 90px 띠(위 14px, 버튼 52px, 아래 24px) */}
            {/* Figma 는 버튼을 왼쪽 24px, 오른쪽 20px 에 그렸다. 이 화면의 코드 입력칸과 회원가입 버튼처럼 양쪽 24px 로 맞춘다 */}
            <div className={`px-[24px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <button type="submit" disabled={isDisabled} className={isDisabled ? `h-[52px] w-full ${disabledPrimaryButtonClassName} ${labelClassName}` : submitButtonClassName}>
                    트레이너 등록하기
                </button>
            </div>
        </form>
    );
}
