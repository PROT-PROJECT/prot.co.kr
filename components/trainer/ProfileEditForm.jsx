'use client';

import {useRouter} from "next/navigation";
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
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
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

/*
 * 트레이너앱 프로필 편집의 대표 사진, 사진 칸, 기본 정보, 소개와 아래 버튼 줄 (06 화면별 API 78)
 * 처음 값은 GET /api/trainer/profile 이다. 다른 화면이 받아 둔 값이 아니라 늘 새로 받은 값으로 시작한다 (staleTime 0, 받은 뒤에 그린다)
 * 저장하기: PATCH /api/trainer/profile 로 경력(career_years), 전문분야(specialties), 소개, 한 줄 소개, 자격증(자격증 시트에서 남기고 더하고 고친 자격증), 대표 사진(바꾼 경우만 img 파일), 사진 칸(남길 사진 {id} 와 새 사진 파일)을 한 번에 보낸다
 *   자격증은 받은 자격증이면 id 를 같이 보내고, 시트에서 더한 자격증은 id 를 비워 보내 서버가 새로 만든다
 *   FormData 는 빈 배열을 싣지 못해서 전문분야, 자격증, 사진 칸을 모두 지웠으면 빈 값(null)으로 보내 서버가 비우게 한다
 *   성공하면 내 프로필(마이 카드, 내 프로필)과 트레이너 내 정보(대표 사진)를 다시 받고 이전 화면으로 돌아간다. 실패 문구는 axiosInstance 가 알림으로 띄운다
 * 소속센터는 시트의 저장하기에서 바로 지금 센터를 바꾼다 (ProfileBasicInfo)
 * 미리보기: Figma 에 누른 뒤 모습이 없어, 저장하기 전 편집 값으로 회원이 보는 프로필을 바텀시트에 그린다 (ProfilePreviewSheet, 사용자 지시 12-08, 정해야할것 트레이너-9)
 * 대표 사진, 사진 추가는 기기 사진 선택(이미지 형식만)으로 고르고, 저장하기 전까지는 고른 사진을 미리 보여 준다
 * 사진 칸은 남은 사진과 새로 고른 사진을 서버가 저장하는 순서(남긴 사진 뒤에 새 사진)대로 그리고, 10장(서버 최대)까지 더할 수 있다
 *   사진 오른쪽 위 X 로 그 사진을 뺀다 (Figma 에 없어 문의/건의 사진 칸과 같은 지우기 버튼을 쓴다, 사용자 지시 11-24). 저장하기 전에는 서버 사진을 지우지 않는다
 *   10장을 넘게 고르면 남은 자리만큼만 더하고 공용 알림 모달로 '사진은 10장까지 올릴 수 있어요' 를 띄운다. Figma 에 없는 안내라 회원앱 문의 사진과 같은 방식으로 두었다 (사용자 지시 12-11 이대로 둔다)
 * 저장하지 않은 편집이 있으면 뒤로가기, 화면 안 링크(소속 센터 시트의 헬스장 추가하기), 푸시로 나가기 전에 '수정을 그만둘까요?' 를 묻는다 (useLeaveConfirm, Figma 1836:37503)
 *   편집 값이 처음 값과 다를 때만 묻고, 저장하는 중과 저장한 뒤 돌아가는 동안은 묻지 않는다. 소속센터는 시트에서 바로 저장해서 편집 값에 넣지 않는다
 */

// 사진 칸 최대 장수 (백엔드 TrainerProfile::MAX_PHOTO_COUNT)
const PHOTO_MAX_COUNT = 10;

// 사진 칸 줄 한 줄의 칸 수 (Figma 는 사진 3장과 사진 추가 칸을 한 줄에 그렸다). 받기 전 자리는 한 줄을 그린다
// 사진이 3장보다 적을 때 빈 자리를 회색 칸으로 채우면 3장까지만 올릴 수 있는 것처럼 보여서, 올린 사진과 사진 추가 칸만 그린다 (사용자 지시 12-08)
const PHOTO_GRID_COLUMN_COUNT = 4;

// 대표 사진 카드 (PROT / Card / Patterns, Kind=Schedule 94). 테두리 1.381px 안쪽 기준 위치다
const photoCardClassName = `px-[17.19px] pt-[17.19px] pb-[17.2px] ${editCardClassName}`;

// 사진 칸 줄 (Figma 70.71px 정사각형 4칸, 간격 10px). 화면 폭에 따라 칸이 같이 늘어난다
// Figma 는 대표 사진 바로 아래 0.6px 에 붙여 그려서 대표 사진 연필 버튼이 사진 칸에 닿아보였다. 칸 사이와 같은 10px 띄운다 (사용자 지시 12-01)
const photoGridClassName = 'mt-[10px] grid grid-cols-4 gap-[10px]';

