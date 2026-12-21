'use client';

import {useRef, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {fixedBottomClassName} from "@/components/app/commonClassNames";
import {clearButtonClassName} from "@/components/app/inputClassNames";
import ProfileBasicInfo, {ProfileBasicInfoSkeleton} from "@/components/trainer/ProfileBasicInfo";
import {toKeptCertificate} from "@/components/trainer/ProfileCertificateSheet";
import ProfileIntroFields, {ProfileIntroFieldsSkeleton} from "@/components/trainer/ProfileIntroFields";
import ProfilePreviewSheet from "@/components/trainer/ProfilePreviewSheet";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {bodyClassName, editCardClassName, saveButtonClassName} from "@/components/trainer/profileClassNames";
import useAuth from "@/hooks/useAuth";
import useGoBack from "@/hooks/useGoBack";
import useImageAttachments, {toImageParams} from "@/hooks/useImageAttachments";
import useLeaveConfirm from "@/hooks/useLeaveConfirm";
import useTrainerProfileQuery, {trainerProfileQueryKey} from "@/hooks/useTrainerProfileQuery";
import trainerProfileApi from "@/lib/api/trainer/trainerProfileApi";
import {IMAGE_UPLOAD_ACCEPT, TRAINER_INTRODUCTION_MAX_LENGTH} from "@/lib/util/constants";
import {TrainerSpecialty} from "@/enums/types";
import {getNameInitial, sortByEnumOrder} from "@/lib/util/utils";

const PHOTO_MAX_COUNT = 10;

const PHOTO_GRID_COLUMN_COUNT = 4;

const photoCardClassName = `px-[17.19px] pt-[17.19px] pb-[17.2px] ${editCardClassName}`;

const photoGridClassName = 'mt-[10px] grid grid-cols-4 gap-[10px]';

const photoSlotClassName = 'aspect-square rounded-[var(--prot-shared-cornerradius-16-568130493164062,16.568px)]';

const avatarClassName = 'flex size-full items-center justify-center overflow-hidden rounded-[var(--prot-shared-cornerradius-37-996246337890625,37.996px)] bg-[var(--prot-color-brand-primary)] font-extrabold text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const toPreviewProfile = (profile, {avatarUrl, photos, introduction, oneLineIntroduction, certificates}) => ({
    ...profile,
    img: avatarUrl === null ? null : {url: avatarUrl},
    trainer_profile: {
        ...profile.trainer_profile,
        introduction: introduction.trim() || null,
        one_line_introduction: oneLineIntroduction.trim() || null,
        certificates: certificates.map(certificate => ({...certificate, id: certificate.id ?? certificate.key})),
        photo_imgs: photos.map(photo => ({id: photo.key, url: photo.url})),
    },
});

const toEditSnapshot = ({career, specialties, certificates, introduction, oneLineIntroduction, avatarFile, photos}) => JSON.stringify([
    career,
    specialties,
    certificates.map(certificate => [certificate.key, certificate.name, certificate.issuer, certificate.acquired_year]),
    introduction,
    oneLineIntroduction,
    avatarFile !== null,
    photos.map(photo => photo.key),
]);

const toProfileParams = ({career, specialties, certificates, introduction, oneLineIntroduction, avatarFile, photos}) => ({
    career_years: career,
    specialties: specialties.length > 0 ? specialties : null,
    introduction,
    one_line_introduction: oneLineIntroduction,
    certificates: certificates.length > 0
        ? certificates.map(certificate => ({id: certificate.id, name: certificate.name, issuer: certificate.issuer, acquired_year: certificate.acquired_year}))
        : null,
    photo_imgs: toImageParams(photos),
    ...(avatarFile === null ? {} : {img: avatarFile}),
});

export default function ProfileEditForm() {
    const {data: profile, isFetchedAfterMount, isError} = useTrainerProfileQuery({staleTime: 0});

    if (isError) return null;

    if (!isFetchedAfterMount) return <ProfileEditFormSkeleton/>;

    return <ProfileEditFields profile={profile}/>;
}

