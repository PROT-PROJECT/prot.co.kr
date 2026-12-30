'use client';

import {useId, useRef, useState} from "react";
import {useForm} from "react-hook-form";
import {useRouter} from "next/navigation";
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
import useLeaveConfirm from "@/hooks/useLeaveConfirm";
import useObjectUrl from "@/hooks/useObjectUrl";
import inquiriesApi from "@/lib/api/inquiriesApi";
import {IMAGE_UPLOAD_ACCEPT} from "@/lib/util/constants";
import {showConfirm} from "@/lib/util/dialog";
import {getNameInitial, isNetworkOrServerError} from "@/lib/util/utils";

// 문의/건의 입력 영역과 화면 아래 접수하기 띠. Figma 문의/건의(1:5379), 다크(31:26080) 기준
// 좌표는 Figma 본문 스크롤 영역(상태바 아래 y 55) 기준이다
// 헬스장 카드는 헬스장변경(1:5503) 바텀시트를, 접수하기는 문의 완료(1:5612) 모달을 띄운다
// Figma 는 카드 위에 투명하게 겹친 헬스장 변경 Badge 에 시트 연결을, 오른쪽 화살표에 마이(1:5194) 이동을 걸었다. 보이는 것은 카드와 화살표뿐이라 카드 전체가 시트를 띄우게 한다 (퍼블리싱 결정.md)
// 헬스장 카드는 문의할 헬스장 목록(GET /api/inquiries/centers)의 첫 행인 지금 센터로 시작하고, 시트에서 고른 센터의 id 를 center_id 로 보낸다 (14)
// 카드 원 안 글자(Figma "S")는 영문 이름 컬럼이 없어 센터 이름 첫 글자다 (상담 헬스장 카드와 같다)
// 입력칸과 문의 유형은 비어 있는 상태로 시작한다. Figma 에 그려진 제목, 내용, 선택된 유형은 입력 예시라 초기값으로 넣지 않는다
// 문의 유형, 제목, 내용을 다 채우기 전에는 접수하기를 누를 수 없다 (예약 화면과 같게 PROT / Button Disabled 모습)
// 접수하기는 POST /api/inquiries 에 center_id, type, title, description, is_anonymous(1, 0), photo_imgs(사진 파일)를 FormData 로 보내고 문의 완료 모달을 띄운다
// 접수한 뒤에는 입력칸, 유형, 사진, 익명을 비워 같은 문의를 다시 접수하지 않게 한다 (고른 헬스장은 그대로 둔다)
// 사진 첨부는 기기 사진(파일 선택)을 최대 3장 고른다. 고른 사진 칸과 지우기 버튼은 Figma 에 없어 첨부 칸과 같은 크기, 모서리로 그린다
// 고른 사진 칸, 지우기 버튼 모습은 지금 모습 그대로 쓴다 (사용자 지시 11-25). 확인창 문구는 시안(회원 · 문의·사진 첨부)을 따른다
// 익명으로 접수 스위치는 퍼블리싱한 꺼진 모습(Figma 값) 그대로 두고 누르면 켜고 끈다. 켠 모습은 Figma 에 없어 공용 스위치(SwitchTrack)처럼 바탕을 brand primary 로, 손잡이를 오른쪽(왼쪽과 같은 간격)으로 옮긴다
// 위치 권한을 이미 받은 사람이면 기기 위치를 GET /api/inquiries/centers 에 latitude, longitude 로 보내 헬스장변경 시트 카드에 거리를 그린다 (useGrantedDeviceLocation. 권한 창은 띄우지 않는다)

// 서버 규칙과 같은 글자 수, 사진 수 (백엔드 Inquiry::TITLE_MAX_LENGTH, DESCRIPTION_MAX_LENGTH, MAX_PHOTO_COUNT)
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

// 흰 바탕 상자(입력칸, 유형 칩, 익명 카드). 다크 시안은 그림자가 없다
const whiteBoxClassName = 'border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

// PROT / Badge (Size=Small). 유형 이름은 바뀔 수 있는 값이라 폭을 고정하지 않는다
// Figma 문의 유형은 3칸씩 두 줄이고 높이 44px 알약 버튼에 SemiBold 14px 다 (사용자 지시 12-23)
const chipClassName = 'flex h-[33px] min-w-0 touch-target relative cursor-pointer items-center justify-center rounded-[96.327px] border-[0.963px] px-[7.037px] font-semibold whitespace-nowrap';

const selectedChipClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const otherChipClassName = `${whiteBoxClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-border-default)]`;

