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

const getFirstCertificateName = (certificates) => certificates.length === 0 ? '' : certificates[0].name;

const rowClassName = 'flex h-[53.432px] w-full items-center justify-between gap-[12px] border-t-[0.789px] border-[var(--prot-color-supporting-0f172a-alpha-7)] text-left first:h-[52.05px] first:border-t-0 dark:border-[var(--prot-dark-border-default)]';

const labelClassName = `relative -top-[0.97px] flex-none font-semibold whitespace-nowrap ${bodyClassName} ${secondaryTextClassName}`;

const valueClassName = `relative top-[2.46px] min-w-0 truncate font-extrabold ${bodyClassName} ${primaryTextClassName}`;

const cardClassName = `mt-[10.428px] h-[321.145px] pr-[17.21px] pl-[17.19px] ${editCardClassName}`;

const basicInfoTitle = <h2 className={`mt-[25.007px] pl-[8px] font-extrabold whitespace-nowrap ${titleClassName} ${primaryTextClassName}`}>기본 정보</h2>;

const rowLabels = ['이름', '성별', '센터', '경력', '전문분야', '자격증'];

export default function ProfileBasicInfo({profile, career, onCareerChange, specialties, onSpecialtiesChange, certificates, onCertificatesChange}) {
    const [openSheetKey, setOpenSheetKey] = useState(null);

    const closeSheet = () => setOpenSheetKey(null);

    const {data: centerTrainers, isLoading: isCenterTrainersLoading} = useTrainerCenterTrainersQuery(openSheetKey === 'center');

    const selectCenterMutation = useSelectTrainerCenterMutation({onSelected: closeSheet});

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
                    <span className="flex min-w-0 items-center gap-[8px]">
                        <span className={valueClassName}>{profile.name}</span>
                        <span className="size-[14px] flex-none"/>
                    </span>
                </div>
                <div className={rowClassName}>
                    <span className={labelClassName}>성별</span>
                    <span className="flex min-w-0 items-center gap-[8px]">
                        <span className={valueClassName}>{FormatGender[profile.gender]}</span>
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
