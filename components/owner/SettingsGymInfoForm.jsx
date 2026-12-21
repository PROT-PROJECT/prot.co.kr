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
import {showAlert} from "@/lib/util/dialog";
import {findCenterLocation} from "@/lib/util/kakaoMap";
import Regex from "@/lib/util/regex";
import {getNameInitial, getTodayWeekday} from "@/lib/util/utils";
import {addressSearchButtonClassName, bodySmallClassName, borderColorClassName, labelClassName, labelSmallClassName, outlineButtonClassName, primaryTextClassName, settingsCardClassName, textareaClassName} from "@/components/owner/ownerClassNames";

const operationHoursQueryKey = getOwnerCenterHoursQueryKey(CenterHourType.OPERATION);

const ownerCentersQueryKey = ['owner', 'centers'];

const introductionMaxLength = 1000;

const photoMaxCount = 10;

const photoExceedMessage = `사진은 ${photoMaxCount}장까지 올릴 수 있어요`;

const imageTargets = {
    logo: 'logo',
    photo: 'photo',
};

const cardTitleClassName = `border-b-[0.981px] font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${borderColorClassName} ${primaryTextClassName}`;

const fieldLabelClassName = `block font-bold ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;

const inputClassName = `mt-[7px] h-[44.018px] w-full min-w-0 rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[12px] font-semibold outline-none ${bodySmallClassName} text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

const inputSkeletonClassName = 'mt-[7px] h-[44.018px] w-full rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)]';

const timeInputClassName = `h-[38px] w-[92px] min-w-[64px] rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[8px] text-center font-semibold outline-none ${labelClassName} text-[color:var(--prot-color-text-primary)] disabled:bg-[var(--prot-color-supporting-fdfdfd)] disabled:text-[color:var(--prot-color-supporting-e0e1e3)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] dark:disabled:bg-[var(--prot-dark-background-secondary)] dark:disabled:text-[color:var(--prot-dark-text-secondary)] dark:disabled:opacity-40`;

const saveButtonClassName = `flex h-[42px] w-[128px] flex-none cursor-pointer items-center justify-center gap-[8px] rounded-[17.168px] bg-[var(--prot-color-brand-primary)] px-[14px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`;

const photoTileClassName = 'size-[72.036px] flex-none rounded-[var(--prot-shared-cornerradius-27-468610763549805,27.469px)]';

const tileIconButtonClassName = 'absolute flex size-[26.009px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-13-013254165649414,13.013px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1.717px_2.575px_rgba(0,0,0,0.12)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

const photoListClassName = 'mt-[20.341px] flex flex-wrap gap-y-[16.994px] gap-x-[max(8px,min(16.994px,calc((100%_-_432.216px)/5)))] pr-[20.653px] pl-[20.877px]';

const fieldListClassName = 'mt-[22.012px] flex flex-col gap-[var(--prot-shared-itemspacing-16,16px)] pr-[20.653px] pl-[20.877px]';

const hoursRowClassNames = {
    labelClassName: 'w-[108px] min-w-[52px]',
    timesClassName: 'mt-[0.98px] min-w-[152px] gap-[8px]',
    timeInputClassName,
    dashClassName: '-mt-[2px] w-[8px] flex-none text-center',
    closedClassName: 'flex-none pl-[12px]',
};

const timeSkeletonClassName = 'h-[38px] w-[92px] min-w-[64px] rounded-[17.168px]';

const weekRowClassName = `h-[66.594px] border-b-[0.981px] ${borderColorClassName}`;
const holidayRowClassName = 'mt-[7.806px] h-[52px] pr-[21.2px] pl-[21.28px]';

const toFormValues = center => ({
    name: center.name,
    contact: center.contact ?? '',
    address: center.address,
    introduction: center.introduction ?? '',
});

const toCenterParams = ({values, facilities, logo, photos}) => ({
    name: values.name.trim(),
    contact: values.contact,
    address: values.address.trim(),
    introduction: values.introduction,
    facilities,
    logo_img: logo === null ? null : toImageParams([logo])[0],
    photo_imgs: toImageParams(photos),
});

