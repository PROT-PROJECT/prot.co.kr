'use client';

import {useMemo, useState} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import ContactInput from "@/components/ContactInput";
import Skeleton from "@/components/app/Skeleton";
import OwnerHoursRow, {OwnerHoursRowSkeleton} from "@/components/owner/OwnerHoursRow";
import SettingsPreviewPanel from "@/components/owner/SettingsPreviewPanel";
import SettingsImageEditModal from "@/components/owner/SettingsImageEditModal";
import SettingsFacilityModal from "@/components/owner/SettingsFacilityModal";
import {holidayKey, initialOwnerHours, isOwnerHoursFilled, toCenterHoursParams, toOwnerHours} from "@/components/owner/ownerHours";
import useOwnerHours from "@/hooks/useOwnerHours";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import useOwnerCenterHoursQuery, {getOwnerCenterHoursQueryKey} from "@/hooks/useOwnerCenterHoursQuery";
import useImageAttachments, {toImageParams} from "@/hooks/useImageAttachments";
import useAddress from "@/hooks/useAddress";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import ownerCenterHoursApi from "@/lib/api/owner/ownerCenterHoursApi";
import {CenterHourType} from "@/enums/types";
import {CENTER_ADDRESS_MAX_LENGTH, CENTER_LOCATION_MISSING_ALERT, CENTER_NAME_MAX_LENGTH} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {findCenterLocation} from "@/lib/util/kakaoMap";
import Regex from "@/lib/util/regex";
import {getNameInitial, getTodayWeekday} from "@/lib/util/utils";
import {addressSearchButtonClassName, bodySmallClassName, borderColorClassName, labelClassName, labelSmallClassName, outlineButtonClassName, primaryTextClassName, settingsCardClassName, textareaClassName} from "@/components/owner/ownerClassNames";
import {showToast} from "@/lib/util/toast";

// 헬스장 정보 설정 본문. 기본 정보 카드, 운영 시간 카드, 아래 버튼 줄과 띄우는 미리보기 패널, 이미지 편집 모달
// Figma 설정01_헬스장 정보(1:14584), 다크(31:37475). 좌표는 카드 테두리(1.717px) 안쪽 기준이다
// 입력칸, 편의시설, 사진, 운영 시간은 지금 센터 설정값이다. 열 때 GET /api/owner/center 와 GET /api/owner/center-hours?type=OPERATION 을 새로 받아 그 값으로 시작한다 (02 화면별 API 122)
//   받는 동안은 입력칸, 사진, 요일 줄 자리에 스켈레톤을 두고, 받지 못하면 그 자리를 비운다. 한 번 그린 뒤에는 다시 받기에 실패해도 입력하던 값을 그대로 둔다
//   헬스장 바꾸기로 지점이 바뀌면 받는 동안 스켈레톤을 두고 새 지점 값으로 다시 시작한다
//   변경 취소는 입력한 값을 모두 버리고 받은 값으로 되돌린다
// 변경사항 저장: PATCH /api/owner/center-hours (type OPERATION, 8줄) 를 먼저 보내고, 이어서 PATCH /api/owner/center (이름, 대표 전화, 주소, 소개, 편의시설, 로고, 사진) 를 보낸다
//   센터 정보는 새 사진을 올리므로 뒤에 둔다. 운영 시간이 거절된 뒤 다시 눌러도 사진이 두 번 올라가지 않는다
//   헬스장 이름, 주소를 비우거나 대표 전화가 전화번호 모양(숫자 8 ~ 11자리)이 아니거나 시간 칸을 다 쓰지 않았으면 누를 수 없다. 서버가 거절하면 서버 문구가 알림으로 뜬다
//   저장하면 센터 정보(왼쪽 메뉴의 현재 헬스장 이름 포함), 헬스장 바꾸기 메뉴의 지점 목록, 운영 시간을 다시 받아 그 값으로 다시 시작한다
// 미리보기(31:70098)는 Figma 대로 오른쪽 패널(1:15198)을 띄우고, 지금 입력한 값으로 그린다
// 이미지 편집 모달(1:15340)을 여는 연결은 Figma 에 없어서 로고 칸의 연필 버튼과 사진 등록 칸으로 연다. 모달에서 고르고 편집한 사진을 로고 또는 헬스장 사진에 넣는다
//   로고는 한 장, 헬스장 사진은 남은 자리만큼 고르고, 모달이 사진 추가하기를 누를 때마다 한 장씩 넘긴다 (SettingsImageEditModal)
//   로고가 없으면 센터명 첫 글자를 그린다 (02-A, 대표연동-4). 헬스장 사진은 고른 순서대로 뒤에 더하고 10장까지 받는다 (트레이너앱 프로필 사진과 같은 수)
//   사진 지우기는 Figma 에 없어 사진마다 오른쪽 위 X 로 빼고 저장하기로 반영한다. 바꾸려면 지우고 다시 등록한다 (트레이너앱 프로필 사진 칸과 같다, 사용자 지시 12-01)
// 편의시설 칩의 지우기 X 는 Figma 에서 샤워실 칩에만 그려져 있어서, 모든 칩에 두고 칩에 마우스를 올리거나 초점이 오면 보인다. 누르면 그 칩을 지운다
//   칩 글자는 사우나, 락커만 Bold 이고 나머지 네 칩은 SemiBold 라 SemiBold 로 맞췄다. 시설 이름은 API 값이라 폭을 고정하지 않고 안쪽 여백으로 둔다
//   시설 추가 + 는 Figma 에 시안이 없는 편의시설 추가 모달(SettingsFacilityModal)을 띄우고, 추가한 이름을 칩 목록 끝에 더한다
// 주소 검색은 다음 우편번호 팝업에서 고른 주소를 주소 칸에 넣는다 (useAddress)
// 좌표(latitude, longitude)는 저장할 때 주소가 바뀌었거나 저장된 좌표가 없으면 그 주소로 찾아 같이 보낸다 (카카오 주소 검색, findCenterLocation)
//   주소가 그대로이고 좌표가 있으면 보내지 않아 저장된 값(관리자가 넣은 좌표 포함)이 남는다. 좌표 없이 만든 예전 센터는 다음 저장 때 채워진다
//   찾지 못하면 좌표를 비우고(null) 저장한 뒤 알림으로 알린다. 바뀐 주소에 예전 좌표가 남아 다른 곳에 표시되지 않게 한다
// 사진 칸이 넘치면 다음 줄로 보낸다
// 운영 시간 요일 줄은 상담 시간 설정 모달과 같은 짜임이라 OwnerHoursRow, useOwnerHours 를 같이 쓴다