const photoSlotClassName = 'aspect-square rounded-[var(--prot-shared-cornerradius-16-568130493164062,16.568px)]';

const avatarClassName = 'flex size-full items-center justify-center overflow-hidden rounded-[var(--prot-shared-cornerradius-37-996246337890625,37.996px)] bg-[var(--prot-color-brand-primary)] font-extrabold text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// 미리보기 시트에 넘기는 내 프로필. 받은 프로필에 저장하기 전 편집 값(대표 사진, 사진 칸, 소개, 한마디, 자격증)을 덮는다
// 소개와 한마디는 서버가 앞뒤 공백을 지우고 빈 값을 null 로 저장해서 같게 맞춘다. 사진 칸 사진은 사진 카드가 쓰는 {id, url} 모양으로 바꾼다
// 자격증 시트에서 더한 자격증은 id 가 없어 자격증과 경력 행의 key(certificate-{id})가 서로 겹치므로, 시트가 붙인 key 를 id 자리에 넣는다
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

// 나가기 전에 물을지 보는 편집 값 (처음 값과 다르면 편집한 것이다). 대표 사진은 새로 골랐는지, 사진 칸은 남긴 사진과 새 사진의 순서, 자격증은 시트에서 고칠 수 있는 칸이다
const toEditSnapshot = ({career, specialties, certificates, introduction, oneLineIntroduction, avatarFile, photos}) => JSON.stringify([
    career,
    specialties,
    certificates.map(certificate => [certificate.key, certificate.name, certificate.issuer, certificate.acquired_year]),
    introduction,
    oneLineIntroduction,
    avatarFile !== null,
    photos.map(photo => photo.key),
]);

// 저장 요청 값. 바꾸지 않은 대표 사진은 보내지 않는다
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

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다. 고칠 값이 없어 화면을 비운다
    if (isError) return null;

    // 다른 화면이 받아 둔 값으로 폼을 채우지 않게 이 화면에서 새로 받은 뒤에 그린다
    if (!isFetchedAfterMount) return <ProfileEditFormSkeleton/>;

    return <ProfileEditFields profile={profile}/>;
}

// profile: 이 화면에서 새로 받은 내 프로필. 폼 값은 이 값으로 한 번 시작한다
function ProfileEditFields({profile}) {
    const queryClient = useQueryClient();
    const {refreshUser} = useAuth('trainer');
    const goBack = useGoBack('/trainer/mypage/profile');
    const [career, setCareer] = useState(profile.trainer_profile.career_years);
    // 전문분야는 정하지 않은 트레이너면 null 이라 빈 배열로 시작한다. 저장된 순서와 상관없이 행과 저장 값을 enum 순서로 맞춘다
    const [specialties, setSpecialties] = useState(sortByEnumOrder(profile.trainer_profile.specialties ?? [], Object.values(TrainerSpecialty)));
    // 자격증은 시트에서 더하고 고칠 수 있게 key 와 받은 값을 붙여둔다 (toKeptCertificate)
    const [certificates, setCertificates] = useState(() => profile.trainer_profile.certificates.map(toKeptCertificate));
    const [introduction, setIntroduction] = useState(profile.trainer_profile.introduction ?? '');
    const [oneLineIntroduction, setOneLineIntroduction] = useState(profile.trainer_profile.one_line_introduction ?? '');
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreviewUrl, setAvatarPreviewUrl] = useState(null);
    // 사진 칸 사진 {key, id(남긴 사진), url(남긴 사진 주소 또는 미리보기 주소), file(새 사진)}. 여러 장을 고르면 남은 자리(최대 10장)만큼 순서대로 더한다
    const {images: photos, addFiles: handlePhotoChange, removeImage: removePhoto, createPreviewUrl} = useImageAttachments({
        initialImages: profile.trainer_profile.photo_imgs,
        maxCount: PHOTO_MAX_COUNT,
        exceedMessage: `사진은 ${PHOTO_MAX_COUNT}장까지 올릴 수 있어요`,
    });
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const editSnapshot = toEditSnapshot({career, specialties, certificates, introduction, oneLineIntroduction, avatarFile, photos});
    // 이 화면에서 받은 프로필로 시작한 처음 값
    const [initialEditSnapshot] = useState(editSnapshot);
    const avatarInputRef = useRef(null);
    const photoInputRef = useRef(null);

    const {openDialog, dialogProps} = useTrainerDialog();
    const router = useRouter();

    const saveMutation = useMutation({
        mutationFn: (params) => trainerProfileApi.update(params),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({queryKey: trainerProfileQueryKey}),
                refreshUser(),
            ]);
            // 저장 완료 창 (Figma 18 '프로필 / 저장 완료')
            openDialog({
                title: '프로필을 저장했어요',
                description: '변경한 내용을 회원이 볼 수 있어요.',
                confirmLabel: '프로필 보기',
                onConfirm: () => router.replace('/trainer/mypage/profile'),
                cancelLabel: '마이로',
                onCancel: () => router.replace('/trainer/mypage'),
                onDismiss: goBack,
            });
        },
    });

    // 나가기 전에 묻는 창 (Figma 1836:37503). 이어서 수정이 주 버튼이다
    useLeaveConfirm(editSnapshot !== initialEditSnapshot && !saveMutation.isPending && !saveMutation.isSuccess, () => new Promise(resolve => openDialog({
        title: '수정을 그만둘까요?',
        description: '이 화면을 닫으면\n저장하지 않은 내용이 사라져요.',
        confirmLabel: '이어서 수정',
        cancelLabel: '저장하지 않고 나가기',
        onConfirm: () => resolve(false),
        onCancel: () => resolve(true),
        onDismiss: () => resolve(false),
    })));

    // 같은 사진을 다시 고를 수 있게 고른 값을 비운다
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
                        {/* 대표 사진이 없으면 Figma 처럼 이름 첫 글자를 그린다 (트레이너앱 이니셜 규칙) */}
                        <input ref={avatarInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} onChange={handleAvatarChange} className="hidden"/>
                        <button type="button" onClick={() => avatarInputRef.current.click()} aria-label="대표 사진 변경" className="relative size-[75.992px] flex-none cursor-pointer">
                            <span className={avatarClassName}>
                                {avatarUrl === null ? getNameInitial(profile.name) : <Img src={avatarUrl} alt="" className="size-full object-cover"/>}
                            </span>
                            {/* PROT / Icon Button (Kind=Icon Button 38) */}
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
            <TrainerDialog {...dialogProps}/>
        </>
    );
}

