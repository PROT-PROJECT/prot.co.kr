'use client';

import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import useAuth from "@/hooks/useAuth";
import useLeaveConfirm, {askDiscard} from "@/hooks/useLeaveConfirm";
import {formatTime} from "@/lib/util/utils";
import {useId, useState, useRef} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import BackButton from "@/components/app/BackButton";
import Skeleton from "@/components/app/Skeleton";
import {WorkoutRecordAdjustCard} from "@/components/app/WorkoutSetInput";
import ExerciseRecordValue from "@/components/trainer/ExerciseRecordValue";
import JournalLinkSheet from "@/components/trainer/JournalLinkSheet";
import LinkPreviewCard from "@/components/app/LinkPreviewCard";
import LessonDraftSheet from "@/components/trainer/LessonDraftSheet";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import {bodySmallClassName, characterCountClassName, headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import useGoBack from "@/hooks/useGoBack";
import useTrainerLinkPreviewQuery from "@/hooks/useTrainerLinkPreviewQuery";
import useTrainerLessonQuery, {trainerLessonQueryKey} from "@/hooks/useTrainerLessonQuery";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {LESSON_JOURNAL_REVIEW_MAX_LENGTH} from "@/lib/util/constants";
import {toDraftRecordMap} from "@/lib/util/utils";

// 수업일지 작성, 수정 화면. Figma 수업일지 · 작성(1:12240, 다크 31:28127), 수업일지 · 수정(1:12160, 다크 31:28047) 390x844 기준
// 두 시안은 제목, 아래 버튼 문구, 시계 아이콘의 붉은 점만 달라서 한 부품으로 그린다
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 화면 값: GET /api/trainer/lessons/{id} (설계 08 화면별 API 60, 62, useTrainerLessonQuery). 운동 행은 일지 운동(journal.exercises)이고 오른쪽 수치는 대표 기록(best_set) '80 kg | 8 회' 다
// Figma 수정본(12-04): 운동 행을 한 테두리 상자에 줄로 나눠 담고, 펼친 행 아래에 무게 및 횟수 조절 카드(986:20530)와 코멘트 칸을 둔다. 아래 버튼은 [수업일지 보내기], [수정 후 보내기] 다
//   무게 및 횟수 조절은 대표 기록을 고친다. 처음 값은 대표 기록이고, 기록한 세트가 없는 운동은 그 운동의 루틴 목표 가운데 가장 무거운 세트다. 고친 운동 행만 저장, 임시저장에 무게와 횟수를 보낸다 (수업 중 기록한 세트는 그대로다)
//   작성은 빈 칸으로, 수정은 저장한 총평(journal.review)과 운동별 코멘트로 시작한다. 시계 아이콘의 붉은 점은 임시저장이 있을 때(journal.drafts_count)다
//   수정은 고칠 값이라 캐시에 남은 값이 아니라 이 화면에서 새로 받은 값으로 칸을 채운다 (저장 전 값이 채워져 그대로 저장되지 않게)
//   일지가 없는 수업(관리자가 완료로 바꾸거나 일지를 지운 수업)은 운동 행 없이 총평만 쓴다. 저장하면 서버가 일지를 새로 만든다
// 수업일지 보내기, 수정 후 보내기: PATCH /api/trainer/lessons/{id}/journal (review, exercises, link_url). 오늘 총평은 서버가 꼭 받아서 비어 있으면 누를 수 없다 (정해야할것 08-E)
//   끝난 수업에만 쓴다. 저장과 함께 회원에게 보낸다 (지난 수업 기록에서 저장만 한 일지도 이 버튼으로 보낸다). 이미 보낸 일지는 고친 내용이 회원에게 보인다
//   저장 뒤 수업(['trainer', 'lessons']), 회원 상세(PT 내역)를 무효화한다
// 임시저장: POST /api/trainer/lessons/{id}/journal-drafts 뒤 임시저장 내역 시트를 연다. 총평, 코멘트, 고친 무게와 횟수, 외부 링크가 모두 비면 서버 문구가 알림으로 뜬다 (정해야할것 08-F)
// 외부 링크(link_url): 추가 PT 일지 링크 시트에서 붙인 링크를 보내기, 수정 후 보내기, 임시저장에 같이 보낸다. 작성은 빈 값, 수정은 저장한 링크로 시작하고, 뗀 링크는 빈 값으로 보내 지운다
//   시트를 여는 버튼과 붙인 링크를 보여주는 자리가 Figma 에 없어, 오늘 총평 아래에 첨부 자료 줄을 두었다 (사용자 지시 12-07, 고객 확인 전 기본안, 정해야할것 트레이너-19)
//   붙이기 전에는 [링크 첨부] 버튼이 시트를 열고, 붙인 뒤에는 미리보기 카드(누르면 링크를 연다)와 [바꾸기](시트), [삭제]를 둔다
// 이동 (Figma 연결)
//   닫기(X) → 수업일지 · 확인(1:12048). 공통 뒤로가기 기준대로 이전 화면으로 돌아가고, 기록이 없으면 수업일지 확인으로 간다
//     작성은 수업 진행 중이 기록을 바꿔(replace) 들어와서 실제로는 그 앞 화면(회원 상세)으로 돌아간다
//   임시저장, 오른쪽 위 시계 아이콘 → 임시저장 내역(1:12131) 바텀시트. 시계 아이콘은 저장하지 않고 시트만 연다
//   수업일지 보내기 → 수업일지 · 확인. 흐름을 끝내는 이동이라 기록을 바꿔서(replace) 이동한다
//   수정 후 보내기 → 수업일지 · 확인. 수정은 수업일지 확인의 연필에서 들어와서, 링크로 가면 같은 화면이 기록에 두 번 쌓인다. 이전 화면으로 돌아가고 기록이 없으면 수업일지 확인으로 간다 (퍼블리싱 결정.md 공통 이전 화면으로 가는 버튼)
// 운동 기록 행은 Figma 에 펼친 모습(분홍 바탕, 체크, 위 화살표, 무게 및 횟수 조절, 코멘트 칸)과 접힌 모습(빈 원, 아래 화살표)이 있어 누르면 펼치고 접는다. 처음에는 Figma 처럼 첫 운동만 펼친다
// Figma 는 오늘 총평 아래 182px 떨어진 자리(y 821.66)에 수업 일지 (간단) 묶음을 두었다. 카드 모양이 다르고 크게 떨어져 있어 다른 안으로 보고 넣지 않았다
// 시계 아이콘은 작성 시안만 2.11px 아래에 있어 제목 줄 가운데에 있는 수정 시안 자리로 맞춘다

// 서버 운동별 코멘트 최대 길이 (LessonJournalExercise::COMMENT_MAX_LENGTH). 오늘 총평 최대 길이는 constants.js 의 LESSON_JOURNAL_REVIEW_MAX_LENGTH 다
const COMMENT_MAX_LENGTH = 300;

const modes = {
    new: {title: '수업 일지 작성', submitLabel: '수업일지 보내기'},
    edit: {title: '수업 일지 수정', submitLabel: '수정 후 보내기'},
};

// 운동 행을 담는 테두리 상자 (Figma 운동 기록 목록 1:12265). 다크 시안은 회색 바탕이다
const exerciseListClassName = 'mt-[10px] overflow-hidden rounded-[16px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 운동 행 사이 줄. 펼친 행은 코멘트 칸 아래에 줄이 있다
const exerciseItemClassName = 'border-b border-[var(--prot-color-supporting-0f172a-alpha-7)] last:border-b-0 dark:border-[var(--prot-dark-border-default)]';

const submitButtonClassName = `flex h-[52px] cursor-pointer min-w-0 flex-1 items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none ${labelClassName}`;

const reviewTitleClassName = `block font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`;

// 저장한 운동별 코멘트 {일지 운동 행 id: 코멘트}
const toCommentMap = (exercises) => Object.fromEntries(exercises.map(exercise => [exercise.id, exercise.comment ?? '']));

/*
 * 무게 및 횟수 조절 카드의 처음 값 {weight, reps}. 대표 기록(best_set)이고, 기록한 세트가 없는 운동은 그 운동의 루틴 목표 가운데 가장 무거운 세트다
 * 루틴에서 운동을 지웠거나 루틴이 없는 일지는 0kg(맨몸), 0회다. routine: 일지 루틴 (journal.routine, 없으면 null)
 */
const getStartRecord = (exercise, routine) => {
    if (exercise.best_set !== null) return exercise.best_set;

    const routineExercise = routine === null ? undefined : routine.routine_exercises.find(routineExercise => routineExercise.id === exercise.routine_exercise_id);
    const heaviestSet = routineExercise === undefined ? undefined : [...routineExercise.routine_sets].sort((first, second) => second.weight - first.weight || second.reps - first.reps)[0];
    return heaviestSet === undefined ? {weight: 0, reps: 0} : {weight: heaviestSet.weight, reps: heaviestSet.reps};
};

// lessonId: 수업 번호, mode: new(작성), edit(수정)
export default function LessonJournalForm({lessonId, mode}) {
    const queryClient = useQueryClient();
    const getUpdatedAt = () => queryClient.getQueryState(trainerLessonQueryKey(lessonId))?.dataUpdatedAt ?? 0;
    // 이 시각 뒤에 받은 값으로만 폼을 연다. 작성은 받아 둔 값이 있으면 바로 열고,
    // 수정은 저장한 값으로 칸을 채우므로 이 화면에서 새로 받은 뒤에 연다 (예전 값을 저장하면 최신 일지를 덮는다)
    const [staleUpdatedAt] = useState(() => (mode === 'edit' ? getUpdatedAt() : 0));
    const {data: lesson, isError, dataUpdatedAt} = useTrainerLessonQuery(lessonId, {
        // 폼을 연 뒤에는 다시 받기에 실패해도 오류 화면으로 옮기지 않는다 (쓰던 일지가 사라진다)
        queryFn: () => trainerLessonsApi.show(lessonId, {skipErrorPage: getUpdatedAt() !== staleUpdatedAt}).then(response => response.data.data),
    });
    const journalHref = `/trainer/lessons/${lessonId}/journal`;

    if (lesson !== undefined && dataUpdatedAt !== staleUpdatedAt) return <LessonJournalFields lesson={lesson} lessonId={lessonId} mode={mode} journalHref={journalHref}/>;

    // 남의 수업처럼 서버가 거절하면 그 문구가 알림으로 뜨고, 닫기로 나갈 수 있게 머리줄만 둔다
    if (isError) return <JournalHeader title={modes[mode].title} journalHref={journalHref}/>;

    return <LessonJournalFormSkeleton mode={mode} journalHref={journalHref}/>;
}

// 제목 줄. 시계 아이콘은 children 으로 받는다
function JournalHeader({title, journalHref, children}) {
    return (
        // 제목은 고정 문구라 가운데에 둔다. 시계 아이콘 상자(24px)는 Figma 처럼 오른쪽 23px 안쪽에 있다
        <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[10.33px]">
            <BackButton icon="close" fallbackHref={journalHref} className="mt-[1.67px]"/>
            <h1 className={`font-semibold ${headerTitleClassName} ${primaryTextClassName}`}>{title}</h1>
            {children}
        </header>
    );
}

function LessonJournalFields({lesson, lessonId, mode, journalHref}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const {title, submitLabel} = modes[mode];
    const {journal} = lesson;
    const exercises = journal === null ? [] : journal.exercises;
    const [expandedIds, setExpandedIds] = useState(exercises.length > 0 ? [exercises[0].id] : []);
    // 작성은 빈 칸, 수정은 저장한 값으로 시작한다
    const [comments, setComments] = useState(() => (mode === 'edit' ? toCommentMap(exercises) : {}));
    // 운동 행마다 고친 대표 무게와 횟수 {운동 행 id: {weight, reps}}. 고친 행만 담는다
    const [records, setRecords] = useState({});
    const [review, setReview] = useState(mode === 'edit' && journal !== null ? journal.review ?? '' : '');
    // 붙인 외부 링크 (없으면 null)
    const [linkUrl, setLinkUrl] = useState(mode === 'edit' && journal !== null ? journal.link_url : null);
    const [isDraftSheetOpen, setIsDraftSheetOpen] = useState(false);
    const [isLinkSheetOpen, setIsLinkSheetOpen] = useState(false);
    const reviewInputId = useId();
    const reviewTitleId = useId();
    const goBackToJournal = useGoBack(journalHref);
    const {user: me} = useAuth('trainer');
    const {openDialog, dialogProps} = useTrainerDialog();
    // 기다리는 나가기의 답. 저장 실패 창이 나가기 창을 덮을 때 '이어서 작성'으로 끝낸다
    const leaveResolveRef = useRef(null);
    // '임시저장 후 나가기'로 저장하는 중. 보낸 뒤에 쓴 글이 사라지지 않게 화면을 막는다
    const [isLeaving, setIsLeaving] = useState(false);
    // 보내면 회원에게 수업 확인을 요청하는 수업. 이미 보낸 일지를 고치거나 앱과 이어지지 않은 회원이면 아니다
    const isConfirmRequested = lesson.member_confirm_status === 'PENDING' && (journal === null || journal.written_at === null);

    const toggleExercise = (exerciseId) => {
        setExpandedIds(ids => ids.includes(exerciseId) ? ids.filter(id => id !== exerciseId) : [...ids, exerciseId]);
    };

    const changeComment = (exerciseId, comment) => {
        setComments(currentComments => ({...currentComments, [exerciseId]: comment}));
    };

    // 무게 및 횟수 조절 카드 값. 처음 고칠 때 처음 값(getStartRecord)에서 그 칸만 바꾼다
    const getAdjustedRecord = (exercise) => records[exercise.id] ?? getStartRecord(exercise, journal.routine);

    const changeRecord = (exercise, field, value) => {
        setRecords(currentRecords => ({...currentRecords, [exercise.id]: {...(currentRecords[exercise.id] ?? getStartRecord(exercise, journal.routine)), [field]: value}}));
    };

    // 작성 칸 값을 저장 요청 값으로 바꾼다. 빈 코멘트는 null 로 보내고, 무게와 횟수는 고친 행만 보낸다. 링크가 없으면 null 로 보내 저장한 링크를 지운다
    const toJournalParams = (values = {review, comments, records, linkUrl}) => ({
        review: values.review.trim(),
        exercises: exercises.map(exercise => ({id: exercise.id, comment: (values.comments[exercise.id] ?? '').trim() || null, ...values.records[exercise.id]})),
        link_url: values.linkUrl,
    });

    const goToJournal = () => {
        if (mode === 'edit') goBackToJournal();
        else router.replace(journalHref);
    };

    // Figma 11 일지 / 임시저장 실패(1836:36877). 연결이 끊겨 저장하지 못한 때다. 서버가 거절한 요청(4xx)은 그 문구가 알림으로 뜬다
    const openSaveFailedDialog = (error, retry) => {
        if (error.response && error.response.status < 500) return;
        leaveResolveRef.current?.(false);
        openDialog({
            title: '저장하지 못했어요',
            description: '이 화면을 닫으면 내용이 사라질 수 있어요.\n연결을 확인한 뒤 다시 저장해 주세요.',
            confirmLabel: '다시 저장하기',
            cancelLabel: '이어서 작성',
            onConfirm: retry,
        });
    };

    const submitMutation = useMutation({
        // 오프라인에서도 요청을 붙잡아 두지 않고 바로 실패시켜 창을 띄운다 (임시저장도 같다)
        networkMode: 'always',
        mutationFn: () => trainerLessonsApi.updateJournal(lessonId, toJournalParams(), {skipErrorPage: true}),
        onError: (error) => openSaveFailedDialog(error, () => submitMutation.mutate()),
        onSuccess: (response) => {
            queryClient.setQueryData(trainerLessonQueryKey(lessonId), response.data.data);
            if (isConfirmRequested && response.data.data.member_confirm_status === 'PENDING') {
                // Figma 11 일지 / 전송 완료(1836:36895)
                openDialog({
                    title: '수업 확인을 요청했어요',
                    description: `${lesson.center_user.name} 회원에게 일지를 보냈어요.\n회원이 확인하면 1회가 차감돼요.`,
                    confirmLabel: '수업 확인 현황',
                    cancelLabel: '홈으로',
                    onConfirm: () => router.replace('/trainer/mypage/confirmations'),
                    onCancel: () => router.replace('/trainer/home'),
                    onDismiss: goToJournal,
                });
            } else {
                goToJournal();
            }
            return Promise.all([
                queryClient.invalidateQueries({queryKey: ['trainer', 'lessons']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'users']}),
            ]);
        },
    });

    // 마지막으로 임시저장한 내용. 지금 내용과 다르면 나갈 때 묻는다
    const journalSnapshot = JSON.stringify(toJournalParams());
    const [savedSnapshot, setSavedSnapshot] = useState(journalSnapshot);

    const draftMutation = useMutation({
        networkMode: 'always',
        // 응답이 오기 전에 더 쓸 수 있어 보낸 값을 결과로 돌려준다 (저장한 것으로 기록할 값)
        mutationFn: async () => {
            const params = toJournalParams();
            await trainerLessonsApi.storeJournalDraft(lessonId, params, {skipErrorPage: true, timeout: 15000});
            return params;
        },
        // 다시 받기는 기다리지 않는다 (나가기가 그만큼 늦어지지 않게)
        onSuccess: (params) => {
            setSavedSnapshot(JSON.stringify(params));
            queryClient.invalidateQueries({queryKey: ['trainer', 'lessons', lessonId, 'journal-drafts']});
            queryClient.invalidateQueries({queryKey: trainerLessonQueryKey(lessonId), exact: true});
        },
    });

    // 임시저장 내역의 불러오기: 그 저장 내용으로 총평, 운동별 코멘트와 고친 무게, 횟수, 외부 링크를 채운다. 지금 일지에 없는 운동 행의 값은 버린다
    //   링크를 보내지 않은 임시저장(content.link_url 이 없음: 지난 수업 기록의 임시저장, 링크 연동 전 임시저장)은 지금 붙인 링크를 그대로 둔다
    const loadDraft = (draft) => {
        const draftComments = toCommentMap(draft.content.exercises);
        const values = {
            comments: Object.fromEntries(exercises.map(exercise => [exercise.id, draftComments[exercise.id] ?? ''])),
            records: toDraftRecordMap(draft.content.exercises, exercises),
            review: draft.content.review ?? '',
            linkUrl: 'link_url' in draft.content ? draft.content.link_url : linkUrl,
        };
        setComments(values.comments);
        setRecords(values.records);
        setReview(values.review);
        setLinkUrl(values.linkUrl);
        // 불러온 내용은 이미 저장돼 있어 고치지 않고 나가면 묻지 않는다
        // 링크가 없는 임시저장이면 지금 붙인 링크는 저장 전일 수 있어 저장 기록의 링크는 직전 값을 둔다
        setSavedSnapshot(snapshot => JSON.stringify({...toJournalParams(values), link_url: 'link_url' in draft.content ? draft.content.link_url : JSON.parse(snapshot).link_url}));
        setIsDraftSheetOpen(false);
    };

    // 저장하고 화면이 바뀌기 전까지 다시 누르지 않게 성공한 뒤에도 막아 둔다
    const canSubmit = review.trim() !== '' && !submitMutation.isPending && !submitMutation.isSuccess;

    // 임시저장 버튼은 저장한 뒤 내역 시트를 연다. 저장에 실패하면 다시 저장할지 묻는다
    const saveDraft = () => draftMutation.mutate(undefined, {
        onSuccess: () => setIsDraftSheetOpen(true),
        onError: (error) => openSaveFailedDialog(error, saveDraft),
    });

    // Figma 11 일지 / 전송 확인(1836:36913). 수업한 트레이너 바꾸기는 서버가 없어 누를 수 없다
    const submit = () => {
        if (!isConfirmRequested || me === null) return submitMutation.mutate();
        openDialog({
            title: '일지를 보낼까요?',
            description: `${lesson.center_user.name} 회원 · ${lesson.round}회차 PT\n수업한 트레이너는 ${me.name} 선생님이에요.`,
            confirmLabel: '일지와 확인 요청 보내기',
            cancelLabel: '수업한 트레이너 변경',
            isCancelDisabled: true,
            onConfirm: () => submitMutation.mutate(),
        });
    };

    // Figma 11 임시저장 / 불러오기(1836:36886)
    const askLoadDraft = (draft) => openDialog({
        title: '저장한 일지를 불러올까요?',
        description: `현재 작성 중인 내용이\n${formatTime(draft.created_at)}에 임시저장한 내용으로 바뀌어요.`,
        confirmLabel: '불러오기',
        cancelLabel: '취소',
        onConfirm: () => loadDraft(draft),
    });

    // Figma 11 일지 / 작성 중 나가기(1836:36904)
    //   임시저장하지 못하면 저장하지 않고 나갈지 이어서 묻는다 (저장할 내용이 없어 서버가 거절해도 나갈 수 있어야 한다)
    useLeaveConfirm(isLeaving || (journalSnapshot !== savedSnapshot && !submitMutation.isPending && !submitMutation.isSuccess), () => new Promise(resolve => {
        leaveResolveRef.current = resolve;
        openDialog({
            title: '작성한 일지를 저장할까요?',
            description: '지금 임시저장하면\n수업 일지에서 이어서 작성할 수 있어요.',
            confirmLabel: '임시저장 후 나가기',
            cancelLabel: '이어서 작성',
            onConfirm: () => {
                setIsLeaving(true);
                draftMutation.mutateAsync().then(() => true, () => askDiscard()).then(isLeft => {
                    setIsLeaving(false);
                    resolve(isLeft);
                });
            },
            onCancel: () => resolve(false),
            onDismiss: () => resolve(false),
        });
    }));

    return (
        // 하단 버튼 띠는 화면 아래에 고정된다. Figma 에서 오늘 총평 카드 아래로 프레임 끝까지 158px 이 비어 있다
        <div inert={isLeaving} className="pb-[158px]">
            <JournalHeader title={title} journalHref={journalHref}>
                <button type="button" aria-label="임시저장 내역" aria-haspopup="dialog" aria-expanded={isDraftSheetOpen} onClick={() => setIsDraftSheetOpen(true)} className="relative mt-[0.56px] mr-[3px] size-[24px] cursor-pointer justify-self-end touch-target">
                    <ThemeImg className="absolute top-[1px] left-[1px]" src="/images/trainer-lessons/icon_history.svg" darkSrc="/images/trainer-lessons/icon_history_dark.svg" width={22} height={22} alt=""/>
                    {journal !== null && journal.drafts_count > 0 && <span className="absolute top-0 right-0 size-[8px] rounded-[106.907px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>}
                </button>
            </JournalHeader>

            <main className="px-[20px]">
                <section className="mt-[21.11px]">
                    <h2 className={`font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>운동 기록</h2>
                    {/* 운동이 없는 일지(관리자가 지운 뒤 다시 만든 일지)는 빈 상자를 그리지 않는다 */}
                    {exercises.length > 0 && (
                        <ul className={exerciseListClassName}>
                            {exercises.map(exercise => {
                                const isExpanded = expandedIds.includes(exercise.id);
                                const adjustedRecord = getAdjustedRecord(exercise);

                                return (
                                    <li key={exercise.id} className={exerciseItemClassName}>
                                        <button type="button" aria-expanded={isExpanded} onClick={() => toggleExercise(exercise.id)} className={`flex min-h-[50px] w-full cursor-pointer items-center gap-[8px] py-[12px] pr-[12px] pl-[14px] text-left ${isExpanded ? 'bg-[var(--prot-color-supporting-fff8f7)] dark:bg-[var(--prot-dark-brand-tint)]' : ''}`}>
                                            {isExpanded ? (
                                                // 체크 그림은 다크 시안에서 회색 선이다
                                                <span className="flex size-[22px] flex-none items-center justify-center rounded-[22px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]">
                                                    <ThemeImg className="flex-none" src="/images/user-trainers/icon_check.svg" darkSrc="/images/user-trainers/icon_check_dark.svg" width={12} height={12} alt=""/>
                                                </span>
                                            ) : (
                                                <span className="size-[22px] flex-none rounded-[22px] border border-[var(--prot-color-text-secondary)] dark:border-[var(--prot-dark-text-secondary)]"/>
                                            )}
                                            {/* 운동 이름은 API 값이라 한 줄로 두고 길면 말줄임한다 */}
                                            <span className={`min-w-0 flex-[1_0_0] truncate font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{exercise.exercise.name}</span>
                                            {/* 오른쪽 수치는 고친 값이 있으면 그 값, 없으면 대표 기록이다. 기록한 세트가 없고 고치지 않은 운동은 비운다 */}
                                            <ExerciseRecordValue record={records[exercise.id] ?? exercise.best_set}/>
                                            <ThemeImg
                                                className="flex-none"
                                                src={isExpanded ? '/images/trainer-lessons/icon_expand_up.svg' : '/images/trainer-lessons/icon_expand_down.svg'}
                                                darkSrc={isExpanded ? '/images/trainer-lessons/icon_expand_up_dark.svg' : '/images/trainer-lessons/icon_expand_down_dark.svg'}
                                                width={16}
                                                height={16}
                                                alt=""
                                            />
                                        </button>
                                        {isExpanded && (
                                            <div className="flex flex-col gap-[6px] px-[12px] pt-[8px] pb-[12px]">
                                                <WorkoutRecordAdjustCard
                                                    weight={adjustedRecord.weight}
                                                    reps={adjustedRecord.reps}
                                                    onWeightChange={weight => changeRecord(exercise, 'weight', weight)}
                                                    onRepsChange={reps => changeRecord(exercise, 'reps', reps)}
                                                />
                                                {/* 운동별 코멘트 (PROT / Card, Kind=Secondary). Figma 회색 글자는 임시저장 내역에 같은 문구가 있어 안내 문구가 아니라 입력한 글자다. 쓴 만큼 칸이 늘어난다 */}
                                                {/* 칸 이름이 화면에 없어 빈 칸이 무엇인지 알 수 있게 안내 문구를 둔다 (Figma 에 없음, 사용자 지시 12-07). 입력한 글자(회색)보다 옅은 색이다 */}
                                                <textarea
                                                    aria-label={`${exercise.exercise.name} 코멘트`}
                                                    name={`comment-${exercise.id}`}
                                                    placeholder="코멘트를 입력하세요"
                                                    value={comments[exercise.id] ?? ''}
                                                    maxLength={COMMENT_MAX_LENGTH}
                                                    onChange={event => changeComment(exercise.id, event.target.value)}
                                                    className={`field-sizing-content block min-h-[56px] w-full resize-none rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] p-[12px] font-normal outline-none select-text text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] placeholder:text-[color:var(--prot-color-text-muted)] ${bodySmallClassName}`}
                                                />
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>

                <section className="mt-[20px]">
                    <label id={reviewTitleId} htmlFor={reviewInputId} className={reviewTitleClassName}>오늘 총평</label>
                    {/* PROT / Card (Kind=Content 8, State=Selected). 쓴 만큼 칸이 늘어나고 글자 수는 글 아래 오른쪽에 있다 */}
                    <label htmlFor={reviewInputId} className="mt-[12px] flex min-h-[96px] cursor-text flex-col gap-[6px] rounded-[15.412px] border-[0.963px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] px-[16px] py-[12px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <textarea
                            id={reviewInputId}
                            aria-labelledby={reviewTitleId}
                            value={review}
                            maxLength={LESSON_JOURNAL_REVIEW_MAX_LENGTH}
                            onChange={event => setReview(event.target.value)}
                            className={`field-sizing-content block min-h-[48px] w-full resize-none bg-transparent font-normal outline-none select-text ${bodySmallClassName} ${primaryTextClassName}`}
                        />
                        <span className={characterCountClassName}>{`${review.length} / ${LESSON_JOURNAL_REVIEW_MAX_LENGTH}`}</span>
                    </label>
                </section>

                <p className="mt-[8px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">건강정보는 여기에 적지 마세요. 진단명·부상 이력·복용 약 등</p>
                <p className="mt-[8px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">보낸 일지는 회원이 받아요.</p>

                <JournalLinkField linkUrl={linkUrl} isSheetOpen={isLinkSheetOpen} onOpenSheet={() => setIsLinkSheetOpen(true)} onRemove={() => setLinkUrl(null)}/>
            </main>

            {/* Figma shadow 띠. 밝은 시안은 아래에서 위로 흐려지는 띠, 다크 시안은 단색 띠다 */}
            <div className={`flex h-[calc(88px+env(safe-area-inset-bottom))] items-start gap-[8px] px-[20px] pt-[14px] pb-[env(safe-area-inset-bottom)] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <button type="button" aria-haspopup="dialog" aria-expanded={isDraftSheetOpen} disabled={draftMutation.isPending} onClick={saveDraft} className={`h-[52px] w-[143.28px] flex-none disabled:cursor-default ${secondaryButtonClassName} ${labelClassName}`}>임시저장</button>
                {canSubmit ? (
                    <button type="button" onClick={submit} className={submitButtonClassName}>{submitLabel}</button>
                ) : (
                    <button type="button" disabled className={`h-[52px] min-w-0 flex-1 ${disabledPrimaryButtonClassName} ${labelClassName}`}>{submitLabel}</button>
                )}
            </div>

            <LessonDraftSheet lessonId={lessonId} isOpen={isDraftSheetOpen} onClose={() => setIsDraftSheetOpen(false)} onLoad={askLoadDraft}/>
            <JournalLinkSheet isOpen={isLinkSheetOpen} onClose={() => setIsLinkSheetOpen(false)} linkUrl={linkUrl} onAttach={setLinkUrl}/>
            <TrainerDialog {...dialogProps}/>
        </div>
    );
}

// 첨부 자료 줄 아래 작은 버튼 ([바꾸기], [삭제]). 보이는 높이는 36px 이고 누르는 영역만 44px 로 넓힌다
const linkActionButtonClassName = `relative h-[36px] touch-target px-[14px] ${secondaryButtonClassName} ${labelClassName}`;

/*
 * 수업일지 작성, 수정의 첨부 자료 줄 (Figma 에 없어 정한 기본안, 정해야할것 트레이너-19). 제목은 오늘 총평과 같은 모양이다
 * 붙인 링크가 없으면 [링크 첨부] 버튼이 추가 PT 일지 링크 시트를 열고, 있으면 미리보기 카드(누르면 링크를 새 창으로 연다)와 [바꾸기], [삭제]를 둔다
 * linkUrl: 붙인 링크 (없으면 null), isSheetOpen: 시트가 열렸는지, onOpenSheet: 시트 열기, onRemove: 링크 떼기
 */
function JournalLinkField({linkUrl, isSheetOpen, onOpenSheet, onRemove}) {
    const {preview} = useTrainerLinkPreviewQuery(linkUrl ?? '');

    return (
        <section className="mt-[20px]">
            <h2 className={reviewTitleClassName}>첨부 자료</h2>
            {linkUrl === null ? (
                <button type="button" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={onOpenSheet} className={`mt-[12px] flex h-[52px] w-full cursor-pointer items-center justify-center gap-[6px] rounded-[12px] border border-dashed border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] font-semibold dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${bodySmallClassName} ${primaryTextClassName}`}>
                    <ThemeImg className="flex-none" src="/images/trainer-journal-link/icon_link.svg" darkSrc="/images/trainer-journal-link/icon_link_dark.svg" width={18} height={18} alt=""/>
                    링크 첨부
                </button>
            ) : (
                <div className="mt-[12px] flex flex-col gap-[8px]">
                    <LinkPreviewCard preview={preview} isLink/>
                    <div className="flex justify-end gap-[8px]">
                        <button type="button" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={onOpenSheet} className={linkActionButtonClassName}>바꾸기</button>
                        <button type="button" onClick={onRemove} className={linkActionButtonClassName}>삭제</button>
                    </div>
                </div>
            )}
        </section>
    );
}

// 받는 동안의 자리. 고정 문구(제목, 시계 아이콘, 운동 기록, 오늘 총평, 버튼)는 그대로 두고 운동 행과 총평 칸을 막대로 그린다
function LessonJournalFormSkeleton({mode, journalHref}) {
    const {title, submitLabel} = modes[mode];

    return (
        <div aria-busy="true" className="pb-[158px]">
            <JournalHeader title={title} journalHref={journalHref}>
                <span className="relative mt-[0.56px] mr-[3px] size-[24px] justify-self-end">
                    <ThemeImg className="absolute top-[1px] left-[1px]" src="/images/trainer-lessons/icon_history.svg" darkSrc="/images/trainer-lessons/icon_history_dark.svg" width={22} height={22} alt=""/>
                </span>
            </JournalHeader>
            <main className="px-[20px]">
                <section className="mt-[21.11px]">
                    <h2 className={`font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>운동 기록</h2>
                    {/* Figma 처럼 첫 운동을 펼친 운동 4개 상자 크기 (펼친 행 227px, 접힌 행 50px 3개, 테두리) */}
                    <Skeleton className="mt-[10px] h-[379px] rounded-[16px]"/>
                </section>
                <section className="mt-[20px]">
                    <p className={reviewTitleClassName}>오늘 총평</p>
                    <Skeleton className="mt-[12px] h-[96px] rounded-[15.412px]"/>
                </section>
                {/* 첨부 자료 줄 (붙인 링크가 없을 때의 [링크 첨부] 버튼 크기) */}
                <section className="mt-[20px]">
                    <p className={reviewTitleClassName}>첨부 자료</p>
                    <Skeleton className="mt-[12px] h-[52px] rounded-[12px]"/>
                </section>
            </main>
            <div className={`flex h-[calc(88px+env(safe-area-inset-bottom))] items-start gap-[8px] px-[20px] pt-[14px] pb-[env(safe-area-inset-bottom)] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <button type="button" disabled className={`h-[52px] w-[143.28px] flex-none cursor-default ${secondaryButtonClassName} ${labelClassName}`}>임시저장</button>
                <button type="button" disabled className={`h-[52px] min-w-0 flex-1 ${disabledPrimaryButtonClassName} ${labelClassName}`}>{submitLabel}</button>
            </div>
        </div>
    );
}