// 지금 센터 운영 시간 쿼리 키. 상담 시간(CONSULTATION)과 같은 ['owner', 'center-hours'] 아래에 있다
const operationHoursQueryKey = getOwnerCenterHoursQueryKey(CenterHourType.OPERATION);

// 헬스장 바꾸기 메뉴의 지점 목록 쿼리 키 (OwnerGymSwitchMenu). 지점 이름이 들어 있다
const ownerCentersQueryKey = ['owner', 'centers'];

// 서버 규칙 최대 길이 (Owner\CenterRequest introduction max:1000. 이름, 주소는 CENTER_NAME_MAX_LENGTH, CENTER_ADDRESS_MAX_LENGTH)
const introductionMaxLength = 1000;

// 헬스장 사진 최대 장 수. 서버는 장 수를 막지 않아서 한 번에 올리는 파일 수(PHP max_file_uploads)를 넘지 않게 화면에서 막는다
const photoMaxCount = 10;

const photoExceedMessage = `사진은 ${photoMaxCount}장까지 올릴 수 있어요`;

// 이미지 편집 모달로 고르는 사진의 쓰임 (로고 한 장, 헬스장 사진 여러 장)
const imageTargets = {
    logo: 'logo',
    photo: 'photo',
};

const cardTitleClassName = `border-b-[0.981px] font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${borderColorClassName} ${primaryTextClassName}`;

const fieldLabelClassName = `block font-bold ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;

// PROT / Input (Kind=Input 5). 밝은 시안은 값 글자가 #666 이고 다크 시안은 text/primary 다. 컴포넌트 세트에 Focus 상태가 없어서 초점 모양을 따로 두지 않는다
const inputClassName = `mt-[7px] h-[44.018px] w-full min-w-0 rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[12px] font-semibold outline-none ${bodySmallClassName} text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

// 받기 전 입력칸 자리 (입력칸과 같은 높이)
const inputSkeletonClassName = 'mt-[7px] h-[44.018px] w-full rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)]';