// PROT / Card (Kind=Content 33). 불러오는 중 카드도 같은 상자를 쓴다
const gymCardClassName = 'relative mt-[19.857px] flex h-[65px] items-start rounded-[17.339px] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] pl-[12.04px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

const gymInitialBoxClassName = 'mt-[10.611px] flex size-[41.999px] flex-none items-center justify-center rounded-[11.559px]';

// 센터명 묶음. 글자는 화살표 12px 앞에서 멈춘다 (360px 폭에서도 안내 문구가 잘리지 않게)
const gymTextClassName = 'mt-[9.818px] ml-[11.99px] flex min-w-0 flex-1 flex-col gap-[3px]';

const gymNoticeText = '운영팀이 직접 확인하고 답변드려요';

// 익명으로 접수 스위치 바탕. 꺼진 모습은 Figma 값, 켠 모습은 공용 스위치(SwitchTrack)의 켠 바탕이다
const anonymousSwitchOffClassName = 'bg-[var(--prot-color-supporting-0f172a-alpha-13)] dark:bg-[var(--prot-dark-surface-selected)]';

const anonymousSwitchOnClassName = 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

// 사진 첨부 칸, 고른 사진 칸. 사진 개수 글자는 Figma 에서 상자 가운데보다 1.31px 오른쪽에 있다
const photoBoxClassName = 'size-[73.999px] flex-none rounded-[11.559px]';

function GymCardChevron() {
    return (
        <span className="relative mt-[19.032px] mr-[19.03px] ml-[12px] block size-[24.005px] flex-none">
            <ThemeImg className="-rotate-90" src="/images/user-mypage-inquiry/icon_chevron_down.svg" darkSrc="/images/user-mypage-inquiry/icon_chevron_down_dark.svg" width={24.0047} height={24.0047} alt=""/>
        </span>
    );
}

