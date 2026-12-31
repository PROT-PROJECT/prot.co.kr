'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import ProfileCenterSheet from "@/components/trainer/ProfileCenterSheet";
import ProfileCareerSheet from "@/components/trainer/ProfileCareerSheet";
import ProfileCertificateSheet from "@/components/trainer/ProfileCertificateSheet";
import ProfileSpecialtySheet from "@/components/trainer/ProfileSpecialtySheet";
import {primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {bodyClassName, editCardClassName, titleClassName} from "@/components/trainer/profileClassNames";
import useSelectTrainerCenterMutation from "@/hooks/useSelectTrainerCenterMutation";
import useTrainerCenterTrainersQuery from "@/hooks/useTrainerCenterTrainersQuery";
import {FormatGender, FormatTrainerSpecialty} from "@/enums/types";
import {findCurrentCenterTrainer, formatCareerYears} from "@/lib/util/utils";

/*
 * 트레이너 프로필 편집의 기본 정보 제목과 카드 (PROT / Card / Patterns, Kind=Profile credentials 95, 06 화면별 API 78 ~ 81)
 * Figma 프로토타입: 센터, 경력, 자격증 행이 소속센터(1:8968), 경력(1:8949), 자격증(1:8908) 바텀시트를 띄운다. 이름, 성별 행에는 연결이 없다
 *   전문분야 행은 Figma 에 없어 경력 아래에 더했고 전문분야 시트(ProfileSpecialtySheet)를 띄운다 (아래 전문분야 행)
 * 이름, 성별은 내 프로필 값이다 (이 화면에서 고치지 않는다)
 * 경력, 전문분야, 자격증은 시트의 저장하기로 고른 값을 행에 반영하고, 프로필 편집 저장하기가 프로필 저장 API 로 보낸다 (ProfileEditForm)
 *   경력을 적지 않은 트레이너(career_years 없음)는 경력 행을 '없음' 으로 쓴다
 *   전문분야는 고른 분야를 쉼표로 잇고, 고르지 않았으면 '없음' 으로 쓴다
 * 소속센터는 시트의 저장하기에서 바로 지금 센터를 바꾼다 (PATCH /api/trainer/centers/{center}/select, 81)
 *   시트 목록은 근무 중인 센터 GET /api/trainer/center-trainers 이고 시트를 열 때 받는다. 처음 고른 센터는 내 프로필의 지금 센터(is_current)다
 *   바꾸면 응답(트레이너 내 정보)으로 저장된 내 정보를 맞추고, 센터마다 다른 트레이너앱 값(홈, 일정, 회원, 소식 등)을 모두 다시 받는다
 * 자격증 행 값은 Figma 문구(생활스포츠지도사 2급 외)처럼 첫 자격증 이름 뒤에 외를 붙이고, 자격증이 하나면 이름만 보여 준다
 * 전문분야 행: Figma 프로필편집(1:8648)에 없다. 회원앱 트레이너 분야 칩과 검색필터가 거르는 값(trainer_profile.specialties)을 트레이너가 정할 곳이 없어서,
 *   경력 행과 같은 모양으로 경력 아래에 더했다 (정해야할것 확정된 것 06-1)
 */

// 자격증 행에 보일 첫 자격증 이름. 자격증이 둘 이상이면 행에서 이름 뒤에 외를 따로 붙인다 (이름이 길어 말줄임돼도 외가 남게)
const getFirstCertificateName = (certificates) => certificates.length === 0 ? '' : certificates[0].name;

// 행 글자는 Figma 에서 이름이 행 가운데보다 0.97px 위, 값이 2.46px 아래에 있다
// 행 사이 선이 있어서 첫 행만 높이가 다르다 (선 없이 52.05px, 선 0.789px 포함 53.432px)
const rowClassName = 'flex h-[53.432px] w-full items-center justify-between gap-[12px] border-t-[0.789px] border-[var(--prot-color-supporting-0f172a-alpha-7)] text-left first:h-[52.05px] first:border-t-0 dark:border-[var(--prot-dark-border-default)]';

const labelClassName = `relative -top-[0.97px] flex-none font-semibold whitespace-nowrap ${bodyClassName} ${secondaryTextClassName}`;

// 값(이름, 센터명, 자격증 이름)은 API 값이라 길면 한 줄로 말줄임한다
const valueClassName = `relative top-[2.46px] min-w-0 truncate font-extrabold ${bodyClassName} ${primaryTextClassName}`;

// Figma 카드(5행, 267.713px)는 행 높이 합보다 0.83px 낮게 고정돼 있어 마지막 행 아래 선 자리가 카드 밖으로 나간다
// 전문분야 행(53.432px)을 더한 만큼 높인다
const cardClassName = `mt-[10.428px] h-[321.145px] pr-[17.21px] pl-[17.19px] ${editCardClassName}`;

const basicInfoTitle = <h2 className={`mt-[25.007px] pl-[8px] font-extrabold whitespace-nowrap ${titleClassName} ${primaryTextClassName}`}>기본 정보</h2>;

// 행 이름 (받기 전 자리도 같은 이름을 그린다)
const rowLabels = ['이름', '성별', '센터', '경력', '전문분야', '자격증'];

// profile: 내 프로필, career: 지금 경력 행 값 (없으면 null), onCareerChange: 경력 시트 저장하기
// specialties: 지금 전문분야 행 값 (TrainerSpecialty 값 배열, 없으면 빈 배열), onSpecialtiesChange: 전문분야 시트 저장하기
// certificates: 지금 자격증 행 값 (ProfileCertificateSheet 의 toKeptCertificate 모양, 서버 순서), onCertificatesChange: 자격증 시트 저장하기
export default function ProfileBasicInfo({profile, career, onCareerChange, specialties, onSpecialtiesChange, certificates, onCertificatesChange}) {
    // 열려 있는 시트: center, career, specialty, certificate (닫혀 있으면 null)
    const [openSheetKey, setOpenSheetKey] = useState(null);

    const closeSheet = () => setOpenSheetKey(null);

    // 근무 중인 센터 목록은 소속센터 시트를 열 때 받는다 (헬스장 관리 목록과 같은 쿼리)
    const {data: centerTrainers, isLoading: isCenterTrainersLoading} = useTrainerCenterTrainersQuery(openSheetKey === 'center');

    // 지금 센터에 딸린 트레이너앱 값을 모두 다시 받는다 (이 화면의 내 프로필도 지금 센터가 바뀐다)
    const selectCenterMutation = useSelectTrainerCenterMutation({onSelected: closeSheet, onRemoved: closeSheet});

    const saveCareer = (selectedCareer) => {
        onCareerChange(selectedCareer);
        closeSheet();
    };

    const saveSpecialties = (selectedSpecialties) => {
        onSpecialtiesChange(selectedSpecialties);
        closeSheet();
    };

    const saveCertificates = (keptCertificates) => {
        onCertificatesChange(keptCertificates);
        closeSheet();
    };

    const currentCenterTrainer = findCurrentCenterTrainer(profile.centers);

    // 근무 중인 센터가 없을 때, 경력이나 전문분야를 적지 않았을 때의 행 값은 Figma 에 없어 '없음' 으로 쓴다. 이대로 정했다 (사용자 지시 11-24, 12-01)
    const sheetRows = [
        {key: 'center', label: '센터', value: currentCenterTrainer === undefined ? '없음' : currentCenterTrainer.center.name},
        {key: 'career', label: '경력', value: career === null ? '없음' : formatCareerYears(career)},
        {key: 'specialty', label: '전문분야', value: specialties.length === 0 ? '없음' : specialties.map(specialty => FormatTrainerSpecialty[specialty]).join(', ')},
        {key: 'certificate', label: '자격증', value: getFirstCertificateName(certificates), valueSuffix: certificates.length > 1 ? '외' : ''},
    ];

    return (
        <>
            {basicInfoTitle}
            <div className={cardClassName}>
                <div className={rowClassName}>
                    <span className={labelClassName}>이름</span>
                    {/* 연결이 없는 행은 화살표 대신 빈 자리(14px)가 있다 */}
                    <span className="flex min-w-0 items-center gap-[8px]">
                        <span className={valueClassName}>{profile.name}</span>
                        <span className="size-[14px] flex-none"/>
                    </span>
                </div>
                <div className={rowClassName}>
                    <span className={labelClassName}>성별</span>
                    <span className="flex min-w-0 items-center gap-[8px]">
                        <span className={valueClassName}>{FormatGender[profile.gender] ?? '선택 안 함'}</span>
                        <span className="size-[14px] flex-none"/>
                    </span>
                </div>
                {sheetRows.map(row => (
                    <button key={row.key} type="button" aria-haspopup="dialog" aria-expanded={openSheetKey === row.key} onClick={() => setOpenSheetKey(row.key)} className={`cursor-pointer ${rowClassName}`}>
                        <span className={labelClassName}>{row.label}</span>
                        <span className="flex min-w-0 items-center gap-[8px]">
                            <span className={valueClassName}>{row.value}</span>
                            {row.valueSuffix && <span className={`-ml-[4px] flex-none ${valueClassName}`}>{row.valueSuffix}</span>}
                            <ThemeImg className="relative -top-[0.1px] size-[18.004px] flex-none" src="/images/trainer-profile/icon_chevron_right.svg" darkSrc="/images/trainer-profile/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
                        </span>
                    </button>
                ))}
            </div>

            <ProfileCenterSheet
                centerTrainers={centerTrainers}
                isLoading={isCenterTrainersLoading}
                selectedCenterId={currentCenterTrainer === undefined ? null : currentCenterTrainer.center_id}
                isOpen={openSheetKey === 'center'}
                isSaving={selectCenterMutation.isPending}
                onClose={closeSheet}
                onSave={centerId => selectCenterMutation.mutate(centerId)}
            />
            <ProfileCareerSheet career={career} isOpen={openSheetKey === 'career'} onClose={closeSheet} onSave={saveCareer}/>
            <ProfileSpecialtySheet selectedSpecialties={specialties} isOpen={openSheetKey === 'specialty'} onClose={closeSheet} onSave={saveSpecialties}/>
            <ProfileCertificateSheet certificates={certificates} isOpen={openSheetKey === 'certificate'} onClose={closeSheet} onSave={saveCertificates}/>
        </>
    );
}

// 내 프로필을 받기 전 자리. 제목과 행 이름은 그대로 두고 값 자리를 막대로 그린다
export function ProfileBasicInfoSkeleton() {
    return (
        <>
            {basicInfoTitle}
            <div aria-busy="true" className={cardClassName}>
                {rowLabels.map(rowLabel => (
                    <div key={rowLabel} className={rowClassName}>
                        <span className={labelClassName}>{rowLabel}</span>
                        <Skeleton className="relative top-[2.46px] h-[16px] w-[96px] rounded-[4px]"/>
                    </div>
                ))}
            </div>
        </>
    );
}
