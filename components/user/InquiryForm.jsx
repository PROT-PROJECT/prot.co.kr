'use client';

import {useId, useRef, useState} from "react";
import {useForm} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {switchTransitionClassName} from "@/components/app/SwitchTrack";
import GymChangeSheet from "@/components/user/GymChangeSheet";
import InquiryDoneModal from "@/components/user/InquiryDoneModal";
import {clearButtonClassName} from "@/components/app/inputClassNames";
import {disabledPrimaryButtonClassName} from "@/components/app/commonClassNames";
import {FormatInquiryType, InquiryType} from "@/enums/types";
import useGrantedDeviceLocation from "@/hooks/useGrantedDeviceLocation";
import useInquiryCentersQuery from "@/hooks/useInquiryCentersQuery";
import useObjectUrl from "@/hooks/useObjectUrl";
import inquiriesApi from "@/lib/api/inquiriesApi";
import {IMAGE_UPLOAD_ACCEPT} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";
import {getNameInitial} from "@/lib/util/utils";

const titleMaxLength = 50;
const descriptionMaxLength = 1000;
const photoMaxCount = 3;

const defaultValues = {
    type: '',
    title: '',
    description: '',
    is_anonymous: 0,
    photo_imgs: [],
};

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const fieldLabelClassName = `block font-extrabold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`;

const whiteBoxClassName = 'border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

const chipClassName = 'flex h-[33px] max-w-full cursor-pointer items-center rounded-[96.327px] border-[0.963px] px-[7.037px] font-semibold whitespace-nowrap';

const selectedChipClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const otherChipClassName = `${whiteBoxClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-border-default)]`;

const gymCardClassName = 'relative mt-[19.857px] flex h-[65px] items-start rounded-[17.339px] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] pl-[12.04px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

const gymInitialBoxClassName = 'mt-[10.611px] flex size-[41.999px] flex-none items-center justify-center rounded-[11.559px]';

const gymTextClassName = 'mt-[9.818px] ml-[11.99px] flex min-w-0 flex-1 flex-col gap-[3px]';

const gymNoticeText = '운영팀이 직접 확인하고 답변드려요';

const anonymousSwitchOffClassName = 'bg-[var(--prot-color-supporting-0f172a-alpha-13)] dark:bg-[var(--prot-dark-surface-selected)]';

const anonymousSwitchOnClassName = 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

const photoBoxClassName = 'size-[73.999px] flex-none rounded-[11.559px]';

function GymCardChevron() {
    return (
        <span className="relative mt-[19.032px] mr-[19.03px] ml-[12px] block size-[24.005px] flex-none">
            <ThemeImg className="-rotate-90" src="/images/user-mypage-inquiry/icon_chevron_down.svg" darkSrc="/images/user-mypage-inquiry/icon_chevron_down_dark.svg" width={24.0047} height={24.0047} alt=""/>
        </span>
    );
}