function ProfileEditFields({profile}) {
    const queryClient = useQueryClient();
    const {refreshUser} = useAuth('trainer');
    const goBack = useGoBack('/trainer/mypage/profile');
    const [career, setCareer] = useState(profile.trainer_profile.career_years);
    const [specialties, setSpecialties] = useState(sortByEnumOrder(profile.trainer_profile.specialties ?? [], Object.values(TrainerSpecialty)));
    const [certificates, setCertificates] = useState(() => profile.trainer_profile.certificates.map(toKeptCertificate));
    const [introduction, setIntroduction] = useState(profile.trainer_profile.introduction ?? '');
    const [oneLineIntroduction, setOneLineIntroduction] = useState(profile.trainer_profile.one_line_introduction ?? '');
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreviewUrl, setAvatarPreviewUrl] = useState(null);
    const {images: photos, addFiles: handlePhotoChange, removeImage: removePhoto, createPreviewUrl} = useImageAttachments({
        initialImages: profile.trainer_profile.photo_imgs,
        maxCount: PHOTO_MAX_COUNT,
        exceedMessage: `사진은 ${PHOTO_MAX_COUNT}장까지 올릴 수 있어요`,
    });
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const editSnapshot = toEditSnapshot({career, specialties, certificates, introduction, oneLineIntroduction, avatarFile, photos});
    const [initialEditSnapshot] = useState(editSnapshot);
    const avatarInputRef = useRef(null);
    const photoInputRef = useRef(null);

    const saveMutation = useMutation({
        mutationFn: (params) => trainerProfileApi.update(params),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({queryKey: trainerProfileQueryKey}),
                refreshUser(),
            ]);
            goBack();
        },
    });

    useLeaveConfirm(editSnapshot !== initialEditSnapshot && !saveMutation.isPending && !saveMutation.isSuccess);

    const handleAvatarChange = (event) => {
        const file = event.target.files[0];
        event.target.value = '';
        if (!file) return;

        setAvatarFile(file);
        setAvatarPreviewUrl(createPreviewUrl(file));
    };

    const isIntroductionTooLong = introduction.length > TRAINER_INTRODUCTION_MAX_LENGTH;
    const avatarUrl = avatarPreviewUrl ?? (profile.img === null ? null : profile.img.url);

    const submitProfile = () => saveMutation.mutate(toProfileParams({career, specialties, certificates, introduction, oneLineIntroduction, avatarFile, photos}));

    return (
        <>
            <main className="px-[20px] pt-[4.0015px]">
                <section className={photoCardClassName}>
                    <div className="flex items-start">
                        <input ref={avatarInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} onChange={handleAvatarChange} className="hidden"/>
                        <button type="button" onClick={() => avatarInputRef.current.click()} aria-label="대표 사진 변경" className="relative size-[75.992px] flex-none cursor-pointer">
                            <span className={avatarClassName}>
                                {avatarUrl === null ? getNameInitial(profile.name) : <Img src={avatarUrl} alt="" className="size-full object-cover"/>}
                            </span>
                            <span className="absolute top-[52px] left-[52px] flex size-[25.998px] items-center justify-center rounded-[var(--prot-shared-cornerradius-12-992176055908203,12.992px)] border-[1.381px] border-[var(--prot-color-surface-default)] bg-[var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-selected)]">
                                <ThemeImg className="size-[13.006px] flex-none" src="/images/trainer-profile/icon_avatar_edit.svg" darkSrc="/images/trainer-profile/icon_avatar_edit_dark.svg" width={13} height={13} alt=""/>
                            </span>
                        </button>
                        <PhotoCardHeading/>
                    </div>
                    <div className={photoGridClassName}>
                        {photos.map((photo, index) => (
                            <div key={photo.key} className={`relative overflow-hidden ${photoSlotClassName}`}>
                                <Img src={photo.url} alt={`사진 ${index + 1}`} className="size-full object-cover"/>
                                <button type="button" aria-label={`사진 ${index + 1} 지우기`} onClick={() => removePhoto(photo.key)} className={`absolute top-[4px] right-[4px] touch-target ${clearButtonClassName} dark:bg-[var(--prot-dark-background-secondary)]`}>
                                    <ThemeImg className="flex-none" src="/images/app-common/icon_clear.svg" darkSrc="/images/app-common/icon_clear_dark.svg" width={10} height={10} alt=""/>
                                </button>
                            </div>
                        ))}
                        {photos.length < PHOTO_MAX_COUNT && (
                            <>
                                <input ref={photoInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} multiple onChange={handlePhotoChange} className="hidden"/>
                                <button type="button" onClick={() => photoInputRef.current.click()} aria-label="사진 추가" className={`flex cursor-pointer items-center justify-center border-[1.381px] border-dashed border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-border-default)] ${photoSlotClassName}`}>
                                    <ThemeImg className="size-[21.994px] flex-none" src="/images/trainer-profile/icon_photo_add.svg" darkSrc="/images/trainer-profile/icon_photo_add_dark.svg" width={22} height={22} alt=""/>
                                </button>
                            </>
                        )}
                    </div>
                </section>

                <ProfileBasicInfo profile={profile} career={career} onCareerChange={setCareer} specialties={specialties} onSpecialtiesChange={setSpecialties} certificates={certificates} onCertificatesChange={setCertificates}/>

                <ProfileIntroFields
                    introduction={introduction}
                    onIntroductionChange={setIntroduction}
                    oneLineIntroduction={oneLineIntroduction}
                    onOneLineIntroductionChange={setOneLineIntroduction}
                />
            </main>

            <ProfileEditButtonBar onPreview={() => setIsPreviewOpen(true)} onSave={submitProfile} isSaveDisabled={saveMutation.isPending || isIntroductionTooLong}/>

            <ProfilePreviewSheet
                profile={toPreviewProfile(profile, {avatarUrl, photos, introduction, oneLineIntroduction, certificates})}
                isOpen={isPreviewOpen}
                onClose={() => setIsPreviewOpen(false)}
            />
        </>
    );
}

