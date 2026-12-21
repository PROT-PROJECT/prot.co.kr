'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import {AccountStatusBadge, isWithdrawn} from "@/components/admin/adminAccounts";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {FormatTrainerSpecialty, TrainerSpecialty} from "@/enums/types";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL, TRAINER_CAREER_RANGE_OPTIONS} from "@/lib/util/constants";
import {formatCareerYears, formatDateTime, formatNullableContact, toSelectOptions} from "@/lib/util/utils";

const photoMaxCount = 10;

const specialtyOptions = toSelectOptions(Object.values(TrainerSpecialty), FormatTrainerSpecialty);

const isTrainerWithdrawn = profile => isWithdrawn(profile.trainer);

const formatSpecialties = specialties => (specialties === null ? EMPTY_CELL_LABEL : specialties.map(specialty => FormatTrainerSpecialty[specialty]).join(', '));

const formatCareer = profile => (profile.career_years === null ? EMPTY_CELL_LABEL : formatCareerYears(profile.career_years));

const columns = [
    {key: 'trainer', label: '트레이너', width: '200fr', render: profile => <AdminCellText main={profile.trainer.name} sub={profile.one_line_introduction ?? EMPTY_CELL_LABEL}/>},
    {key: 'contact', label: '휴대폰', width: '140fr', render: profile => <span className={`block ${tableMainTextClassName}`}>{formatNullableContact(profile.trainer.contact)}</span>},
    {key: 'career_years', label: '경력', width: '90fr', render: profile => <span className={`block ${tableMainTextClassName}`}>{formatCareer(profile)}</span>},
    {key: 'specialties', label: '전문분야', width: '200fr', render: profile => <span className={`block ${tableMainTextClassName}`}>{formatSpecialties(profile.specialties)}</span>},
    {key: 'photo_imgs', label: '사진', width: '70fr', render: profile => <span className={`block ${tableMainTextClassName}`}>{profile.photo_imgs.length}장</span>},
    {
        key: 'status', label: '계정', width: '104px',
        render: profile => <AccountStatusBadge account={profile.trainer}/>,
    },
];

function CertificateList({certificates}) {
    if (certificates.length === 0) return '등록한 자격증이 없어요.';

    return (
        <ul className="flex min-w-0 flex-col gap-[4px]">
            {certificates.map(certificate => (
                <li key={certificate.id} className="break-words">
                    {certificate.name} ({certificate.issuer}, {certificate.acquired_year}년){certificate.verified_at !== null && ' 인증'}
                </li>
            ))}
        </ul>
    );
}

const panel = {
    title: '트레이너 프로필',
    getSubtitle: profile => `${profile.trainer.name} 트레이너`,
    isReadonly: isTrainerWithdrawn,
    fields: [
        {
            type: 'info', rows: [
                {label: '휴대폰', getValue: profile => formatNullableContact(profile.trainer.contact)},
                {label: '경력', getValue: formatCareer},
                {label: '탈퇴일', getValue: profile => formatDateTime(profile.trainer.deleted_at, '.'), isHidden: profile => !isTrainerWithdrawn(profile)},
            ],
        },
        {type: 'number', key: 'career_started_year', label: '경력 시작 연도', suffix: '년', placeholder: '예: 2018', hint: '일을 시작한 해를 4자리로 넣어요. 트레이너앱처럼 1~50년차(최근 50년 안)만 넣을 수 있고, 비우고 저장하면 경력이 지워져요.'},
        {type: 'checkboxes', key: 'specialties', label: '전문분야', options: specialtyOptions},
        {type: 'text', key: 'one_line_introduction', label: '한 줄 소개', maxLength: 80},
        {type: 'textarea', key: 'introduction', label: '소개', maxLength: 200},
        {type: 'images', key: 'photo_imgs', label: '사진', maxCount: photoMaxCount},
        {type: 'readonly', label: '자격증', getValue: profile => <CertificateList certificates={profile.certificates}/>, hint: '자격증은 자격증 메뉴에서 고칠 수 있어요.'},
    ],
};

function TrainerProfileIndex() {
    return (
        <AdminIndex
            url="/api/admin/trainer-profiles"
            name="트레이너 프로필"
            unit="명"
            columns={columns}
            initialForm={{specialty: '', career_range: ''}}
            filters={[
                {key: 'specialty', label: '전문분야', allLabel: '전문분야 전체', options: specialtyOptions},
                {key: 'career_range', label: '경력', allLabel: '경력 전체', options: TRAINER_CAREER_RANGE_OPTIONS},
            ]}
            sorts={[
                {value: '', label: '등록일 ↓'},
                {value: 'created_at:asc', label: '등록일 ↑'},
                {value: 'career_started_year:asc', label: '경력 시작 연도 ↑'},
                {value: 'career_started_year:desc', label: '경력 시작 연도 ↓'},
            ]}
            searchLabel="트레이너 이름 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            panel={panel}
            emptyText="해당하는 트레이너 프로필이 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <TrainerProfileIndex/>
        </Suspense>
    );
}