function InquiryGymCard({center, isSheetOpen, onOpenSheet}) {
    return (
        <div className={gymCardClassName}>
            <span className={`${gymInitialBoxClassName} bg-[var(--prot-color-surface-brand-subtle)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
                <span className="text-center font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]">{getNameInitial(center.name)}</span>
            </span>
            <span className={gymTextClassName}>
                <span className={`truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{center.name}</span>
                <span className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{gymNoticeText}</span>
            </span>
            <GymCardChevron/>
            <button type="button" aria-label="헬스장 변경" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={onOpenSheet} className="absolute inset-0 cursor-pointer rounded-[17.339px]"/>
        </div>
    );
}

function InquiryGymCardSkeleton() {
    return (
        <div aria-busy="true" className={gymCardClassName}>
            <Skeleton className={gymInitialBoxClassName}/>
            <div className={gymTextClassName}>
                <Skeleton className="my-[4px] h-[16px] w-[120px] max-w-full rounded-[4px]"/>
                <span className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{gymNoticeText}</span>
            </div>
            <GymCardChevron/>
        </div>
    );
}

function InquiryGymSection({isLoading, centers, selectedCenter, isSheetOpen, onOpenSheet}) {
    if (isLoading) return <InquiryGymCardSkeleton/>;

    if (centers === undefined) return null;

    if (selectedCenter === undefined) {
        return <EmptyNotice className="mt-[19.857px]">문의할 헬스장이 없어요</EmptyNotice>;
    }

    return <InquiryGymCard center={selectedCenter} isSheetOpen={isSheetOpen} onOpenSheet={onOpenSheet}/>;
}

function InquiryPhoto({photo, onRemove}) {
    const photoUrl = useObjectUrl(photo);

    return (
        <li className={`relative overflow-clip ${photoBoxClassName} bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]`}>
            <Img src={photoUrl} alt="" className="size-full object-cover"/>
            <button type="button" aria-label="사진 지우기" onClick={onRemove} className={`absolute top-[4px] right-[4px] touch-target ${clearButtonClassName} dark:bg-[var(--prot-dark-background-secondary)]`}>
                <ThemeImg className="flex-none" src="/images/app-common/icon_clear.svg" darkSrc="/images/app-common/icon_clear_dark.svg" width={10} height={10} alt=""/>
            </button>
        </li>
    );
}

export default function InquiryForm() {
    const [isGymSheetOpen, setIsGymSheetOpen] = useState(false);
    const [isDoneModalOpen, setIsDoneModalOpen] = useState(false);
    const [selectedCenterId, setSelectedCenterId] = useState(null);
    const [doneCenter, setDoneCenter] = useState(null);
    const photoInputRef = useRef(null);
    const {register, setValue, watch, reset, handleSubmit} = useForm({defaultValues});
    const selectedInquiryType = watch('type');
    const title = watch('title');
    const description = watch('description');
    const isAnonymous = watch('is_anonymous') === 1;
    const photos = watch('photo_imgs');
    const typeLabelId = useId();
    const titleInputId = useId();
    const descriptionInputId = useId();
    const queryClient = useQueryClient();

    const location = useGrantedDeviceLocation();
    const {data: centers, isLoading: isCentersLoading} = useInquiryCentersQuery(location);

    const storeMutation = useMutation({
        mutationFn: (params) => inquiriesApi.store(params).then(response => response.data.data),
        onSuccess: (inquiry) => {
            queryClient.invalidateQueries({queryKey: ['inquiries', 'summary']});
            queryClient.invalidateQueries({queryKey: ['inquiries', 'index']});
            setDoneCenter(inquiry.center);
            setIsDoneModalOpen(true);
            reset();
        },
        onError: () => queryClient.invalidateQueries({queryKey: ['inquiries', 'centers']}),
    });

    const selectedCenter = centers === undefined ? undefined : centers.find(center => center.id === selectedCenterId) ?? centers[0];
    const isFilled = selectedCenter !== undefined && selectedInquiryType !== '' && title.trim() !== '' && description.trim() !== '';
    const isSubmitDisabled = !isFilled || storeMutation.isPending;

    const submitInquiry = (form) => storeMutation.mutate({...form, center_id: selectedCenter.id});

    const addPhotos = (event) => {
        const nextPhotos = [...photos, ...Array.from(event.target.files)];
        event.target.value = '';

        if (nextPhotos.length > photoMaxCount) showAlert({title: `사진은 ${photoMaxCount}장까지 첨부할 수 있어요`});
        setValue('photo_imgs', nextPhotos.slice(0, photoMaxCount));
    };

    const removePhoto = (photoIndex) => setValue('photo_imgs', photos.filter((_, index) => index !== photoIndex));

    return (
        <form onSubmit={handleSubmit(submitInquiry)}>
            <main className="px-[20px] pb-[96px]">
                <InquiryGymSection isLoading={isCentersLoading} centers={centers} selectedCenter={selectedCenter} isSheetOpen={isGymSheetOpen} onOpenSheet={() => setIsGymSheetOpen(true)}/>

                <p id={typeLabelId} className={`mt-[23.148px] ${fieldLabelClassName}`}>문의 유형</p>
                <div role="radiogroup" aria-labelledby={typeLabelId} className="mt-[10.571px] flex flex-wrap gap-[8px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]">
                    {Object.values(InquiryType).map(inquiryType => {
                        const isSelected = inquiryType === selectedInquiryType;
                        return (
                            <button key={inquiryType} type="button" role="radio" aria-checked={isSelected} onClick={() => setValue('type', inquiryType)} className={`${chipClassName} ${isSelected ? selectedChipClassName : otherChipClassName}`}>
                                <span className="min-w-0 truncate">{FormatInquiryType[inquiryType]}</span>
                            </button>
                        );
                    })}
                </div>

                <label htmlFor={titleInputId} className={`mt-[22px] ${fieldLabelClassName}`}>제목</label>
                <input
                    id={titleInputId}
                    type="text"
                    maxLength={titleMaxLength}
                    {...register('title')}
                    className={`mt-[8.566px] block h-[50.003px] w-full min-w-0 rounded-[11.559px] px-[15.605px] pb-[1.72px] font-semibold text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)] outline-none ${whiteBoxClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)]`}
                />

                <label htmlFor={descriptionInputId} className={`mt-[20.001px] ${fieldLabelClassName}`}>내용</label>
                <textarea
                    id={descriptionInputId}
                    maxLength={descriptionMaxLength}
                    {...register('description')}
                    className={`mt-[8.568px] block h-[128px] w-full resize-none rounded-[var(--prot-shared-cornerradius-11-559266090393066,11.559px)] pt-[18.472px] pr-[18.016px] pl-[15.605px] font-normal outline-none ${bodySmallClassName} ${whiteBoxClassName} ${secondaryTextClassName} dark:border-[var(--prot-dark-border-default)]`}
                />

                <div className="mt-[20.001px] flex items-start">
                    <p className={fieldLabelClassName}>사진 첨부</p>
                    <span className={`mt-[0.146px] ml-[4px] font-semibold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>(선택)</span>
                </div>
                <ul className="mt-[8.577px] flex flex-wrap gap-[8px]">
                    <li className="flex-none">
                        <input ref={photoInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} multiple onChange={addPhotos} className="hidden"/>
                        <button type="button" aria-label="사진 첨부" onClick={() => photoInputRef.current.click()} disabled={photos.length >= photoMaxCount} className={`flex cursor-pointer flex-col items-center border-[0.963px] border-dashed border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-canvas)] pt-[15.962px] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] ${photoBoxClassName}`}>
                            <ThemeImg className="flex-none" src="/images/user-mypage-inquiry/icon_camera.svg" darkSrc="/images/user-mypage-inquiry/icon_camera_dark.svg" width={22.0011} height={22.0011} alt=""/>
                            <span className="relative left-[1.31px] mt-[2px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{`${photos.length}/${photoMaxCount}`}</span>
                        </button>
                    </li>
                    {photos.map((photo, index) => (
                        <InquiryPhoto key={`${photo.name}-${photo.lastModified}-${index}`} photo={photo} onRemove={() => removePhoto(index)}/>
                    ))}
                </ul>

                <div className={`mt-[21.995px] flex h-[68.71px] items-start justify-between gap-[12px] rounded-[var(--prot-shared-cornerradius-13-485810279846191,13.486px)] pr-[17.608px] pl-[17.609px] ${whiteBoxClassName} dark:border-[var(--prot-dark-border-default)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]`}>
                    <span className="mt-[11.605px] flex min-w-0 flex-col gap-[3px]">
                        <span className={`font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>익명으로 접수</span>
                        <span className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>운영팀에 이름이 표시되지 않아요</span>
                    </span>
                    <button type="button" role="switch" aria-checked={isAnonymous} aria-label="익명으로 접수" onClick={() => setValue('is_anonymous', isAnonymous ? 0 : 1)} className={`relative mt-[20.392px] h-[25.999px] w-[44.002px] flex-none cursor-pointer touch-target rounded-[var(--prot-shared-cornerradius-96-32721710205078,96.327px)] transition-colors ${switchTransitionClassName} ${isAnonymous ? anonymousSwitchOnClassName : anonymousSwitchOffClassName}`}>
                        <span className={`absolute top-[1.99px] left-[2px] size-[22.001px] rounded-[var(--prot-shared-cornerradius-11-000568389892578,11.001px)] bg-[var(--prot-color-surface-default)] shadow-[0px_0.963px_2.89px_0px_rgba(0,0,0,0.2)] transition-transform dark:bg-[var(--prot-dark-text-secondary)] dark:shadow-none ${switchTransitionClassName} ${isAnonymous ? 'translate-x-[18.001px]' : ''}`}/>
                    </button>
                </div>
            </main>

            <div className="fixed inset-x-0 bottom-0 mx-auto h-[calc(87.995px+env(safe-area-inset-bottom))] max-w-[var(--app-max-width)] bg-linear-to-b from-[rgba(255,255,255,0)] to-[var(--prot-color-surface-default)] to-28% pt-[13.996px] pr-[20.01px] pb-[env(safe-area-inset-bottom)] pl-[20px] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)]">
                <button type="submit" disabled={isSubmitDisabled} className={`h-[51.997px] w-full border border-transparent text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] outline-none ${isSubmitDisabled ? disabledPrimaryButtonClassName : 'flex cursor-pointer items-center justify-center rounded-[96.327px] bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_5.78px_7.706px_rgba(245,67,54,0.2)] focus-visible:border-[rgba(245,67,54,0.4)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none'}`}>
                    접수하기
                </button>
            </div>

            {selectedCenter !== undefined && (
                <GymChangeSheet isOpen={isGymSheetOpen} onClose={() => setIsGymSheetOpen(false)} centers={centers} selectedCenterId={selectedCenter.id} onSelect={centerId => {
                    setSelectedCenterId(centerId);
                    setIsGymSheetOpen(false);
                }}/>
            )}
            <InquiryDoneModal isOpen={isDoneModalOpen} onClose={() => setIsDoneModalOpen(false)} center={doneCenter}/>
        </form>
    );
}