function ProfileEditButtonBar({onPreview, onSave, isSaveDisabled}) {
    return (
        <div className={`flex h-[calc(96.004px+env(safe-area-inset-bottom))] items-start gap-[9.996px] bg-[var(--prot-color-supporting-fcfcfc)] bg-[linear-gradient(180deg,rgba(255,255,255,0)_8px,var(--prot-color-surface-default)_30.881px)] px-[20px] pt-[22px] pb-[env(safe-area-inset-bottom)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)] ${fixedBottomClassName}`}>
            <button type="button" onClick={onPreview} disabled={onPreview === undefined} aria-haspopup="dialog" className="flex h-[51.996px] w-[133px] flex-none cursor-pointer items-center justify-center gap-[8.008px] rounded-[138.068px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default disabled:opacity-40 dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <ThemeImg className="size-[18.004px] flex-none" src="/images/trainer-profile/icon_eye.svg" darkSrc="/images/trainer-profile/icon_eye_dark.svg" width={18} height={18} alt=""/>
                <span className={`font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${primaryTextClassName}`}>미리보기</span>
            </button>
            <button type="button" onClick={onSave} disabled={isSaveDisabled} className={`min-w-0 flex-1 disabled:cursor-default disabled:opacity-40 ${saveButtonClassName}`}>저장하기</button>
        </div>
    );
}

function PhotoCardHeading() {
    return (
        <div className="mt-[4.39px] ml-[15.998px] min-w-0 flex-1 pr-[6.33px]">
            <h2 className={`font-extrabold ${bodyClassName} ${primaryTextClassName}`}>대표 사진</h2>
            <p className={`mt-[3px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>
                상반신이 잘 보이는 사진을 권장해요.<br/>
                회원이 트레이너를 찾을 때 가장 먼저 보여요.
            </p>
        </div>
    );
}

function ProfileEditFormSkeleton() {
    return (
        <>
            <main aria-busy="true" className="px-[20px] pt-[4.0015px]">
                <section className={photoCardClassName}>
                    <div className="flex items-start">
                        <Skeleton className="size-[75.992px] flex-none rounded-[37.996px]"/>
                        <PhotoCardHeading/>
                    </div>
                    <div className={photoGridClassName}>
                        {Array.from({length: PHOTO_GRID_COLUMN_COUNT}, (_, index) => <Skeleton key={index} className={photoSlotClassName}/>)}
                    </div>
                </section>

                <ProfileBasicInfoSkeleton/>

                <ProfileIntroFieldsSkeleton/>
            </main>

            <ProfileEditButtonBar onSave={() => {}} isSaveDisabled/>
        </>
    );
}
