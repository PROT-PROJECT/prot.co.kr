'use client';

import {useId, useRef, useState} from "react";
import {useRouter} from "next/navigation";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import InfoTip from "@/components/app/InfoTip";
import SwitchTrack from "@/components/app/SwitchTrack";
import NoticePreviewPanel from "@/components/owner/NoticePreviewPanel";
import ControlledInputEditor from "@/components/ControlledInputEditor";
import useGoBack from "@/hooks/useGoBack";
import useImageAttachments, {toImageParams} from "@/hooks/useImageAttachments";
import ownerNoticesApi from "@/lib/api/owner/ownerNoticesApi";
import {FormatNoticeStatus, NoticeStatus} from "@/enums/statuses";
import {FormatNoticeAudience, FormatNoticeType, NoticeAudience, NoticeType} from "@/enums/types";
import {IMAGE_UPLOAD_ACCEPT, NOTICE_DELETE_CONFIRM} from "@/lib/util/constants";
import {formatDate, formatDateTime, hasEditorContent} from "@/lib/util/utils";
import {showConfirm} from "@/lib/util/dialog";
import {bodySmallClassName, captionClassName, errorTextClassName, labelClassName, labelSmallClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";

const createTexts = {heading: '게시글 작성', submitLabel: '게시하기'};
const editTexts = {heading: '게시글 수정', submitLabel: '저장하기'};

const categoryChips = [NoticeType.NOTICE, NoticeType.EVENT];

const eventPushDescription = '제목 앞에 (광고)를 붙여 마케팅 수신에 동의한 분에게만 발송 (밤 9시부터 아침 8시 사이에 발행하면 아침 8시에 발송)';

const publishOptions = [
    {key: NoticeStatus.PUBLISHED, description: '즉시 회원 앱에 노출'},
    {key: NoticeStatus.SCHEDULED, description: '지정한 시각에 자동 발행'},
    {key: NoticeStatus.DRAFT, description: '나만 보기 (비공개)'},
];

const audienceOptions = [NoticeAudience.ALL, NoticeAudience.PT, NoticeAudience.MEMBERSHIP, NoticeAudience.TRAINER];

const titleMaxLength = 20;
const imageMaxCount = 5;

const createValues = {
    type: NoticeType.NOTICE,
    title: '',
    description: '',
    status: NoticeStatus.PUBLISHED,
    publishedAt: '',
    startedOn: '',
    endedOn: '',
    isBanner: false,
    isPush: true,
    audiences: [NoticeAudience.ALL],
};

const getEditValues = (notice) => ({
    type: notice.type,
    title: notice.title,
    description: notice.description ?? '',
    status: notice.status === NoticeStatus.ENDED ? NoticeStatus.PUBLISHED : notice.status,
    publishedAt: notice.status === NoticeStatus.SCHEDULED ? formatDateTime(notice.published_at).replace(' ', 'T') : '',
    startedOn: notice.started_on ?? '',
    endedOn: notice.ended_on ?? '',
    isBanner: notice.is_banner === 1,
    isPush: notice.is_push === 1,
    audiences: notice.audiences,
});

const toDateParam = (dateText) => (dateText === '' ? null : dateText);

const toNoticeParams = (values, images, status) => ({
    type: values.type,
    title: values.title.trim(),
    description: hasEditorContent(values.description) ? values.description : null,
    status,
    published_at: status === NoticeStatus.SCHEDULED ? `${values.publishedAt.replace('T', ' ')}:00` : null,
    started_on: toDateParam(values.startedOn),
    ended_on: toDateParam(values.endedOn),
    is_banner: values.isBanner ? 1 : 0,
    is_push: values.isPush ? 1 : 0,
    audiences: values.audiences,
    imgs: toImageParams(images),
});

const placeholderClassName = 'placeholder:text-[color:var(--prot-color-supporting-757575)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]';

const dateInputClassName = `h-[38px] w-full rounded-[14.33px] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[12px] font-normal outline-none ${bodySmallClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:[color-scheme:dark]`;

const fieldLabelClassName = `block font-bold ${bodySmallClassName} ${secondaryTextClassName}`;

const headerButtonClassName = `flex h-[37.988px] flex-none cursor-pointer items-center justify-center rounded-[14.33px] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${labelSmallClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]`;

const sideCardClassName = 'rounded-[var(--prot-shared-cornerradius-25-793720245361328,25.794px)] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1.433px_1.433px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const writeCardClassName = 'min-w-0 flex-1 overflow-clip rounded-[var(--prot-shared-cornerradius-25-793720245361328,25.794px)] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[14.15px] pr-[21.56px] pb-[54.58px] pl-[20.9px] shadow-[0px_1.433px_2.866px_0px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none';

const selectedOptionClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-supporting-fff4f2)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)]';
const unselectedOptionClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]';

