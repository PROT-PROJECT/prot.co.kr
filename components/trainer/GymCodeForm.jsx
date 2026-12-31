'use client';

import {useState} from "react";
import {useForm} from "react-hook-form";
import CenterAgreementModal from "@/components/app/CenterAgreementModal";
import CodeInputGroup, {codeDefaultValues, isCodeComplete} from "@/components/app/CodeInputGroup";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelLargeClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import useAddTrainerCenterMutation from "@/hooks/useAddTrainerCenterMutation";
import useCenterQuery from "@/hooks/useCenterQuery";
import useExitFlow from "@/hooks/useExitFlow";
import useGoBack from "@/hooks/useGoBack";
import useSelectTrainerCenterMutation from "@/hooks/useSelectTrainerCenterMutation";
import {AUTH_GUARDS, TRAINER_GYM_ADD_PATH} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";

// 트레이너앱 헬스장 추가 · 코드 입력. Figma 09a 센터 초대 코드 · 입력 중, 오류, 등록 중과 09 의 결과 창
// 센터를 먼저 고르고 그 센터의 초대 코드를 넣는다. 고른 센터는 헬스장 추가 · 검색이 주소에 붙인 center_id 다
// 코드 확인을 누르거나 5칸을 다 채우면 지점 개인정보 제공 동의를 받고, 동의하면 등록한다 (POST /api/trainer/center-trainers, 코드 검사와 등록이 요청 하나다)
// 초대 기간(7일)이 지난 코드는 '초대 코드가 만료됐어요' 창을 띄운다

// PROT / Controls / Patterns (Kind=Primary, Size=Large). 그림자가 PROT / Button 묶음(primaryButtonClassName)과 달리 회색(Elevation Level 10)이고 글자는 LabelLarge Bold 다
// 이 세트에는 Disabled 변형이 없어 비활성 모습은 PROT / Button 의 Disabled(disabledPrimaryButtonClassName)를 쓴다
const continueButtonClassName = 'flex cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(106,106,106,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none';

