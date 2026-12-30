'use client';

import {useEffect, useId, useRef, useState} from "react";
import {useRouter} from "next/navigation";
import {useForm} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import CodeInputGroup, {codeDefaultValues, isCodeComplete} from "@/components/app/CodeInputGroup";
import InfoCard from "@/components/app/InfoCard";
import {ResultBadge} from "@/components/app/SignInResultModals";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import {modalButtonClassName, modalPrimaryButtonClassName, StateModalHeading, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import useAuth from "@/hooks/useAuth";
import trainerUsersApi from "@/lib/api/trainerUsersApi";
import {showAlert} from "@/lib/util/dialog";
import {pushLeaveConfirm} from "@/lib/util/overlayStack";

// 트레이너 추가의 코드 입력칸(5칸)과 트레이너 등록하기 버튼. Figma 트레이너 등록_회원(1:4343, 다크 31:22614)과 13 휴대폰 인증과 트레이너 연결 기준
// 코드 입력칸은 트레이너앱 헬스장 추가 · 코드 입력과 같은 Figma 묶음이라 CodeInputGroup 이 그린다
// 트레이너 등록하기는 5칸을 이어 붙인 코드의 주인을 먼저 확인하고(GET /api/trainer-users/lookup, Figma '상대 확인', '센터 코드 입력'), [등록하기]로 등록한다 (POST /api/trainer-users). 소문자로 넣어도 서버가 대문자로 바꿔 찾는다
// 확인 API 가 없는 서버(404, 405)에서는 확인 창 없이 바로 등록한다
// 결과마다 Figma 상태 창을 띄운다. 서버는 403 문구로만 알려 주어 문구로 고른다
//   Figma 의 다른 센터 코드 창은 서버가 구분해 주지 않아 만들지 않았다
// 5칸을 다 채우기 전에는 누를 수 없다 (퍼블리싱 결정 제출 버튼)
// 5칸을 다 채우면 누르지 않아도 코드를 확인한다 (CodeInputGroup 의 onComplete, 사용자 지시 12-07). 등록은 확인 창의 [등록하기]를 눌러야 한다

const WRONG_CODE_MESSAGE = '트레이너 코드를 다시 확인해주세요.';
const INACTIVE_TRAINER_MESSAGE = '이 헬스장에서 활동 중인 트레이너가 아닙니다.';
const REGISTERED_TRAINER_MESSAGE = '이미 등록한 트레이너입니다.';

// 그림자 투명도가 15% 라 PROT / Button 묶음(primaryButtonClassName, 20%)과 달라서 클래스를 따로 둔다
const submitButtonClassName = 'flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none';

// 등록 상태 창. secondary, primary: {label, onClick}
function TrainerCodeDialog({isOpen, onClose, title, hasQuestionBadge = false, secondary, primary, children}) {
    const titleId = useId();

    return (
        <CenterModal isOpen={isOpen} onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={stateModalPanelClassName}>
            {hasQuestionBadge && <ResultBadge src="/images/app-sign-in/icon_question.svg" darkSrc="/images/app-sign-in/icon_question_dark.svg" iconSize={68}/>}
            <StateModalHeading titleId={titleId} title={title}>{children}</StateModalHeading>
            <div className={secondary ? stateModalButtonRowClassName : 'flex w-full'}>
                {secondary && <button type="button" onClick={secondary.onClick} className={`${modalButtonClassName} ${secondaryButtonClassName}`}>{secondary.label}</button>}
                <button type="button" onClick={primary.onClick} className={`w-full ${modalButtonClassName} ${modalPrimaryButtonClassName}`}>{primary.label}</button>
            </div>
        </CenterModal>
    );
}

export default function TrainerCodeForm() {
    const form = useForm({defaultValues: codeDefaultValues});
    const codes = form.watch('codes');
    const queryClient = useQueryClient();
    const router = useRouter();
    const {user: me} = useAuth();
    // 결과 창. 닫히는 동안에도 내용이 남게 열림 여부를 따로 둔다
    const [dialog, setDialog] = useState({kind: null, isOpen: false});
    // 나가기를 묻는 창이 떠 있으면 그 답을 받을 함수
    const [answerLeaveConfirm, setAnswerLeaveConfirm] = useState(null);
    // 코드 변경을 눌렀는지. 창이 닫히며 초점을 연 칸(5번째)으로 돌려놓은 뒤에 첫 칸으로 옮긴다
    const shouldFocusFirstRef = useRef(false);

    useEffect(() => {
        if (dialog.isOpen || !shouldFocusFirstRef.current) return;
        shouldFocusFirstRef.current = false;
        form.setFocus('codes.0');
    }, [dialog.isOpen, form]);

    const lookupMutation = useMutation({
        mutationFn: (trainerCode) => trainerUsersApi.lookup(trainerCode, {
            skipErrorPage: true,
            skipNotFoundPage: true,
            skipAlertMessages: [WRONG_CODE_MESSAGE, INACTIVE_TRAINER_MESSAGE],
        }).then(response => response.data.data),
        networkMode: 'always',
    });

    const registerMutation = useMutation({
        // 결과는 이 화면의 창으로 알려서 알림과 오류 화면을 끈다
        mutationFn: (trainerCode) => trainerUsersApi.store({trainer_code: trainerCode}, {
            skipErrorPage: true,
            skipAlertMessages: [WRONG_CODE_MESSAGE, INACTIVE_TRAINER_MESSAGE, REGISTERED_TRAINER_MESSAGE],
        }),
        // 오프라인에서 멈춰 두면 화면을 나간 뒤에 다시 연결될 때 등록된다. 바로 보내 실패하게 한다
        networkMode: 'always',
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['trainers']});
            setDialog({kind: 'done', isOpen: true});
        },
    });

    // 결과 처리는 mutate 에 넘긴다. 화면을 나간 뒤에는 불리지 않아 다시 보내지 않는다
    const register = (trainerCode) => registerMutation.mutate(trainerCode, {onError: handleError});
    const sendCode = (trainerCode) => lookupMutation.mutate(trainerCode, {onSuccess: handleFound, onError: handleLookupError});

    const handleFound = (found, submittedCode) => {
        // 확인하는 동안 칸을 고쳤으면 지금 코드로 다시 확인한다
        const latestCodes = form.getValues('codes');
        if (latestCodes.join('') !== submittedCode) {
            if (isCodeComplete(latestCodes)) sendCode(latestCodes.join(''));
            return;
        }
        const kind = found.kind === 'CENTER' ? 'center' : found.registered ? 'registered' : 'confirm';
        setDialog({kind, isOpen: true});
    };

    const handleLookupError = (error, submittedCode) => {
        if (error.response?.status === 404 || error.response?.status === 405) return register(submittedCode);
        if (!error.response || error.response.status >= 500) {
            showAlert({title: '트레이너를 확인하지 못했어요', description: '연결 상태를 확인하고 다시 시도해 주세요.'});
            return;
        }
        handleError(error, submittedCode);
    };

    const handleError = (error, submittedCode) => {
        // 응답이 없거나 서버 오류면 등록됐는지 알 수 없다. 고친 코드가 있어도 다시 보내지 않는다
        if (!error.response || error.response.status >= 500) {
            setDialog({kind: 'unknown', isOpen: true});
            return;
        }
        // 거절된 코드를 보내는 동안 칸을 고쳤으면(틀린 코드의 글자를 하나씩 바꾸면 첫 글자에서 이미 보냈다) 지금 코드로 다시 보낸다
        const latestCodes = form.getValues('codes');
        if (error.response.status === 403 && isCodeComplete(latestCodes) && latestCodes.join('') !== submittedCode) {
            sendCode(latestCodes.join(''));
            return;
        }
        const message = error.response.data?.message;
        if (message === INACTIVE_TRAINER_MESSAGE) setDialog({kind: 'inactive', isOpen: true});
        else if (message === REGISTERED_TRAINER_MESSAGE) setDialog({kind: 'registered', isOpen: true});
    };

    // 성공한 뒤에도(isSuccess) 옮겨 갈 때까지 막는다. 다시 누르면 이미 등록한 트레이너라고 거절된다
    const isRegistering = lookupMutation.isPending || registerMutation.isPending || registerMutation.isSuccess;
    const isDisabled = !isCodeComplete(codes) || isRegistering;
    // 틀린 코드 안내는 그 코드가 그대로 있는 동안만 보인다
    const isWrongCode = [lookupMutation, registerMutation].some(({error, variables}) => error?.response?.data?.message === WRONG_CODE_MESSAGE && variables === codes.join(''));

    // 보내는 중에는 묻지 않는다. 나가도 등록될 수 있고, 묻는 창이 결과 창과 겹친다
    const isLeaveGuarded = codes.some(code => code !== '') && !isRegistering;
    useEffect(() => {
        if (!isLeaveGuarded) return;
        return pushLeaveConfirm(() => new Promise(resolve => setAnswerLeaveConfirm(() => resolve)));
    }, [isLeaveGuarded]);

    const answerLeave = (isLeaving) => {
        answerLeaveConfirm?.(isLeaving);
        setAnswerLeaveConfirm(null);
    };

    // 코드 확인. 버튼과 5칸을 다 채웠을 때(onComplete, 이어 붙인 코드를 넘긴다)가 같이 쓴다. 보내는 중이거나 등록을 마쳤으면 다시 보내지 않는다
    const registerTrainer = (trainerCode) => {
        if (isRegistering) return;
        sendCode(trainerCode);
    };

    const closeDialog = () => setDialog(current => ({...current, isOpen: false}));
    // 돌아갈 곳이 바로 앞 화면이면 뒤로 간다. replace 하면 같은 화면이 기록에 두 번 쌓여 뒤로가기가 한 번 안 먹는 것처럼 보인다
    const goTo = (path) => {
        const previous = window.navigation?.entries()[window.navigation.currentEntry.index - 1];
        // 검색 조건이 붙은 목록으로는 돌아가지 않는다 (방금 등록한 트레이너가 가려질 수 있다)
        const previousUrl = previous && new URL(previous.url);
        if (previousUrl && previousUrl.pathname + previousUrl.search === path) router.back();
        else router.replace(path);
    };
    const goToMyTrainers = () => goTo('/trainers/mine');
    const changeCode = () => {
        shouldFocusFirstRef.current = true;
        closeDialog();
        form.reset(codeDefaultValues);
    };
    const trainerName = registerMutation.data?.data?.data?.trainer?.name;
    const confirmRegister = () => {
        if (isRegistering) return;
        closeDialog();
        register(lookupMutation.variables);
    };

    return (
        <>
            <form onSubmit={form.handleSubmit(() => registerTrainer(codes.join('')))}>
                <CodeInputGroup form={form} onComplete={registerTrainer}/>

                {isWrongCode && (
                    <div role="alert" className="mx-[4px]">
                        <InfoCard variant="signIn">코드가 맞지 않아요. 5자리를 확인해 주세요.</InfoCard>
                    </div>
                )}

                {/* Figma 에서 화면 아래 90px 띠(위 14px, 버튼 52px, 아래 24px) */}
                {/* Figma 는 버튼을 왼쪽 24px, 오른쪽 20px 에 그렸다. 이 화면의 코드 입력칸과 회원가입 버튼처럼 양쪽 24px 로 맞춘다 */}
                <div className={`px-[24px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                    <button type="submit" disabled={isDisabled} className={isDisabled ? `h-[52px] w-full ${disabledPrimaryButtonClassName} ${labelClassName}` : submitButtonClassName}>
                        {isWrongCode ? '다시 확인' : '트레이너 등록하기'}
                    </button>
                </div>
            </form>

            <TrainerCodeDialog isOpen={dialog.kind === 'done' && dialog.isOpen} onClose={goToMyTrainers} title="트레이너를 등록했어요" primary={{label: '마이 트레이너', onClick: goToMyTrainers}}>
                이제 마이 트레이너에서 {trainerName} 선생님의<br/>수업 일정을 확인할 수 있어요.
            </TrainerCodeDialog>
            <TrainerCodeDialog isOpen={dialog.kind === 'confirm' && dialog.isOpen} onClose={closeDialog} title="이 트레이너를 등록할까요?" hasQuestionBadge secondary={{label: '코드 변경', onClick: changeCode}} primary={{label: '등록하기', onClick: confirmRegister}}>
                {[`${lookupMutation.data?.trainer?.name} 트레이너`, me?.center?.name].filter(Boolean).join(' · ')}<br/>등록하면 마이 트레이너에 추가돼요.
            </TrainerCodeDialog>
            <TrainerCodeDialog isOpen={dialog.kind === 'center' && dialog.isOpen} onClose={closeDialog} title="트레이너 코드를 입력해 주세요" primary={{label: '다시 입력', onClick: changeCode}}>
                센터 초대 코드가 입력됐어요.<br/>선생님에게 받은 개인 코드를 입력해 주세요.
            </TrainerCodeDialog>
            <TrainerCodeDialog isOpen={dialog.kind === 'registered' && dialog.isOpen} onClose={closeDialog} title="이미 등록된 트레이너예요" secondary={{label: '코드 변경', onClick: changeCode}} primary={{label: '내 트레이너', onClick: goToMyTrainers}}>
                내 트레이너 목록에서<br/>담당 트레이너를 확인할 수 있어요.
            </TrainerCodeDialog>
            <TrainerCodeDialog isOpen={dialog.kind === 'inactive' && dialog.isOpen} onClose={closeDialog} title="지금은 등록할 수 없어요" hasQuestionBadge secondary={{label: '코드 변경', onClick: changeCode}} primary={{label: '목록으로', onClick: () => goTo('/trainers')}}>
                이 센터에서 활동 중인 트레이너가 아니에요.<br/>선생님에게 소속 센터를 확인해 주세요.
            </TrainerCodeDialog>
            <TrainerCodeDialog isOpen={dialog.kind === 'unknown' && dialog.isOpen} onClose={closeDialog} title="등록 결과를 확인할 수 없어요" hasQuestionBadge secondary={{label: '돌아가기', onClick: closeDialog}} primary={{label: '목록 확인', onClick: goToMyTrainers}}>
                연결이 끊겼어요. 다시 등록하기 전에<br/>마이 트레이너에서 확인해 주세요.
            </TrainerCodeDialog>
            <TrainerCodeDialog isOpen={answerLeaveConfirm !== null} onClose={() => answerLeave(false)} title="등록을 그만할까요?" hasQuestionBadge secondary={{label: '계속 입력', onClick: () => answerLeave(false)}} primary={{label: '그만하기', onClick: () => answerLeave(true)}}>
                지금 나가면 입력한 코드가 사라져요.
            </TrainerCodeDialog>
        </>
    );
}