// PROT / Controls (Kind=Input description). 휴무로 막히면 밝은 시안은 바탕과 글자가 옅어지고, 다크 시안은 바탕이 background/secondary 가 되며 칸 전체가 40% 로 흐려진다
const timeInputClassName = `h-[38px] w-[92px] min-w-[64px] rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[8px] text-center font-semibold outline-none ${labelClassName} text-[color:var(--prot-color-text-primary)] disabled:bg-[var(--prot-color-supporting-fdfdfd)] disabled:text-[color:var(--prot-color-supporting-e0e1e3)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] dark:disabled:bg-[var(--prot-dark-background-secondary)] dark:disabled:text-[color:var(--prot-dark-text-secondary)] dark:disabled:opacity-40`;

// PROT / Controls (Kind=Save). 글자는 Figma 수정본 대로 Label small SemiBold(12px)다. 다크 시안은 그림자가 없다. 누를 수 없을 때는 상담 시간 설정 모달 저장 버튼처럼 40% 로 흐린다
const saveButtonClassName = `flex h-[42px] w-[128px] flex-none cursor-pointer items-center justify-center gap-[8px] rounded-[17.168px] bg-[var(--prot-color-brand-primary)] px-[14px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`;

// 사진 칸 (72px 둥근 사각형)
const photoTileClassName = 'size-[72.036px] flex-none rounded-[var(--prot-shared-cornerradius-27-468610763549805,27.469px)]';

// 로고 편집, 사진 지우기 버튼 (PROT / Icon Button Kind=Icon Button 50). 사진 칸 모서리에 겹쳐 둔다
const tileIconButtonClassName = 'absolute flex size-[26.009px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-13-013254165649414,13.013px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1.717px_2.575px_rgba(0,0,0,0.12)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

// 사진 줄. 사진 6칸이 Figma 폭(518px)에 0.8px 차이로 들어간다. PC 스크롤바(15px)가 생겨도 한 줄에 들어가게 칸 사이 간격만 줄이고(최소 8px), 더 좁으면 다음 줄로 넘긴다
const photoListClassName = 'mt-[20.341px] flex flex-wrap gap-y-[16.994px] gap-x-[max(8px,min(16.994px,calc((100%_-_432.216px)/5)))] pr-[20.653px] pl-[20.877px]';

// 입력칸 묶음
const fieldListClassName = 'mt-[22.012px] flex flex-col gap-[var(--prot-shared-itemspacing-16,16px)] pr-[20.653px] pl-[20.877px]';

// 요일 줄 (OwnerHoursRow). 요일 글자 108px, 시간 칸 92px 이고 Figma 시간 칸은 줄 가운데보다 0.49px 아래에 있다. 줄 높이와 구분선은 그리는 곳에서 정한다
// 창이 좁아(약 1170px 아래) 운영 시간 카드 폭이 모자라면 휴무 스위치가 카드 밖으로 나가서 요일 글자 칸과 시간 칸이 같이 줄어든다 (사용자 지시 12-01)
//   시간 칸이 64px(시간 칸 묶음 152px)에 닿으면 그 뒤로는 요일 글자 칸만 52px(세 글자와 시간 칸 사이 15px 남짓)까지 준다
const hoursRowClassNames = {
    labelClassName: 'w-[108px] min-w-[52px]',
    timesClassName: 'mt-[0.98px] min-w-[152px] gap-[8px]',
    timeInputClassName,
    dashClassName: '-mt-[2px] w-[8px] flex-none text-center',
    closedClassName: 'flex-none pl-[12px]',
};

// 받기 전 시간 칸 자리
const timeSkeletonClassName = 'h-[38px] w-[92px] min-w-[64px] rounded-[17.168px]';

// 요일 줄 자리. Figma 구분선은 줄 높이 안에 그려져 있고 줄 사이는 0.406px 띄운다
const weekRowClassName = `h-[66.594px] border-b-[0.981px] ${borderColorClassName}`;
const holidayRowClassName = 'mt-[7.806px] h-[52px] pr-[21.2px] pl-[21.28px]';

// 받은 센터 정보를 입력칸 값으로 바꾼다. 대표 전화, 소개는 없을 수 있다(nullable)
const toFormValues = center => ({
    name: center.name,
    contact: center.contact ?? '',
    address: center.address,
    introduction: center.introduction ?? '',
});