export default function SettingsGymInfoForm({className = ''}) {
    const centerQuery = useOwnerCenterQuery();
    const hoursQuery = useOwnerCenterHoursQuery(CenterHourType.OPERATION);
    const [openedAt] = useState(() => Date.now());
    const [formVersion, setFormVersion] = useState(0);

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

function GymInfoLayout({className, basicInfo, hours, actions}) {
    return (
        <div className={`grid grid-cols-[563.26fr_574fr] items-start gap-[12.63px] ${className}`}>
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

const skeletonFields = [
    {label: '헬스장 이름', skeletonClassName: inputSkeletonClassName},
    {label: '편의시설', skeletonClassName: inputSkeletonClassName},
    {label: '대표 전화', skeletonClassName: inputSkeletonClassName},
    {label: '주소', skeletonClassName: inputSkeletonClassName},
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
            await ownerCentersApi.update({...toCenterParams({values, facilities, logo, photos}), ...(shouldLocate ? location : {})});

            return {isLocationMissing: shouldLocate && location.latitude === null};
        },
        onSuccess: async ({isLocationMissing}) => {
            if (isLocationMissing) showAlert(CENTER_LOCATION_MISSING_ALERT);
            await Promise.all([
                queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
                queryClient.invalidateQueries({queryKey: ownerCentersQueryKey}),
                queryClient.invalidateQueries({queryKey: operationHoursQueryKey}),
            ]);
            onRestart();
        },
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

    const addImageFile = file => {
        if (imageTarget === imageTargets.photo) addPhotoFile(file);
        else setLogo({id: null, url: createPreviewUrl(file), file});
    };

    const searchAddress = async () => {
        const result = await openAddressSearch();
        if (result) setValue('address', result.address);
    };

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
                                {logo === null ? (
                                    <span className="font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]">{getNameInitial(center.name)}</span>
                                ) : (
                                    <Img src={logo.url} alt="로고" className={`absolute inset-0 object-cover ${photoTileClassName}`}/>
                                )}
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
                            {photos.map((photo, index) => (
                                <li key={photo.key} className={`relative bg-[var(--prot-color-supporting-464646)] dark:bg-[var(--prot-dark-surface-selected)] ${photoTileClassName}`}>
                                    <Img src={photo.url} alt={`헬스장 사진 ${index + 1}`} className={`object-cover ${photoTileClassName}`}/>
                                    <button type="button" aria-label={`헬스장 사진 ${index + 1} 지우기`} onClick={() => removePhoto(photo.key)} className={`-top-[4px] -right-[4px] ${tileIconButtonClassName}`}>
                                        <ThemeImg className="flex-none" src="/images/app-common/icon_clear.svg" darkSrc="/images/app-common/icon_clear_dark.svg" width={10} height={10} alt=""/>
                                    </button>
                                </li>
                            ))}
                            {photos.length < photoMaxCount && (
                                <li className="flex-none">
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
                                            <span className={`flex h-[49.434px] items-center rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] px-[12.283px] font-semibold ${labelClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)]`}>
                                                <span className="min-w-0 truncate">{facility}</span>
                                            </span>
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
                                        <button type="button" aria-haspopup="dialog" onClick={() => setIsFacilityModalOpen(true)} className={`flex h-[46px] cursor-pointer items-center rounded-[17.168px] bg-[var(--prot-color-supporting-0f172a-alpha-7)] px-[14px] text-center font-semibold whitespace-nowrap ${labelClassName} text-[color:var(--prot-color-text-muted-contrast)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                                            시설 추가 +
                                        </button>
                                    </li>
                                </ul>
                            </div>

                            <div>
                                <label htmlFor="settings-gym-contact" className={fieldLabelClassName}>대표 전화</label>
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
                        onCancel={onRestart}
                        onSave={handleSubmit(values => saveMutation.mutate(values))}
                        isCancelDisabled={saveMutation.isPending}
                        isSaveDisabled={!canSubmit}
                    />
                )}
            />

            <SettingsPreviewPanel isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} preview={preview}/>
            <SettingsImageEditModal
                isOpen={imageTarget !== null}
                onClose={() => setImageTarget(null)}
                maxFileCount={imageTarget === imageTargets.photo ? photoMaxCount - photos.length : 1}
                exceedMessage={photoExceedMessage}
                onAddPhoto={addImageFile}
            />
            <SettingsFacilityModal isOpen={isFacilityModalOpen} onClose={() => setIsFacilityModalOpen(false)} facilities={facilities} onAdd={addFacility}/>
        </>
    );
}
