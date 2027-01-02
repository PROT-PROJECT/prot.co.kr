'use client';

import {useEffect, useId, useRef, useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import EmptyNotice from "@/components/app/EmptyNotice";
import ReviewReplyBox from "@/components/app/ReviewReplyBox";
import Skeleton from "@/components/app/Skeleton";
import {modalButtonClassName, modalPrimaryButtonClassName} from "@/components/app/DoneModalParts";
import {bottomButtonBarClassName, disabledPrimaryButtonClassName, labelClassName, mediumButtonClassName, mediumPrimaryButtonColorClassName, mediumSecondaryButtonColorClassName, otherChipColorClassName, primaryButtonClassName, selectedChipColorClassName} from "@/components/app/commonClassNames";
import lessonsApi from "@/lib/api/lessonsApi";
import {FormatLessonSatisfaction, FormatSatisfactionKeyword, LessonSatisfaction as Satisfaction, SatisfactionKeyword} from "@/enums/types";
import {REVIEW_MAX_LENGTH} from "@/lib/util/constants";
import {showConfirm} from "@/lib/util/dialog";
import useGoBack from "@/hooks/useGoBack";
import useLeaveConfirm from "@/hooks/useLeaveConfirm";
import {toggleEnumValue} from "@/lib/util/utils";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const notCompletedMessage = '끝난 수업에만 만족도를 남길 수 있어요.';

// 완료된 PT 카드. 트레이너 이름이 길면 줄을 바꾸고 카드가 늘어난다
const lessonCardClassName = 'mx-[20px] mt-[28px] rounded-[18px] border border-[var(--prot-color-supporting-e6e8ec)] bg-[#f7f7f7] pt-[12px] pr-[15px] pb-[18px] pl-[15px] dark:border-[#383838] dark:bg-[#292929]';

// [좋아요], [아쉬워요] (PROT / Button, Size=Medium). 아쉬워요는 1px 테두리 안쪽 여백이 8px 이다
const satisfactionButtonClassName = `${mediumButtonClassName} disabled:cursor-default text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]`;

const sectionTitleClassName = `font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`;

const keywordChipClassName = 'relative flex h-[36px] max-w-full cursor-pointer items-center justify-center rounded-[100px] border px-[14px] font-semibold touch-target text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

const reviewTextareaClassName = `mt-[12px] block h-[140px] w-full resize-none rounded-[12px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] py-[14px] font-normal outline-none select-text focus:border-[rgba(245,67,54,0.4)] placeholder:text-[color:var(--prot-light-text-tertiary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)] ${bodySmallClassName} ${primaryTextClassName}`;

const formBottomPaddingClassName = 'pb-[calc(116px+env(safe-area-inset-bottom))]';

const saveButtonClassName = `h-[52px] w-full ${labelClassName}`;

const satisfactionOptions = [Satisfaction.LIKE, Satisfaction.DISLIKE];

const keywordOptions = Object.values(SatisfactionKeyword);

export default function LessonSatisfactionResponse({lessonId}) {
    const {data: satisfactionData, isLoading, isError, error} = useQuery({
        queryKey: ['lessons', lessonId, 'satisfaction'],
        queryFn: () => lessonsApi.satisfaction(lessonId, {skipAlert: true}).then(res => res.data.data),
        gcTime: 0,
    });

    const router = useRouter();
    // Figma '수업 만족도 / 수업 미완료' (1838:16410)
    const isNotCompleted = error?.response?.data?.message === notCompletedMessage;
    useEffect(() => {
        if (!isNotCompleted) return;
        showConfirm({title: '수업이 아직 끝나지 않았어요', description: '수업이 끝나면 메시지에서\n만족도를 전할 수 있어요.', cancelLabel: null, confirmLabel: '메시지로'})
            .then(isConfirmed => isConfirmed && router.replace('/messages'));
    }, [isNotCompleted, router]);

    if (isLoading) return <LessonSatisfactionSkeleton/>;

    if (isError && satisfactionData === undefined) {
        if (error.response?.status === 403) {
            return <EmptyNotice className="mt-[24px] px-[20px] text-center">{error.response.data.message}</EmptyNotice>;
        }

        return null;
    }

    return <SatisfactionForm lessonId={lessonId} satisfactionData={satisfactionData}/>;
}

function SatisfactionForm({lessonId, satisfactionData}) {
    const queryClient = useQueryClient();
    const reviewInputId = useId();
    const {lesson, review} = satisfactionData;
    const [satisfaction, setSatisfaction] = useState(lesson.satisfaction);
    const [keywords, setKeywords] = useState(satisfactionData.keywords);
    const [reviewText, setReviewText] = useState(review === null ? '' : review.content);
    const [opinion, setOpinion] = useState(satisfactionData.opinion ?? '');
    const [isDoneOpen, setIsDoneOpen] = useState(false);
    const opinionInputId = useId();
    const isDisliked = satisfaction === Satisfaction.DISLIKE;

    const router = useRouter();
    // 보내는 중에 화면을 나가면 '선택한 응답은 그대로예요'가 맞지 않는다
    const isMountedRef = useRef(true);
    useEffect(() => {
        isMountedRef.current = true;
        return () => { isMountedRef.current = false; };
    }, []);

    const saveMutation = useMutation({
        // 기기가 끊긴 것을 알아도 멈추지 않고 보내 실패 창을 띄운다
        networkMode: 'always',
        // 연결 끊김과 서버 오류는 오류 화면 대신 이 화면의 창으로 알린다 (1838:16386)
        mutationFn: (params) => lessonsApi.updateSatisfaction(lessonId, params, {skipErrorPage: true}),
        onError: (error, params) => {
            if (error.response?.status === 404 && isMountedRef.current) {
                showConfirm({title: '수업을 찾을 수 없어요', description: '수업이 없어져 응답을 저장하지 못했어요.', cancelLabel: null, confirmLabel: '메시지로'})
                    .then(isConfirmed => isConfirmed && router.replace('/messages'));
                return;
            }
            if (error.response && error.response.status < 500) return;
            if (!isMountedRef.current) {
                showConfirm({title: '응답을 저장하지 못했어요', description: '수업 메시지에서 다시 남겨 주세요.', cancelLabel: null, confirmLabel: '확인'});
                return;
            }
            showConfirm({
                title: '응답을 저장하지 못했어요',
                description: '선택한 응답은 그대로예요.\n연결을 확인한 뒤 다시 보내 주세요.',
                confirmLabel: '다시 보내기',
                cancelLabel: '돌아가기',
            }).then(isRetry => isRetry && saveMutation.mutate(params));
        },
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({queryKey: ['lessons', lessonId, 'satisfaction']}),
                queryClient.invalidateQueries({queryKey: ['trainers']}),
            ]);
            setSavedDraft(draft);
            setIsDoneOpen(true);
        },
    });

    const draft = JSON.stringify([satisfaction, keywords, reviewText, opinion]);
    const [savedDraft, setSavedDraft] = useState(draft);
    useLeaveConfirm(draft !== savedDraft && !saveMutation.isPending, () => showConfirm({
        title: '응답을 그만둘까요?',
        description: '선택한 응답은 저장되지 않아요.',
        confirmLabel: '그만하기',
        cancelLabel: '계속 작성',
    }));

    const submit = async () => {
        const trimmedReview = reviewText.trim();

        if (trimmedReview === '' && review !== null) {
            const isConfirmed = await showConfirm({
                title: '후기를 삭제할까요?',
                description: review.reply === null ? '후기 글을 비우고 저장하면 남긴 후기가 삭제돼요.' : '후기 글을 비우고 저장하면 남긴 후기와 트레이너 답글이 삭제돼요.',
                confirmLabel: '삭제하고 저장하기',
                isDestructive: true,
            });
            if (!isConfirmed) return;
        }

        saveMutation.mutate({
            satisfaction,
            keywords: satisfaction === Satisfaction.LIKE && keywords.length > 0 ? keywords : null,
            // null 은 후기 삭제다
            review: trimmedReview === '' ? null : trimmedReview,
            opinion: opinion.trim() || null,
        });
    };

    const canSubmit = satisfaction !== null && !saveMutation.isPending;

    // fieldset: 보내는 동안 고친 글이 저장된 것으로 처리되지 않게 입력을 잠근다
    return (
        <fieldset disabled={saveMutation.isPending} className={`min-w-0 ${formBottomPaddingClassName}`}>
            <div className={`${lessonCardClassName} font-bold`}>
                <p className={`whitespace-pre text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${secondaryTextClassName}`}>{`PT ${lesson.round}회차 수업 완료`}</p>
                <p className={`mt-[9px] wrap-anywhere text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{`${lesson.trainer.name} 트레이너`}</p>
            </div>

            <SatisfactionQuestion/>

            <div role="group" aria-label="수업 만족도" className="mt-[34px] grid grid-cols-2 gap-[10px] px-[20px]">
                {satisfactionOptions.map(option => {
                    const isSelected = option === satisfaction;
                    return (
                        <button key={option} type="button" onClick={() => setSatisfaction(option)} aria-pressed={isSelected} className={`${satisfactionButtonClassName} ${isSelected ? mediumPrimaryButtonColorClassName : mediumSecondaryButtonColorClassName}`}>
                            {FormatLessonSatisfaction[option]}
                        </button>
                    );
                })}
            </div>

            <SatisfactionNotice/>

            {satisfaction === Satisfaction.LIKE && (
                <section className="mt-[32px] px-[20px]">
                    <h3 className={sectionTitleClassName}>어떤 점이 좋았나요?</h3>
                    <p className={`mt-[4px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>여러 개 선택할 수 있어요.</p>
                    <ul className="mt-[12px] flex flex-wrap gap-[8px]">
                        {keywordOptions.map(keyword => {
                            const isSelected = keywords.includes(keyword);
                            return (
                                <li key={keyword} className="max-w-full">
                                    <button type="button" aria-pressed={isSelected} onClick={() => setKeywords(previous => toggleEnumValue(previous, keyword, keywordOptions))} className={`${keywordChipClassName} ${isSelected ? selectedChipColorClassName : otherChipColorClassName}`}>
                                        {FormatSatisfactionKeyword[keyword]}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}

            <section className="mt-[32px] px-[20px]">
                <ReviewLabel htmlFor={reviewInputId}/>
                <ReviewNotice/>
                <textarea
                    id={reviewInputId}
                    value={reviewText}
                    onChange={event => setReviewText(event.target.value)}
                    maxLength={REVIEW_MAX_LENGTH}
                    placeholder="수업에서 좋았던 점이나 아쉬웠던 점을 남겨주세요."
                    className={reviewTextareaClassName}
                />
                <p className="mt-[6px] text-right font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{`${reviewText.length} / ${REVIEW_MAX_LENGTH}`}</p>
                {review !== null && review.reply !== null && <ReviewReplyBox label="트레이너 답글" reply={review.reply} className="mt-[12px]"/>}
            </section>

            <section className="mt-[32px] px-[20px]">
                <label htmlFor={opinionInputId} className={`block ${sectionTitleClassName}`}>헬스장 대표에게만 보낼 의견 (선택)</label>
                <p className={`mt-[4px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>이 수업을 진행한 헬스장 대표만 볼 수 있어요. 프로필에는 공개되지 않아요.</p>
                <textarea
                    id={opinionInputId}
                    value={opinion}
                    onChange={event => setOpinion(event.target.value)}
                    maxLength={REVIEW_MAX_LENGTH}
                    placeholder="센터가 개선했으면 하는 점을 적어 주세요."
                    className={reviewTextareaClassName}
                />
            </section>

            <div className={bottomButtonBarClassName}>
                <button type="button" onClick={submit} disabled={!canSubmit} className={`${saveButtonClassName} ${canSubmit ? primaryButtonClassName : disabledPrimaryButtonClassName}`}>{saveMutation.isPending ? '보내는 중...' : '저장하기'}</button>
            </div>

            <SatisfactionDoneModal
                isOpen={isDoneOpen}
                onClose={() => setIsDoneOpen(false)}
                trainerId={lesson.trainer.id}
                isTrainerViewable={satisfactionData.is_trainer_viewable === 1}
                isDisliked={isDisliked}
                hasOpinion={opinion.trim() !== ''}
            />
        </fieldset>
    );
}

function SatisfactionQuestion() {
    return (
        <>
            <h2 className={`mt-[38px] px-[20px] font-bold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>오늘 PT는 어떠셨나요?</h2>
            <p className={`mt-[14px] px-[20px] font-normal text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${secondaryTextClassName}`}>이번 수업에 대한 느낌을 선택해 주세요.</p>
        </>
    );
}

function SatisfactionNotice() {
    return <p className={`mt-[26px] px-[20px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>좋아요 수와 많이 선택된 키워드가 트레이너 프로필에 표시돼요. 누가 선택했는지는 표시되지 않아요.</p>;
}

function ReviewNotice() {
    return <p className={`mt-[4px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>작성한 후기는 이름 첫 글자만 표시되어 트레이너 프로필에 공개돼요. 트레이너는 답글을 달거나 후기를 프로필에 표시하지 않도록 설정할 수 있어요.</p>;
}

function ReviewLabel({htmlFor}) {
    const LabelTag = htmlFor === undefined ? 'p' : 'label';

    return (
        <LabelTag htmlFor={htmlFor} className={`flex items-baseline gap-[4px] ${sectionTitleClassName}`}>
            후기
            <span className={`font-semibold ${bodySmallClassName} text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>(선택)</span>
        </LabelTag>
    );
}

function LessonSatisfactionSkeleton() {
    return (
        <div aria-busy="true" className={formBottomPaddingClassName}>
            <div className={lessonCardClassName}>
                <div className="py-[3px]">
                    <Skeleton className="h-[14px] w-[132px] rounded-[4px]"/>
                </div>
                <div className="mt-[9px] py-[4px]">
                    <Skeleton className="h-[20px] w-[120px] rounded-[4px]"/>
                </div>
            </div>

            <SatisfactionQuestion/>

            <div className="mt-[34px] grid grid-cols-2 gap-[10px] px-[20px]">
                {satisfactionOptions.map(option => (
                    <button key={option} type="button" disabled className={`${satisfactionButtonClassName} ${mediumSecondaryButtonColorClassName}`}>{FormatLessonSatisfaction[option]}</button>
                ))}
            </div>

            <SatisfactionNotice/>

            <div className="mt-[32px] px-[20px]">
                <ReviewLabel/>
                <ReviewNotice/>
                <Skeleton className="mt-[12px] h-[140px] w-full rounded-[12px]"/>
            </div>

            <div className={bottomButtonBarClassName}>
                <button type="button" disabled className={`${saveButtonClassName} ${disabledPrimaryButtonClassName}`}>저장하기</button>
            </div>
        </div>
    );
}

function SatisfactionDoneModal({isOpen, onClose, trainerId, isTrainerViewable, isDisliked, hasOpinion}) {
    const titleId = useId();
    const goBack = useGoBack('/messages');
    const buttonClassName = `${modalButtonClassName} w-full ${modalPrimaryButtonClassName}`;

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName=""
            labelledBy={titleId}
            sidePaddingClassName="px-[16px]"
            panelClassName="flex flex-col gap-[16px] rounded-[22.091px] border-[1.381px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] p-[20px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]"
        >
            <div className="flex flex-col gap-[6px]">
                <h2 id={titleId} className="font-semibold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]">{hasOpinion ? '의견을 전달했어요' : '응답을 저장했어요'}</h2>
                <p className={`font-normal whitespace-pre-line ${bodySmallClassName} ${primaryTextClassName}`}>{hasOpinion ? '수업 당시 헬스장 대표만 의견을 볼 수 있어요.\n트레이너 프로필에는 공개되지 않아요.' : '선택한 응답을 저장했어요.'}</p>
            </div>
            {hasOpinion ? (
                <button type="button" onClick={goBack} className={buttonClassName}>메시지로 돌아가기</button>
            ) : isTrainerViewable && !isDisliked ? (
                <Link href={`/trainers/${trainerId}`} replace className={buttonClassName}>트레이너 프로필 보기</Link>
            ) : (
                <button type="button" onClick={onClose} className={buttonClassName}>확인</button>
            )}
        </CenterModal>
    );
}