// 문의 받을 헬스장 카드. 카드 전체를 덮는 버튼이 헬스장변경 시트를 띄운다
// center: 고른 센터, isSheetOpen: 시트가 열렸는지, onOpenSheet: 카드를 눌렀을 때
function InquiryGymCard({center, isSheetOpen, onOpenSheet}) {
    return (
        <div className={gymCardClassName}>
            <span className={`${gymInitialBoxClassName} bg-[var(--prot-color-surface-brand-subtle)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
                <span className="text-center font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]">{getNameInitial(center.name)}</span>
            </span>
            {/* 센터명은 API 값이라 한 줄로 자른다 */}
            <span className={gymTextClassName}>
                <span className={`truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{center.name}</span>
                <span className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{gymNoticeText}</span>
            </span>
            <GymCardChevron/>
            {/* 카드 전체를 덮는 누르는 영역 */}
            <button type="button" aria-label="헬스장 변경" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={onOpenSheet} className="absolute inset-0 cursor-pointer rounded-[17.339px]"/>
        </div>
    );
}

// 헬스장 목록을 받기 전 카드. 원 안 글자는 원째로, 센터명(16px, 줄 24px)은 막대로 그리고 안내 문구와 화살표는 그대로 그린다
// Skeleton 이 div 라 센터명 묶음을 span 대신 div 로 감싼다 (span 안에 div 를 두지 않는다)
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

// 헬스장 카드 자리. 불러오는 중이면 자리 카드, 목록이 비었으면 안내 한 줄, 아니면 고른 센터 카드를 그린다
// isLoading: 목록을 불러오는 중인지, centers: 문의할 헬스장 목록 (불러오지 못하면 undefined), selectedCenter: 고른 센터 (목록이 비었으면 undefined)
// isSheetOpen, onOpenSheet: 헬스장변경 시트가 열렸는지와 카드를 눌렀을 때
function InquiryGymSection({isLoading, centers, selectedCenter, isSheetOpen, onOpenSheet}) {
    if (isLoading) return <InquiryGymCardSkeleton/>;

    // 불러오지 못하면 axiosInstance 가 알림이나 오류 화면을 띄운다
    if (centers === undefined) return null;

    if (selectedCenter === undefined) {
        return <EmptyNotice className="mt-[19.857px]">문의할 헬스장이 없어요</EmptyNotice>;
    }

    return <InquiryGymCard center={selectedCenter} isSheetOpen={isSheetOpen} onOpenSheet={onOpenSheet}/>;
}

// 고른 사진 한 장. 고른 파일을 그 자리에서 보여 주고 지우기 버튼으로 뺀다
// 첨부 칸과 같은 크기, 모서리의 사진 칸 오른쪽 위에 입력칸 지우기 버튼(clearButtonClassName)을 둔다
// photo: 고른 사진 파일, onRemove: 지우기 버튼을 눌렀을 때
function InquiryPhoto({photo, onRemove}) {
    // 파일을 보여 줄 주소. 사진을 빼거나 화면을 떠나면 그 주소를 놓는다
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
    // 시트에서 고른 센터. 고르기 전에는 목록 첫 행(지금 센터)이다
    const [selectedCenterId, setSelectedCenterId] = useState(null);
    // 방금 접수한 문의 (문의 완료 모달의 유형과 센터)
    const [doneInquiry, setDoneInquiry] = useState(null);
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

    const router = useRouter();
    const location = useGrantedDeviceLocation();
    const {data: centers, isLoading: isCentersLoading} = useInquiryCentersQuery(location);

    const storeMutation = useMutation({
        // 30초는 사진 3장을 느린 연결로 올려도 넉넉한 값이다. 넘기면 접수됐는지 알 수 없어 문의 내역을 보게 한다
        mutationFn: (params) => inquiriesApi.store(params, {skipErrorPage: true, timeout: 30000}).then(response => response.data.data),
        onSuccess: (inquiry) => {
            // 문의내역의 숫자 칸과 목록에 방금 접수한 문의가 바로 나오게 한다
            queryClient.invalidateQueries({queryKey: ['inquiries', 'summary']});
            queryClient.invalidateQueries({queryKey: ['inquiries', 'index']});
            setDoneInquiry(inquiry);
            setIsDoneModalOpen(true);
            reset();
        },
        // 고른 센터의 명부 행이 지워져 거절되면('선택한 헬스장이 없습니다.') 그 센터가 카드와 시트에 남지 않게 문의할 헬스장 목록을 다시 받는다
        // 다시 받은 목록에 고른 센터가 없으면 카드는 목록 첫 행(지금 센터)으로 돌아간다
        onError: (error, params) => {
            // 연결이 끊겼을 때 다시 받으면 그 실패로 네트워크 오류 화면이 떠 아래 창을 덮는다
            if (!isNetworkOrServerError(error)) queryClient.invalidateQueries({queryKey: ['inquiries', 'centers']});
            askAfterFailure(error, params);
        },
    });

    // 거절 문구(422 등)는 axiosInstance 가 알림으로 띄운다. 여기서는 연결, 서버, 사진 크기 실패만 묻는다
    const askAfterFailure = async (error, params) => {
        if (error.code === 'ECONNABORTED') {
            const isHistory = await showConfirm({title: '문의 접수 결과를 확인해 주세요', description: '센터의 응답이 늦어지고 있어요.\n다시 보내기 전에 문의 내역을 확인해 주세요.', cancelLabel: '돌아가기', confirmLabel: '문의 내역'});
            if (isHistory) router.push('/mypage/inquiry/history');
            return;
        }
        const status = error.response?.status;
        if (params.photo_imgs.length > 0 && (status === 413 || status >= 500)) {
            const isRetry = await showConfirm({title: '사진을 올리지 못했어요', description: '작성하신 내용은 그대로 남아 있어요.\n사진을 다시 올리거나 빼고 접수해 주세요.', cancelLabel: '사진 빼기', confirmLabel: '다시 올리기'});
            if (isRetry) storeMutation.mutate(params);
            else if (isRetry === false) setValue('photo_imgs', []);
            return;
        }
        if (isNetworkOrServerError(error)) {
            const isRetry = await showConfirm({title: '문의를 보내지 못했어요', description: '작성한 제목과 내용은 그대로 남아 있어요.\n연결 상태를 확인하고 다시 시도해 주세요.', cancelLabel: '작성 화면', confirmLabel: '다시 접수'});
            if (isRetry) storeMutation.mutate(params);
        }
    };

    // 헬스장 목록이 비었으면(이어진 명부 행이 없는 회원) 고른 센터가 없다
    const selectedCenter = centers === undefined ? undefined : centers.find(center => center.id === selectedCenterId) ?? centers[0];
    const isFilled = selectedCenter !== undefined && selectedInquiryType !== '' && title.trim() !== '' && description.trim() !== '';
    const isSubmitDisabled = !isFilled || storeMutation.isPending;

    // 쓰던 것이 있으면 뒤로 가기 전에 묻는다. 시안은 오른쪽 주 버튼이 '계속 작성'이라 왼쪽(false)이 나가기다
    useLeaveConfirm((title !== '' || description !== '' || photos.length > 0) && !storeMutation.isPending, () => showConfirm({
        title: '문의 작성을 그만둘까요?',
        description: '이 화면에서 나가면 작성한 내용과\n첨부한 사진이 사라져요.',
        cancelLabel: '나가기',
        confirmLabel: '계속 작성',
    }).then(isContinue => isContinue === false));

    const submitInquiry = async (form) => {
        if (form.is_anonymous === 1) {
            const isConfirmed = await showConfirm({title: '익명으로 접수할까요?', description: '센터에는 이름이 표시되지 않아요.\n글이나 사진에 개인정보가 없는지 확인해 주세요.', cancelLabel: '다시 확인', confirmLabel: '접수하기'});
            if (!isConfirmed) return;
        }
        storeMutation.mutate({...form, center_id: selectedCenter.id});
    };

    const alertPhotoLimit = () => showConfirm({title: `사진은 ${photoMaxCount}장까지 첨부할 수 있어요`, description: '다른 사진을 넣으려면 첨부한 사진을\n먼저 한 장 삭제해 주세요.', confirmLabel: '확인', cancelLabel: null});

    // 고른 사진을 더한다. 3장을 넘기면 앞의 3장만 남기고 알린다. 같은 사진을 다시 고를 수 있게 입력칸을 비운다
    const addPhotos = (event) => {
        const nextPhotos = [...photos, ...Array.from(event.target.files)];
        event.target.value = '';

        if (nextPhotos.length > photoMaxCount) alertPhotoLimit();
        setValue('photo_imgs', nextPhotos.slice(0, photoMaxCount));
    };

    const removePhoto = async (photoIndex) => {
        const isConfirmed = await showConfirm({title: '첨부한 사진을 삭제할까요?', description: '이 문의에서 사진 한 장을 제외해요.\n기기에 저장된 원본은 그대로 남아요.', cancelLabel: '유지하기', confirmLabel: '삭제하기'});
        if (isConfirmed) setValue('photo_imgs', photos.filter((_, index) => index !== photoIndex));
    };

    return (
        <form onSubmit={handleSubmit(submitInquiry)}>
            {/* Figma 본문 영역이 아래 96px 위에서 끝나서, 끝까지 스크롤했을 때 마지막 카드가 같은 자리에 오게 비운다 */}
            <main className="px-[20px] pb-[96px]">
                <InquiryGymSection isLoading={isCentersLoading} centers={centers} selectedCenter={selectedCenter} isSheetOpen={isGymSheetOpen} onOpenSheet={() => setIsGymSheetOpen(true)}/>

                <div className="mt-[23.148px] flex items-baseline justify-between">
                    <p id={typeLabelId} className={fieldLabelClassName}>문의 키워드</p>
                    {selectedInquiryType !== '' && <span className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>1개 선택</span>}
                </div>
                <div role="radiogroup" aria-labelledby={typeLabelId} className="mt-[10.571px] grid grid-cols-3 gap-x-[10px] gap-y-[8px] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]">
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
                {/* PROT / Controls (Kind=Text field). Figma 글자는 상자 가운데보다 0.86px 위에 있다 */}
                <input
                    id={titleInputId}
                    type="text"
                    maxLength={titleMaxLength}
                    {...register('title')}
                    className={`mt-[8.566px] block h-[50.003px] w-full min-w-0 rounded-[11.559px] px-[15.605px] pb-[1.72px] font-semibold text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)] outline-none ${whiteBoxClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)]`}
                />

                <label htmlFor={descriptionInputId} className={`mt-[20.001px] ${fieldLabelClassName}`}>내용</label>
                {/* Figma 글자 상자는 폭 314.448px 이라 오른쪽 여백이 왼쪽보다 넓다 */}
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
                        <button type="button" aria-label="사진 첨부" onClick={() => photos.length >= photoMaxCount ? alertPhotoLimit() : photoInputRef.current.click()} className={`flex cursor-pointer flex-col items-center border-[0.963px] border-dashed border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-canvas)] pt-[15.962px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] ${photoBoxClassName}`}>
                            <ThemeImg className="flex-none" src="/images/user-mypage-inquiry/icon_camera.svg" darkSrc="/images/user-mypage-inquiry/icon_camera_dark.svg" width={22.0011} height={22.0011} alt=""/>
                            <span className="relative left-[1.31px] mt-[2px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{`${photos.length}/${photoMaxCount}`}</span>
                        </button>
                    </li>
                    {photos.map((photo, index) => (
                        <InquiryPhoto key={`${photo.name}-${photo.lastModified}-${index}`} photo={photo} onRemove={() => removePhoto(index)}/>
                    ))}
                </ul>

                {/* PROT / Card (Kind=Content 34). 다크 시안은 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있고 그림자가 더 진하다 */}
                <div className={`mt-[21.995px] flex h-[68.71px] items-start justify-between gap-[12px] rounded-[var(--prot-shared-cornerradius-13-485810279846191,13.486px)] pr-[17.608px] pl-[17.609px] ${whiteBoxClassName} dark:border-[var(--prot-dark-border-default)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]`}>
                    <span className="mt-[11.605px] flex min-w-0 flex-col gap-[3px]">
                        <span className={`font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>익명으로 접수</span>
                        <span className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>운영팀에 이름이 표시되지 않아요</span>
                    </span>
                    {/* 스위치. 켠 모습은 Figma 에 없다 (위 주석) */}
                    {/* 켠 모습은 화면 프레임에 없어 Component PROT / Switch On(12:19742) 대로 그린다 (공용 스위치 SwitchTrack 과 같다) */}
                    {/* 켜고 끌 때 공용 스위치와 같이 손잡이가 좌우로 미끄러진다 (사용자 지시 11-25). 켜지면 44.002 - 22.001 - 2 * 2 만큼 옮긴다 */}
                    <button type="button" role="switch" aria-checked={isAnonymous} aria-label="익명으로 접수" onClick={() => setValue('is_anonymous', isAnonymous ? 0 : 1)} className={`relative mt-[20.392px] h-[25.999px] w-[44.002px] flex-none cursor-pointer touch-target rounded-[var(--prot-shared-cornerradius-96-32721710205078,96.327px)] transition-colors ${switchTransitionClassName} ${isAnonymous ? anonymousSwitchOnClassName : anonymousSwitchOffClassName}`}>
                        <span className={`absolute top-[1.99px] left-[2px] size-[22.001px] rounded-[var(--prot-shared-cornerradius-11-000568389892578,11.001px)] bg-[var(--prot-color-surface-default)] shadow-[0px_0.963px_2.89px_0px_rgba(0,0,0,0.2)] transition-transform dark:bg-[var(--prot-dark-text-secondary)] dark:shadow-none ${switchTransitionClassName} ${isAnonymous ? 'translate-x-[18.001px]' : ''}`}/>
                    </button>
                </div>
            </main>

            {/* 화면 아래 접수하기 띠. 밝은 시안은 위에서 아래로 흰색이 짙어지는 띠, 다크 시안은 단색 띠다 */}
            <div className="fixed inset-x-0 bottom-0 mx-auto h-[calc(87.995px+env(safe-area-inset-bottom))] max-w-[var(--app-max-width)] bg-linear-to-b from-[rgba(255,255,255,0)] to-[var(--prot-color-surface-default)] to-28% pt-[13.996px] pr-[20.01px] pb-[env(safe-area-inset-bottom)] pl-[20px] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)]">
                {/* Figma Button (Kind=Primary, Size=Large). 키보드로 초점이 오면 Figma Focus 상태(테두리 brand primary 40%)가 된다. 보내는 동안에도 누를 수 없는 모습이다 */}
                <button type="submit" disabled={isSubmitDisabled} className={`h-[51.997px] w-full border border-transparent text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] outline-none ${isSubmitDisabled ? disabledPrimaryButtonClassName : 'flex cursor-pointer items-center justify-center rounded-[96.327px] bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_5.78px_7.706px_rgba(245,67,54,0.2)] focus-visible:border-[rgba(245,67,54,0.4)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none'}`}>
                    접수하기
                </button>
            </div>

            {selectedCenter !== undefined && (
                // 선택하기는 문의 받을 센터만 바꾸고 바로 닫는다 (지금 센터는 바꾸지 않는다, 정해야할것 14-A)
                <GymChangeSheet isOpen={isGymSheetOpen} onClose={() => setIsGymSheetOpen(false)} centers={centers} selectedCenterId={selectedCenter.id} onSelect={centerId => {
                    setSelectedCenterId(centerId);
                    setIsGymSheetOpen(false);
                }}/>
            )}
            <InquiryDoneModal isOpen={isDoneModalOpen} onClose={() => setIsDoneModalOpen(false)} center={doneInquiry?.center ?? null} type={doneInquiry?.type}/>
        </form>
    );
}