const publishOptionClassName = 'flex h-[53.837px] w-full cursor-pointer items-start rounded-[var(--prot-shared-cornerradius-15-762828826904297,15.763px)] border-[1.433px] pt-[7.71px] pl-[11.71px] text-left';

const audienceOptionClassName = 'flex h-[38px] w-full cursor-pointer items-center gap-[10px] rounded-[14.33px] border-[1.433px] px-[12px] text-left';

const deleteButtonClassName = `w-[77px] text-[color:var(--prot-color-text-muted-contrast)] dark:text-[color:var(--prot-dark-text-primary)] ${headerButtonClassName}`;

const imageBoxClassName = 'size-[95.981px] flex-none rounded-[var(--prot-shared-cornerradius-17-19581413269043,17.196px)]';

export default function NoticeForm({noticeId}) {
    const isEdit = noticeId !== undefined;
    const {data: notice, isFetchedAfterMount, isPlaceholderData, isError} = useQuery({
        queryKey: ['owner', 'notices', 'detail', noticeId],
        queryFn: () => ownerNoticesApi.show(noticeId).then(response => response.data.data),
        enabled: isEdit,
    });

    if (!isEdit) return <NoticeFields notice={null}/>;
    if (isError) return null;
    if (!isFetchedAfterMount || isPlaceholderData) return <NoticeFormSkeleton/>;

    return <NoticeFields key={notice.id} notice={notice}/>;
}