// centerId: 헬스장 추가 · 검색에서 고른 센터 id (주소의 center_id)
export default function GymCodeForm({centerId}) {
    const form = useForm({defaultValues: codeDefaultValues});
    const codes = form.watch('codes');
    const centerQuery = useCenterQuery(centerId);
    const goBackToSearch = useGoBack(TRAINER_GYM_ADD_PATH);

    // 헬스장 추가 흐름(TRAINER_GYM_ADD_PATH 아래)의 기록을 되감고 갈 화면으로 간다
    const exitFlow = useExitFlow(TRAINER_GYM_ADD_PATH);
    const {openDialog, dialogProps} = useTrainerDialog();
    const addMutation = useAddTrainerCenterMutation();
    // 코드를 다 채우기 전과, 보내고 다음 화면으로 넘어갈 때까지(isSuccess 포함) 누를 수 없고 비활성 모습으로 그린다
    const isAdding = addMutation.isPending || addMutation.isSuccess;
    const isAddDisabled = !isCodeComplete(codes) || isAdding;
    // 서버가 틀렸다고 한 코드. 칸을 고치면 오류 표시가 사라진다
    const [wrongCode, setWrongCode] = useState(null);
    const isWrong = wrongCode === codes.join('');

    const [agreementCode, setAgreementCode] = useState(null);
    const addCenter = (code) => {
        if (isAdding || !centerQuery.isSuccess) return;
        setAgreementCode(code);
    };

    // 센터 홈으로: 더한 센터를 지금 센터로 바꾸고 홈으로 간다
    const selectCenterMutation = useSelectTrainerCenterMutation({onSelected: () => exitFlow(AUTH_GUARDS.trainer.homePath)});
    const showAdded = () => {
        const goHome = () => selectCenterMutation.mutate(centerQuery.data.id);
        openDialog({
            title: '센터에 등록됐어요',
            description: `${centerQuery.data.name}에서\n회원과 수업 일정을 관리할 수 있어요.`,
            confirmLabel: '센터 홈으로',
            onConfirm: goHome,
            onDismiss: goHome,
        });
    };

    const showFailure = (error, code) => {
        const status = error.response?.status;
        const message = error.response?.data?.message;

        if (status === 401) return;
        if (!status || status >= 500) {
            openDialog({
                title: '등록 결과를 확인할 수 없어요',
                description: '인터넷 연결을 확인한 뒤\n먼저 센터 등록 여부를 확인해 주세요.',
                confirmLabel: '등록 상태 확인',
                cancelLabel: '나중에 확인',
                onConfirm: () => exitFlow('/trainer/mypage/gyms'),
            });
        } else if (message === '선택하신 헬스장의 가입 코드가 아닙니다.' || message === '헬스장 코드를 다시 확인해주세요.') {
            setWrongCode(code);
            openDialog({
                title: '초대 코드를 확인해 주세요',
                description: '선택한 센터의 코드와 일치하지 않아요.\n코드를 다시 입력하거나 센터를 바꿔 주세요.',
                confirmLabel: '다시 입력하기',
                cancelLabel: '센터 다시 선택',
                onConfirm: () => form.setFocus('codes.0'),
                onCancel: goBackToSearch,
            });
        // 뒤의 안내 문구는 서버 버전마다 다르다
        } else if (message?.startsWith('초대 코드가 만료됐어요.')) {
            openDialog({
                title: '초대 코드가 만료됐어요',
                description: '센터 관리자에게 새 코드를 요청한 뒤\n다시 입력해 주세요.',
                confirmLabel: '새 코드 입력',
                cancelLabel: '닫기',
                onConfirm: () => {
                    form.reset(codeDefaultValues);
                    form.setFocus('codes.0');
                },
            });
        } else if (message === '이미 근무 중인 헬스장입니다.') {
            openDialog({
                title: '이미 등록된 센터예요',
                description: `${centerQuery.data.name}에 이미 연결되어 있어요.\n헬스장 관리에서 근무 센터를 확인해 주세요.`,
                confirmLabel: '헬스장 관리',
                cancelLabel: '다른 센터 찾기',
                onConfirm: () => exitFlow('/trainer/mypage/gyms'),
                onCancel: goBackToSearch,
            });
        } else {
            showAlert({title: message});
        }
    };

    // 동의 창은 바로 닫아 뒤 화면의 '확인 중...' 모습(Figma 1836:40847)이 보이게 한다
    const agreeAndAdd = () => {
        const code = agreementCode;
        setAgreementCode(null);
        addMutation.mutate(
            {code, center_id: centerId, agrees: {third_party: true}},
            {onSuccess: showAdded, onError: (error) => showFailure(error, code)},
        );
    };

    // 고른 센터를 불러오지 못하면(검색 뒤 지워진 센터 404, 서버 오류, 응답 없음) 오류를 던져 오류 화면(app/error.jsx)을 띄운다
    //   누구나 부르는 센터 API(/api/centers)는 회원 API 로 분류되어, 트레이너앱 화면에서는 axios 가 트레이너앱 오류 화면으로 보내지 않는다
    if (centerQuery.isError) throw centerQuery.error;

    return (
        <>
            <SignUpStepTitle description="코드 확인 후 센터 정보와 제공 항목을 확인해 주세요.">
                트레이너 초대 코드를<br/>
                입력해 주세요
            </SignUpStepTitle>

            <CodeInputGroup
                form={form}
                label={centerQuery.isSuccess ? `${centerQuery.data.name} 초대 코드` : '초대 코드'}
                onComplete={addCenter}
                isError={isWrong}
                help={addMutation.isPending ? '초대 코드를 확인하고 있어요.' : isWrong ? '코드가 일치하지 않아요. 다시 입력해 주세요.' : '코드는 영문과 숫자 5자리예요.'}
            />

            {/* Figma 에서 화면 아래 90px 띠(위 14px, 버튼 52px, 아래 24px). 두 버튼은 Figma 폭(143.28px, 198.72px) 비율로 줄을 나눈다 */}
            <div className={`grid grid-cols-[143.28fr_198.72fr] gap-[8px] px-[20px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                {/* PROT / Button (Kind=Secondary, Size=Large) */}
                <button type="button" onClick={goBackToSearch} disabled={isAdding} className={`h-[52px] min-w-0 ${secondaryButtonClassName} ${labelLargeClassName}`}>센터 찾기</button>
                <button type="button" onClick={() => addCenter(codes.join(''))} disabled={isAddDisabled} className={`h-[52px] min-w-0 ${isAddDisabled ? disabledPrimaryButtonClassName : continueButtonClassName} ${labelLargeClassName}`}>
                    {addMutation.isPending ? '확인 중...' : '코드 확인'}
                </button>
            </div>

            {centerQuery.isSuccess && (
                <CenterAgreementModal
                    isTrainer
                    isOpen={agreementCode !== null}
                    onClose={() => !isAdding && setAgreementCode(null)}
                    centerName={centerQuery.data.name}
                    centerAddress={centerQuery.data.address}
                    centerContact={centerQuery.data.contact}
                    onAgree={agreeAndAdd}
                    isAgreePending={isAdding}
                />
            )}
            <TrainerDialog {...dialogProps}/>
        </>
    );
}