// 저장 요청 값. 로고, 사진은 남긴 것은 {id}, 새로 고른 것은 파일로 보낸다 (보내지 않으면 서버가 지운다)
const toCenterParams = ({values, facilities, logo, photos}) => ({
    name: values.name.trim(),
    contact: values.contact,
    address: values.address.trim(),
    introduction: values.introduction,
    facilities,
    logo_img: logo === null ? null : toImageParams([logo])[0],
    photo_imgs: toImageParams(photos),
});

// className: 바깥 여백
export default function SettingsGymInfoForm({className = ''}) {
    const centerQuery = useOwnerCenterQuery();
    const hoursQuery = useOwnerCenterHoursQuery(CenterHourType.OPERATION);
    // 이 화면을 연 때. 왼쪽 메뉴가 받아 둔 센터 정보가 있어도 이 뒤에 받은 값으로 시작한다
    const [openedAt] = useState(() => Date.now());
    // 저장, 변경 취소 뒤 입력칸을 받은 값으로 다시 시작하게 바꾸는 값
    const [formVersion, setFormVersion] = useState(0);

    // 받은 값이 있으면 다시 받기에 실패해도(isError) 입력 화면을 내리지 않는다. 헬스장을 바꾸면(resetQueries) 값이 비워져 다시 받을 때까지 기다린다
    const isReceivedAfterOpen = query => query.data !== undefined && query.dataUpdatedAt >= openedAt;
    const isReady = isReceivedAfterOpen(centerQuery) && isReceivedAfterOpen(hoursQuery);
    if (!isReady) {
        const isFailed = (centerQuery.isError || hoursQuery.isError) && !centerQuery.isFetching && !hoursQuery.isFetching;
        return <GymInfoSkeleton className={className} isFailed={isFailed}/>;
    }

    return (
        <GymInfoFields
            key={`${centerQuery.data.id}-${formVersion}`}
            center={centerQuery.data}
            operationHours={hoursQuery.data}
            onRestart={() => setFormVersion(version => version + 1)}
            className={className}
        />
    );
}

// 기본 정보 카드, 운영 시간 카드, 아래 버튼 줄의 틀 (입력 화면과 받기 전 화면이 같이 쓴다)
function GymInfoLayout({className, basicInfo, hours, actions}) {
    return (
        // Figma 두 카드는 563.26px, 564px 이고 사이가 12.63px 다. 아래 버튼 줄은 오른쪽 카드보다 10px 오른쪽까지 나와 있어서 오른쪽 칸을 그만큼 넓게 잡는다
        <div className={`grid grid-cols-[563.26fr_574fr] items-start gap-[12.63px] ${className}`}>
            {/* 대시보드 시작 가이드 코치마크가 헬스장 정보 입력 단계에서 이 카드를 짚는다 (ownerStartGuide.js) */}
            <section data-owner-guide="gym-info" className={`min-w-0 pb-[14.801px] ${settingsCardClassName}`}>
                <h2 className={`h-[71.85px] pt-[23.18px] pl-[20.88px] ${cardTitleClassName}`}>기본 정보</h2>
                {basicInfo}
            </section>

            <div className="min-w-0">
                <section className={`mr-[10px] pb-[39.286px] ${settingsCardClassName}`}>
                    <h2 className={`h-[72.274px] pt-[23.283px] pl-[21.28px] ${cardTitleClassName}`}>운영 시간</h2>
                    {hours}
                </section>

                <div className="mt-[25px] flex flex-wrap items-center justify-end gap-[10px]">{actions}</div>
            </div>
        </div>
    );
}

// 아래 버튼 줄. 받기 전에는 세 버튼을 모두 막는다
// onPreview: 미리보기, onCancel: 변경 취소, onSave: 변경사항 저장 (받기 전에는 셋 다 없다)
function GymInfoActions({onPreview, onCancel, onSave, isCancelDisabled, isSaveDisabled}) {
    return (
        <>
            <button type="button" onClick={onPreview} disabled={!onPreview} className={`h-[45.434px] w-[100.004px] gap-[5px] ${outlineButtonClassName} ${labelClassName} ${primaryTextClassName}`}>
                <ThemeImg className="size-[18.004px] flex-none" src="/images/trainer-profile/icon_eye.svg" darkSrc="/images/trainer-profile/icon_eye_dark.svg" width={18} height={18} alt=""/>
                미리보기
            </button>
            <button type="button" onClick={onCancel} disabled={isCancelDisabled} className={`h-[42px] w-[80px] ${outlineButtonClassName} ${labelSmallClassName} text-[color:var(--prot-color-text-muted-contrast)]`}>
                변경 취소
            </button>
            <button type="button" onClick={onSave} disabled={isSaveDisabled} className={saveButtonClassName}>
                <ThemeImg className="size-[16px] flex-none" src="/images/owner-settings/icon_save.svg" darkSrc="/images/owner-settings/icon_save_dark.svg" width={16} height={16} alt=""/>
                변경사항 저장
            </button>
        </>
    );
}