function NoticeFields({notice}) {
    const isEdit = notice !== null;
    const texts = isEdit ? editTexts : createTexts;
    const router = useRouter();
    const queryClient = useQueryClient();
    const goBack = useGoBack('/owner/notices');
    const titleInputId = useId();
    const bodyLabelId = useId();
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const imageInputRef = useRef(null);
    const {register, control, setValue, getValues} = useForm({defaultValues: isEdit ? getEditValues(notice) : createValues});
    const values = useWatch({control});
    const {images, addFiles: handleImageChange, removeImage} = useImageAttachments({
        initialImages: isEdit ? notice.imgs : [],
        maxCount: imageMaxCount,
        exceedMessage: `이미지는 ${imageMaxCount}장까지 올릴 수 있어요`,
    });

    const saveMutation = useMutation({
        mutationFn: (status) => {
            const params = toNoticeParams(getValues(), images, status);
            return isEdit ? ownerNoticesApi.update(notice.id, params) : ownerNoticesApi.store(params);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ['owner', 'notices']});
            router.replace('/owner/notices');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: () => ownerNoticesApi.destroy(notice.id),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({queryKey: ['owner', 'notices', 'list']}),
                queryClient.invalidateQueries({queryKey: ['owner', 'notices', 'summary']}),
            ]);
            router.replace('/owner/notices');
        },
    });

    const confirmDelete = async () => {
        const isConfirmed = await showConfirm(NOTICE_DELETE_CONFIRM);

        if (isConfirmed) deleteMutation.mutate();
    };

    const isSaving = saveMutation.isPending || deleteMutation.isPending;
    const isTitleEmpty = values.title.trim() === '';
    const isPeriodReversed = values.startedOn !== '' && values.endedOn !== '' && values.endedOn < values.startedOn;
    const canSaveDraft = !isTitleEmpty && values.audiences.length > 0 && !isPeriodReversed;
    const canPublish = canSaveDraft && hasEditorContent(values.description) && (values.status !== NoticeStatus.SCHEDULED || values.publishedAt !== '');

    const toggleAudience = audience => {
        const audiences = getValues('audiences');
        setValue('audiences', audiences.includes(audience) ? audiences.filter(key => key !== audience) : [...audiences, audience]);
    };

    const getPreviewDate = () => {
        if (values.status === NoticeStatus.SCHEDULED && values.publishedAt !== '') return formatDate(values.publishedAt.slice(0, 10), '.');
        const isAlreadyPublished = isEdit && (notice.status === NoticeStatus.PUBLISHED || notice.status === NoticeStatus.ENDED);
        if (values.status === NoticeStatus.PUBLISHED && isAlreadyPublished) return formatDate(notice.published_at, '.');
        return formatDate(new Date(), '.');
    };

    return (
        <div className="px-[28px] pt-[27.57px] pb-[57.9px]">
            <div className="flex h-[37.988px] items-start justify-between gap-[12px]">
                <div className="flex min-w-0 items-start">
                    <button
                        type="button"
                        aria-label="뒤로가기"
                        onClick={goBack}
                        className="flex size-[37.988px] flex-none cursor-pointer items-center justify-center rounded-[14.33px] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]"
                    >
                        <ThemeImg className="size-[14px] rotate-180" src="/images/owner-notices/icon_back.svg" darkSrc="/images/owner-notices/icon_back_dark.svg" width={14} height={14} alt=""/>
                    </button>
                    <h1 className={`mt-[3.45px] ml-[14px] truncate font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{texts.heading}</h1>
                </div>
                <div className="-mr-[2.76px] mt-[2.006px] flex flex-none items-center gap-[6px]">
                    {isEdit ? (
                        <button type="button" aria-haspopup="dialog" onClick={confirmDelete} disabled={isSaving} className={deleteButtonClassName}>
                            삭제하기
                        </button>
                    ) : (
                        <button type="button" onClick={goBack} disabled={isSaving} className={deleteButtonClassName}>
                            삭제하기
                        </button>
                    )}
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        aria-expanded={isPreviewOpen}
                        onClick={() => setIsPreviewOpen(true)}
                        className={`w-[96.067px] gap-[10.992px] ${primaryTextClassName} ${headerButtonClassName}`}
                    >
                        <ThemeImg className="size-[15.003px] flex-none" src="/images/owner-notices/icon_preview.svg" darkSrc="/images/owner-notices/icon_preview_dark.svg" width={15} height={15} alt=""/>
                        미리보기
                    </button>
                    <button type="button" onClick={() => saveMutation.mutate(NoticeStatus.DRAFT)} disabled={!canSaveDraft || isSaving} className={`w-[63.866px] ${primaryTextClassName} ${headerButtonClassName}`}>
                        임시저장
                    </button>
                    <button
                        type="button"
                        onClick={() => saveMutation.mutate(values.status)}
                        disabled={!canPublish || isSaving}
                        className={`flex h-[37.988px] w-[99.922px] flex-none cursor-pointer items-center justify-center gap-[10.992px] rounded-[14.33px] bg-[var(--prot-color-brand-primary)] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_5.732px_8.598px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`}
                    >
                        <ThemeImg className="size-[15.992px] flex-none" src="/images/owner-notices/icon_publish.svg" darkSrc="/images/owner-notices/icon_publish_dark.svg" width={16} height={16} alt=""/>
                        {texts.submitLabel}
                    </button>
                </div>
            </div>

            <div className="mt-[21.54px] flex items-start gap-[15.56px]">
                <div className={writeCardClassName}>
                    <p id={`${titleInputId}-category`} className={fieldLabelClassName}>분류</p>
                    <div className="mt-[6.71px] -ml-[0.33px] w-fit">
                        <div role="radiogroup" aria-labelledby={`${titleInputId}-category`} className="flex items-center gap-[var(--prot-shared-itemspacing-8,8px)]">
                            {categoryChips.map(type => {
                                const isSelected = type === values.type;
                                return (
                                    <button
                                        key={type}
                                        type="button"
                                        role="radio"
                                        aria-checked={isSelected}
                                        onClick={() => setValue('type', type)}
                                        className={`flex h-[44px] flex-none cursor-pointer items-center justify-center rounded-[14.33px] border-[1.433px] px-[19.567px] font-bold whitespace-nowrap ${labelClassName} ${isSelected
                                            ? 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary-alpha-8)] text-[color:var(--prot-color-text-accent-contrast)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]'
                                            : `${unselectedOptionClassName} ${secondaryTextClassName}`}`}
                                    >
                                        {FormatNoticeType[type]}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-[11.55px]">
                        <div className="flex items-center gap-[4px]">
                            <p id={`${titleInputId}-period`} className={fieldLabelClassName}>기간</p>
                            <InfoTip label="기간 안내">종료일이 지나면 종료로 바뀌어요. 비워두면 기간 없이 게시돼요.</InfoTip>
                        </div>
                        <div role="group" aria-labelledby={`${titleInputId}-period`} className="mt-[5.29px] flex items-center gap-[8px]">
                            <input type="date" aria-label="시작일" {...register('startedOn')} className={dateInputClassName}/>
                            <span aria-hidden="true" className={`flex-none ${bodySmallClassName} ${secondaryTextClassName}`}>-</span>
                            <input type="date" aria-label="종료일" min={values.startedOn === '' ? undefined : values.startedOn} {...register('endedOn')} className={dateInputClassName}/>
                        </div>
                        {isPeriodReversed && <p className={`mt-[4px] font-normal ${bodySmallClassName} ${errorTextClassName}`}>종료일을 시작일과 같은 날이나 그 뒤로 넣어주세요.</p>}
                    </div>

                    <label htmlFor={titleInputId} className={`mt-[11.55px] ${fieldLabelClassName}`}>제목</label>
                    <div className="mt-[5.29px] flex h-[47.991px] items-start overflow-clip rounded-[var(--prot-shared-cornerradius-17-19581413269043,17.196px)] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <input
                            id={titleInputId}
                            type="text"
                            maxLength={titleMaxLength}
                            placeholder="제목을 입력하세요"
                            {...register('title')}
                            className={`mt-[11.85px] ml-[15.13px] h-[20px] min-w-0 flex-1 bg-transparent font-bold outline-none ${bodySmallClassName} ${primaryTextClassName} ${placeholderClassName}`}
                        />
                        <span className={`mt-[21.44px] mr-[16.57px] ml-[8px] flex-none font-normal whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-color-supporting-757575)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                            {values.title.length}/{titleMaxLength}
                        </span>
                    </div>

                    <p id={bodyLabelId} className={`mt-[16.99px] ${fieldLabelClassName}`}>본문</p>
                    <div className={`mt-[5.28px] ${primaryTextClassName}`}>
                        <ControlledInputEditor control={control} name="description" height={342.484} labelledBy={bodyLabelId}/>
                    </div>

                    <p className={`mt-[17.13px] ${fieldLabelClassName}`}>이미지({images.length}/{imageMaxCount})</p>
                    <div className="mt-[6px] flex flex-wrap items-start gap-[11.99px]">
                        <input ref={imageInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} multiple onChange={handleImageChange} className="hidden"/>
                        <button
                            type="button"
                            onClick={() => imageInputRef.current.click()}
                            disabled={images.length >= imageMaxCount}
                            className={`flex cursor-pointer flex-col items-center border-[1.433px] border-dashed border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-supporting-f5f7fb)] pt-[28px] disabled:cursor-default disabled:opacity-40 dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] ${imageBoxClassName}`}
                        >
                            <ThemeImg className="size-[17.998px] flex-none" src="/images/owner-notices/icon_image_add.svg" darkSrc="/images/owner-notices/icon_image_add_dark.svg" width={18} height={18} alt=""/>
                            <span className={`mt-[2.99px] font-bold whitespace-nowrap ${captionClassName} ${tertiaryTextClassName}`}>이미지 추가</span>
                        </button>
                        {images.map(image => (
                            <div key={image.key} className={`relative overflow-hidden bg-[var(--prot-color-supporting-c7c7c7)] dark:border dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] ${imageBoxClassName}`}>
                                <Img className="size-full object-cover" src={image.url} alt=""/>
                                <button
                                    type="button"
                                    aria-label="이미지 빼기"
                                    onClick={() => removeImage(image.key)}
                                    className={`absolute top-[6.12px] left-[68.7px] flex size-[20px] cursor-pointer items-center justify-center font-['Segoe_UI_Symbol',sans-serif] font-normal ${captionClassName} text-[color:var(--prot-color-supporting-6d6d6d)] dark:text-[color:var(--prot-dark-text-secondary)]`}
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex w-[319.928px] flex-none flex-col gap-[15.99px]">
                    <section aria-labelledby={`${titleInputId}-publish`} className={`px-[19.13px] pt-[17.13px] pb-[11.7px] dark:drop-shadow-none ${sideCardClassName}`}>
                        <h2 id={`${titleInputId}-publish`} className={`font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>발행 설정</h2>
                        <p id={`${titleInputId}-status`} className={`mt-[9.57px] font-bold ${bodySmallClassName} ${secondaryTextClassName}`}>게시 상태</p>
                        <div role="radiogroup" aria-labelledby={`${titleInputId}-status`} className="mt-[5.28px] flex flex-col gap-[8px]">
                            {publishOptions.map(option => {
                                const isSelected = option.key === values.status;
                                return (
                                    <button
                                        key={option.key}
                                        type="button"
                                        role="radio"
                                        aria-checked={isSelected}
                                        onClick={() => setValue('status', option.key)}
                                        className={`${publishOptionClassName} ${isSelected ? selectedOptionClassName : unselectedOptionClassName}`}
                                    >
                                        <span className={`mt-[8.77px] flex size-[17.998px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-8-99914264678955,8.999px)] border-[1.433px] ${isSelected ? 'border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]' : 'border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-text-secondary)]'}`}>
                                            {isSelected && <span className="size-[8.999px] rounded-[var(--prot-shared-cornerradius-4-499571323394775,4.5px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>}
                                        </span>
                                        <span className="ml-[10px] flex min-w-0 flex-col gap-[3px]">
                                            <span className={`truncate font-bold ${labelClassName} ${isSelected ? primaryTextClassName : secondaryTextClassName}`}>{FormatNoticeStatus[option.key]}</span>
                                            <span className={`truncate font-normal text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] ${tertiaryTextClassName}`}>{option.description}</span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        {values.status === NoticeStatus.SCHEDULED && (
                            <div className="mt-[8px]">
                                <input
                                    type="datetime-local"
                                    aria-label="예약 발행 시각"
                                    {...register('publishedAt')}
                                    className={dateInputClassName}
                                />
                            </div>
                        )}

                        <div className="mt-[15px] flex items-start justify-between gap-[12px]">
                            <div className="min-w-0">
                                <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>상단 배너</p>
                                <p className={`mt-[3px] font-normal ${captionClassName} ${tertiaryTextClassName}`}>목록 맨 위에 노출(최대 3개)</p>
                            </div>
                            <button type="button" role="switch" aria-checked={values.isBanner} aria-label="상단 배너" onClick={() => setValue('isBanner', !getValues('isBanner'))} className="mt-[6.28px] flex-none cursor-pointer rounded-full">
                                <SwitchTrack isOn={values.isBanner} size="small"/>
                            </button>
                        </div>
                        <div className="mt-[15px] flex items-start justify-between gap-[12px]">
                            <div className="min-w-0">
                                <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>푸시 알림 발송</p>
                                <p className={`mt-[3px] font-normal ${captionClassName} ${tertiaryTextClassName}`}>{values.type === NoticeType.EVENT ? eventPushDescription : '발행 시 회원에게 알림'}</p>
                            </div>
                            <button type="button" role="switch" aria-checked={values.isPush} aria-label="푸시 알림 발송" onClick={() => setValue('isPush', !getValues('isPush'))} className="mt-[6.29px] flex-none cursor-pointer rounded-full">
                                <SwitchTrack isOn={values.isPush} size="small"/>
                            </button>
                        </div>
                    </section>

                    <section aria-labelledby={`${titleInputId}-audience`} className={`px-[18.57px] pt-[16.13px] pb-[14.5px] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)] ${sideCardClassName}`}>
                        <h2 id={`${titleInputId}-audience`} className={`ml-[0.56px] font-bold ${bodySmallClassName} ${secondaryTextClassName}`}>노출 대상</h2>
                        <div className="mt-[6.44px] flex flex-col gap-[8px]">
                            {audienceOptions.map(audience => {
                                const isChecked = values.audiences.includes(audience);
                                return (
                                    <button
                                        key={audience}
                                        type="button"
                                        role="checkbox"
                                        aria-checked={isChecked}
                                        onClick={() => toggleAudience(audience)}
                                        className={`${audienceOptionClassName} ${isChecked ? selectedOptionClassName : unselectedOptionClassName}`}
                                    >
                                        {isChecked ? (
                                            <span className="relative size-[15.992px] flex-none rounded-[7.165px] border-[1.433px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]">
                                                <ThemeImg className="absolute top-[1.07px] left-[1.07px] size-[10.991px]" src="/images/owner-notices/icon_checkbox_check.svg" darkSrc="/images/owner-notices/icon_checkbox_check_dark.svg" width={11} height={11} alt=""/>
                                            </span>
                                        ) : (
                                            <span className="size-[16px] flex-none rounded-[4px] border border-[#8a8a8a] dark:border-[#777]"/>
                                        )}
                                        <span className={`min-w-0 flex-1 truncate font-semibold ${labelSmallClassName} ${isChecked ? primaryTextClassName : secondaryTextClassName}`}>{FormatNoticeAudience[audience]}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                </div>
            </div>

            <NoticePreviewPanel
                isOpen={isPreviewOpen}
                onClose={() => setIsPreviewOpen(false)}
                post={{type: values.type, title: values.title, description: values.description, imageUrls: images.map(image => image.url), date: getPreviewDate()}}
            />
        </div>
    );
}

function NoticeFormSkeleton() {
    return (
        <div aria-busy="true" className="px-[28px] pt-[27.57px] pb-[57.9px]">
            <div className="flex h-[37.988px] items-start justify-between gap-[12px]">
                <div className="flex items-start">
                    <Skeleton className="size-[37.988px] rounded-[14.33px]"/>
                    <Skeleton className="mt-[9px] ml-[14px] h-[20px] w-[120px] rounded-[4px]"/>
                </div>
                <Skeleton className="mt-[2.006px] h-[37.988px] w-[360px] rounded-[14.33px]"/>
            </div>
            <div className="mt-[21.54px] flex items-start gap-[15.56px]">
                <div className={writeCardClassName}>
                    <Skeleton className="h-[14px] w-[32px] rounded-[4px]"/>
                    <Skeleton className="mt-[9px] h-[44px] w-[180px] rounded-[14.33px]"/>
                    <Skeleton className="mt-[20px] h-[47.991px] rounded-[17.196px]"/>
                    <Skeleton className="mt-[28px] h-[342.484px] rounded-[17.196px]"/>
                    <Skeleton className="mt-[23px] size-[95.981px] rounded-[17.196px]"/>
                </div>
                <div className="flex w-[319.928px] flex-none flex-col gap-[15.99px]">
                    <Skeleton className="h-[343.44px] rounded-[25.794px]"/>
                    <Skeleton className="h-[230px] rounded-[25.794px]"/>
                </div>
            </div>
        </div>
    );
}