// 아래 버튼 줄. onPreview: 미리보기 (받기 전 자리에서는 비워서 누를 수 없다), onSave: 저장하기, isSaveDisabled: 저장하기를 누를 수 없는지 (저장 중, 소개가 너무 긴 때)
// 버튼 줄(88px)은 밝은 시안에서 위에서 아래로 짙어지는 흰 띠, 다크 시안에서 화면 바탕색 띠다
// Figma 는 본문이 띠 위 8px 에서 잘려 띠 뒤로 본문이 지나가지 않는다. 같은 모습이 되게 띠 위 8px 부터 화면 바탕색을 깔고 그 위에 흰 띠를 그린다
function ProfileEditButtonBar({onPreview, onSave, isSaveDisabled}) {
    return (
        <div className={`flex h-[calc(96.004px+env(safe-area-inset-bottom))] items-start gap-[9.996px] bg-[var(--prot-color-supporting-fcfcfc)] bg-[linear-gradient(180deg,rgba(255,255,255,0)_8px,var(--prot-color-surface-default)_30.881px)] px-[20px] pt-[22px] pb-[env(safe-area-inset-bottom)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)] ${fixedBottomClassName}`}>
            {/* PROT / Controls (Kind=Preview). Figma 는 폭 133px 에 내용을 가운데 둔다. 프로필을 받기 전에는 저장하기처럼 불투명도 40% 로 누를 수 없다 */}
            <button type="button" onClick={onPreview} disabled={onPreview === undefined} aria-haspopup="dialog" className="flex h-[51.996px] w-[133px] flex-none cursor-pointer items-center justify-center gap-[8.008px] rounded-[138.068px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default disabled:opacity-40 dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <ThemeImg className="size-[18.004px] flex-none" src="/images/trainer-profile/icon_eye.svg" darkSrc="/images/trainer-profile/icon_eye_dark.svg" width={18} height={18} alt=""/>
                <span className={`font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${primaryTextClassName}`}>미리보기</span>
            </button>
            {/* 누를 수 없을 때는 Component PROT / Button 의 Disabled 변형처럼 불투명도 40% 로 그린다 */}
            <button type="button" onClick={onSave} disabled={isSaveDisabled} className={`min-w-0 flex-1 disabled:cursor-default disabled:opacity-40 ${saveButtonClassName}`}>저장하기</button>
        </div>
    );
}

// 대표 사진 카드의 제목과 안내 문구 (받기 전 자리도 같은 글자를 그린다)
function PhotoCardHeading() {
    return (
        <div className="mt-[4.39px] ml-[15.998px] min-w-0 flex-1 pr-[6.33px]">
            <h2 className={`font-extrabold ${bodyClassName} ${primaryTextClassName}`}>대표 사진</h2>
            <p className={`mt-[3px] font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>
                상반신이 잘 보이는 사진을 권장해요.<br/>
                회원이 트레이너를 찾을 때 가장 먼저 보여요.
            </p>
        </div>
    );
}

// 프로필을 받기 전 자리. 대표 사진 카드(아바타, 문구, 사진 칸), 기본 정보 카드, 소개 칸을 같은 크기의 상자로 그리고 아래 버튼 줄은 그대로 둔다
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