// 받기 전 화면. 칸 이름과 요일 이름은 그대로 두고 값 자리에 스켈레톤을 둔다. 받지 못하면(isFailed) 값 자리를 비운다
const skeletonFields = [
    {label: '헬스장 이름', skeletonClassName: inputSkeletonClassName},
    {label: '편의시설', skeletonClassName: inputSkeletonClassName},
    {label: '대표 전화', skeletonClassName: inputSkeletonClassName},
    {label: '주소', skeletonClassName: inputSkeletonClassName},
    // 헬스장 소개 칸 높이 (textareaClassName)
    {label: '헬스장 소개', skeletonClassName: 'mt-[7px] h-[92.037px] w-full rounded-[17.168px]'},
];

function GymInfoSkeleton({className, isFailed}) {
    return (
        <GymInfoLayout
            className={className}
            basicInfo={!isFailed && (
                <div aria-busy="true">
                    <ul className={photoListClassName}>
                        {Array.from({length: 2}, (_, index) => <li key={index}><Skeleton className={photoTileClassName}/></li>)}
                    </ul>
                    <div className={fieldListClassName}>
                        {skeletonFields.map(field => (
                            <div key={field.label}>
                                <span className={fieldLabelClassName}>{field.label}</span>
                                <Skeleton className={field.skeletonClassName}/>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            hours={!isFailed && (
                <div aria-busy="true">
                    <div className="mt-[8.006px] flex flex-col gap-[0.406px] pr-[21.23px] pl-[21.24px]">
                        {initialOwnerHours.filter(day => day.key !== holidayKey).map(day => (
                            <OwnerHoursRowSkeleton key={day.key} label={day.label} className={weekRowClassName} timeSkeletonClassName={timeSkeletonClassName} {...hoursRowClassNames}/>
                        ))}
                    </div>
                    <OwnerHoursRowSkeleton label={initialOwnerHours.find(day => day.key === holidayKey).label} className={holidayRowClassName} timeSkeletonClassName={timeSkeletonClassName} {...hoursRowClassNames}/>
                </div>
            )}
            actions={<GymInfoActions isCancelDisabled isSaveDisabled/>}
        />
    );
}

// 받은 값으로 시작하는 입력 화면
// center: 지금 센터 정보 (GET /api/owner/center), operationHours: 운영 시간 8줄 (GET /api/owner/center-hours?type=OPERATION)
// onRestart: 저장, 변경 취소 뒤 받은 값으로 다시 시작한다
function GymInfoFields({center, operationHours, onRestart, className}) {
    const queryClient = useQueryClient();
    const {control, register, setValue, handleSubmit} = useForm({defaultValues: toFormValues(center)});
    const [name, contact, address] = useWatch({control, name: ['name', 'contact', 'address']});
    const [facilities, setFacilities] = useState(() => center.facilities.map(facility => facility.name));
    const savedHours = useMemo(() => toOwnerHours(operationHours), [operationHours]);
    const {weekHours, holidayHours, changeTime, toggleClosed} = useOwnerHours(savedHours);
    const [logo, setLogo] = useState(() => (center.logo_img === null ? null : {id: center.logo_img.id, url: center.logo_img.url, file: null}));
    const {images: photos, addFile: addPhotoFile, removeImage: removePhoto, createPreviewUrl} = useImageAttachments({
        initialImages: center.photo_imgs,
        maxCount: photoMaxCount,
        exceedMessage: photoExceedMessage,
    });
    const [imageTarget, setImageTarget] = useState(null);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [isFacilityModalOpen, setIsFacilityModalOpen] = useState(false);
    const {open: openAddressSearch, isReady: isAddressSearchReady} = useAddress();

    const allHours = [...weekHours, holidayHours];

    const saveMutation = useMutation({
        mutationFn: async values => {
            const address = values.address.trim();
            const shouldLocate = address !== center.address || center.latitude === null || center.longitude === null;
            const location = shouldLocate ? await findCenterLocation(address) : null;

            await ownerCenterHoursApi.update({type: CenterHourType.OPERATION, hours: toCenterHoursParams(allHours)});
            // 좌표를 찾지 않았으면 키를 빼서 저장된 좌표를 그대로 둔다 (서버는 온 키만 고친다)
            await ownerCentersApi.update({...toCenterParams({values, facilities, logo, photos}), ...(shouldLocate ? location : {})});

            return {isLocationMissing: shouldLocate && location.latitude === null, hasNewPhoto: photos.some(photo => photo.file !== null)};
        },
        onSuccess: async ({isLocationMissing, hasNewPhoto}) => {
            if (isLocationMissing) showAlert(CENTER_LOCATION_MISSING_ALERT);
            else showToast(hasNewPhoto ? '사진을 등록했습니다.' : '변경 사항을 저장했습니다.');
            await Promise.all([
                queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
                queryClient.invalidateQueries({queryKey: ownerCentersQueryKey}),
                queryClient.invalidateQueries({queryKey: operationHoursQueryKey}),
            ]);
            onRestart();
        },
        // 운영 시간만 저장되고 센터 정보가 거절됐을 수 있어 운영 시간을 다시 받아 둔다 (입력 중인 값은 그대로 둔다)
        onError: () => queryClient.invalidateQueries({queryKey: operationHoursQueryKey}),
    });

    const canSubmit = name.trim() !== ''
        && address.trim() !== ''
        && (contact === '' || Regex.PHONE.test(contact))
        && isOwnerHoursFilled(allHours)
        && !saveMutation.isPending;

    const removeFacility = facilityName => {
        setFacilities(prev => prev.filter(facility => facility !== facilityName));
    };

    const addFacility = facilityName => {
        setFacilities(prev => [...prev, facilityName]);
        setIsFacilityModalOpen(false);
    };

    // 이미지 편집 모달의 사진 추가하기로 넘긴 사진. 헬스장 사진은 뒤에 더하고, 로고는 바꾼다
    const addImageFile = file => {
        if (imageTarget === imageTargets.photo) addPhotoFile(file);
        else setLogo({id: null, url: createPreviewUrl(file), file});
    };

    const searchAddress = async () => {
        const result = await openAddressSearch();
        if (result) setValue('address', result.address);
    };

    // 미리보기는 지금 입력한 값으로 그린다. 시간 줄 값은 회원앱 자세히보기와 같은 모양(CenterResource)으로 바꾼다
    const hoursParams = toCenterHoursParams(allHours);
    const preview = {
        name,
        address,
        contact,
        photos,
        today_hour: hoursParams.find(hour => hour.day === getTodayWeekday()),
        hours: hoursParams,
        facilities,
    };

    return (
        <>
            <GymInfoLayout
                className={className}
                basicInfo={(
                    <>
                        <ul className={photoListClassName}>
                            <li className={`relative flex items-center justify-center bg-[linear-gradient(135deg,rgb(245,67,54)_0%,rgb(214,44,32)_100%)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)] ${photoTileClassName}`}>
                                {/* 로고가 없으면 센터명 첫 글자를 그린다 */}
                                {logo === null ? (
                                    <span className="font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]">{getNameInitial(center.name)}</span>
                                ) : (
                                    <Img src={logo.url} alt="로고" className={`absolute inset-0 object-cover ${photoTileClassName}`}/>
                                )}
                                {/* PROT / Icon Button (Kind=Icon Button 50) */}
                                <button
                                    type="button"
                                    aria-label="로고 사진 편집"
                                    aria-haspopup="dialog"
                                    onClick={() => setImageTarget(imageTargets.logo)}
                                    className={`-right-[4px] -bottom-[3.984px] ${tileIconButtonClassName}`}
                                >
                                    <ThemeImg className="size-[13.013px] max-w-none flex-none" src="/images/owner-settings/icon_edit.svg" darkSrc="/images/owner-settings/icon_edit_dark.svg" width={13} height={13} alt=""/>
                                </button>
                            </li>
                            {/* 사진 지우기는 Figma 에 없어 사진 칸 오른쪽 위에 X 버튼을 둔다. 지운 사진은 저장하기를 눌러야 서버에서 지워진다 (트레이너앱 프로필 편집 사진과 같은 방식, 사용자 지시 12-01) */}
                            {photos.map((photo, index) => (
                                <li key={photo.key} className={`relative bg-[var(--prot-color-supporting-464646)] dark:bg-[var(--prot-dark-surface-selected)] ${photoTileClassName}`}>
                                    <Img src={photo.url} alt={`헬스장 사진 ${index + 1}`} className={`object-cover ${photoTileClassName}`}/>
                                    <button type="button" aria-label={`헬스장 사진 ${index + 1} 지우기`} onClick={() => removePhoto(photo.key)} className={`-top-[4px] -right-[4px] ${tileIconButtonClassName}`}>
                                        <ThemeImg className="flex-none" src="/images/app-common/icon_clear.svg" darkSrc="/images/app-common/icon_clear_dark.svg" width={10} height={10} alt=""/>
                                    </button>
                                </li>
                            ))}
                            {/* 10장을 채우면 사진 등록 칸을 두지 않는다 */}
                            {photos.length < photoMaxCount && (
                                <li className="flex-none">
                                    {/* Figma 칸 안 묶음은 칸 가운데보다 0.41px 왼쪽에 있다 */}
                                    <button
                                        type="button"
                                        aria-haspopup="dialog"
                                        onClick={() => setImageTarget(imageTargets.photo)}
                                        className={`flex cursor-pointer flex-col items-center justify-center gap-[var(--prot-shared-itemspacing-2,2px)] bg-[var(--prot-color-supporting-f0f0f0)] pr-[0.818px] dark:bg-[var(--prot-dark-surface-elevated)] ${photoTileClassName}`}
                                    >
                                        <ThemeImg className="size-[24px] flex-none" src="/images/owner-settings/icon_image.svg" darkSrc="/images/owner-settings/icon_image_dark.svg" width={24} height={24} alt=""/>
                                        <span className={`text-center font-bold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-color-text-muted-contrast)] dark:text-[color:var(--prot-dark-text-secondary)]`}>사진 등록</span>
                                    </button>
                                </li>
                            )}
                        </ul>

                        <div className={fieldListClassName}>
                            <div>
                                <label htmlFor="settings-gym-name" className={fieldLabelClassName}>헬스장 이름</label>
                                <input id="settings-gym-name" type="text" autoComplete="off" maxLength={CENTER_NAME_MAX_LENGTH} {...register('name')} className={inputClassName}/>
                            </div>

                            <div>
                                <span id="settings-facilities" className={fieldLabelClassName}>편의시설</span>
                                <ul aria-labelledby="settings-facilities" className="mt-[7px] flex flex-wrap items-start gap-[7px]">
                                    {facilities.map(facility => (
                                        <li key={facility} className="group relative max-w-full">
                                            {/* 시설 이름은 API 값이라 칸보다 길면 한 줄로 자른다 */}
                                            <span className={`flex h-[49.434px] items-center rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] px-[12.283px] font-semibold ${labelClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)]`}>
                                                <span className="min-w-0 truncate">{facility}</span>
                                            </span>
                                            {/* PROT / Icon Button (Kind=Icon Button 45). 다크 시안은 그림자가 없다 */}
                                            <button
                                                type="button"
                                                aria-label={`${facility} 지우기`}
                                                onClick={() => removeFacility(facility)}
                                                className="absolute -top-[8.66px] -right-[8.302px] flex size-[26.009px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-13-013254165649414,13.013px)] bg-[var(--prot-color-surface-default)] pointer-events-none opacity-0 drop-shadow-[0px_1.717px_2.575px_rgba(0,0,0,0.12)] group-hover:pointer-events-auto group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none"
                                            >
                                                <ThemeImg className="size-[24px] flex-none" src="/images/owner-settings/icon_close_small.svg" darkSrc="/images/owner-settings/icon_close_small_dark.svg" width={24} height={24} alt=""/>
                                            </button>
                                        </li>
                                    ))}
                                    <li>
                                        {/* 편의시설 추가 모달을 띄운다 */}
                                        <button type="button" aria-haspopup="dialog" onClick={() => setIsFacilityModalOpen(true)} className={`flex h-[46px] cursor-pointer items-center rounded-[17.168px] bg-[var(--prot-color-supporting-0f172a-alpha-7)] px-[14px] text-center font-semibold whitespace-nowrap ${labelClassName} text-[color:var(--prot-color-text-muted-contrast)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                                            시설 추가 +
                                        </button>
                                    </li>
                                </ul>
                            </div>

                            <div>
                                <label htmlFor="settings-gym-contact" className={fieldLabelClassName}>대표 전화</label>
                                {/* 연락처는 숫자만 값으로 두고 하이픈을 붙여 보여 준다 */}
                                <ContactInput control={control} name="contact" id="settings-gym-contact" labelClassName="block" className={inputClassName}/>
                            </div>

                            <div>
                                <label htmlFor="settings-gym-address" className={fieldLabelClassName}>주소</label>
                                <div className="flex items-end gap-[8.201px]">
                                    <input id="settings-gym-address" type="text" autoComplete="off" maxLength={CENTER_ADDRESS_MAX_LENGTH} {...register('address')} className={`flex-1 ${inputClassName}`}/>
                                    <button type="button" onClick={searchAddress} disabled={!isAddressSearchReady} className={addressSearchButtonClassName}>
                                        주소 검색
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="settings-gym-introduction" className={fieldLabelClassName}>헬스장 소개</label>
                                {/* PROT / Card (Kind=Secondary). Figma 도 높이를 고정하고 안쪽을 스크롤한다. 상담 반려 사유 칸과 같은 여러 줄 칸이다 (textareaClassName) */}
                                <textarea
                                    id="settings-gym-introduction"
                                    maxLength={introductionMaxLength}
                                    {...register('introduction')}
                                    className={`mt-[7px] ${textareaClassName}`}
                                />
                            </div>
                        </div>
                    </>
                )}
                hours={(
                    <>
                        <div className="mt-[8.006px] flex flex-col gap-[0.406px] pr-[21.23px] pl-[21.24px]">
                            {weekHours.map(day => (
                                <OwnerHoursRow key={day.key} day={day} onChangeTime={changeTime} onToggleClosed={toggleClosed} className={weekRowClassName} {...hoursRowClassNames}/>
                            ))}
                        </div>
                        <OwnerHoursRow day={holidayHours} onChangeTime={changeTime} onToggleClosed={toggleClosed} className={holidayRowClassName} {...hoursRowClassNames}/>
                    </>
                )}
                actions={(
                    <GymInfoActions
                        onPreview={() => setIsPreviewOpen(true)}
                        onCancel={async () => {
                            if (await showConfirm({title: '변경한 내용을 취소할까요?', description: '저장하지 않은 항목은 이전 상태로 돌아갑니다.', confirmLabel: '변경 취소', cancelLabel: '계속 편집'})) onRestart();
                        }}
                        onSave={handleSubmit(values => saveMutation.mutate(values))}
                        isCancelDisabled={saveMutation.isPending}
                        isSaveDisabled={!canSubmit}
                    />
                )}
            />

            {/* Figma 16 '저장 중' */}
            {saveMutation.isPending && (
                <div role="status" className="fixed bottom-[24px] left-1/2 z-20 flex w-[420px] max-w-[calc(100%-32px)] -translate-x-1/2 items-center justify-between gap-[12px] rounded-[14px] bg-[var(--prot-color-surface-default)] py-[10px] pr-[10px] pl-[18px] text-[length:var(--prot-bodysmall-fontsize)] text-[color:var(--prot-color-text-primary)] shadow-[0px_8px_24px_rgba(15,23,42,0.16)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]">
                    <span>변경 사항을 저장하고 있습니다.</span>
                    <span className="flex-none rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[12px] py-[6px] font-semibold opacity-60 dark:border-[var(--prot-dark-border-default)]">저장 중...</span>
                </div>
            )}

            <SettingsPreviewPanel isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} preview={preview}/>
            <SettingsImageEditModal
                isOpen={imageTarget !== null}
                onClose={() => setImageTarget(null)}
                maxFileCount={imageTarget === imageTargets.photo ? photoMaxCount - photos.length : 1}
                exceedMessage={photoExceedMessage}
                onAddPhoto={addImageFile}
            />
            {/* 편의시설 추가. Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면") */}
            <SettingsFacilityModal isOpen={isFacilityModalOpen} onClose={() => setIsFacilityModalOpen(false)} facilities={facilities} onAdd={addFacility}/>
        </>
    );
}
