'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import {AccountStatusBadge, isWithdrawn} from "@/components/admin/adminAccounts";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {FormatTrainerSpecialty, TrainerSpecialty} from "@/enums/types";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL, TRAINER_CAREER_RANGE_OPTIONS} from "@/lib/util/constants";
import {formatCareerYears, formatDateTime, formatNullableContact, toSelectOptions} from "@/lib/util/utils";

/*
 * 관리자 트레이너 프로필 (고객이 고른 시안 A 의 목록과 오른쪽 수정 패널)
 * 목록: GET /api/admin/trainer-profiles (specialty, career_range, word, order_by, order_direction, page). 검색어는 트레이너 이름만 찾는다
 * 상세: GET /api/admin/trainer-profiles/{id}. 자격증(certificates)은 상세에만 와서 패널에서 값만 보여 주고, 고치는 곳은 자격증 메뉴다
 * 수정: PATCH /api/admin/trainer-profiles/{id} (career_started_year, specialties, introduction, one_line_introduction, photo_imgs)
 *   경력 시작 연도, 소개, 한 줄 소개는 보내지 않으면 서버가 지워서 모두 고칠 수 있는 칸으로 두어 지금 값을 다시 보낸다
 * 프로필은 트레이너 가입 때 생기고 트레이너 계정과 한 행이라 등록, 삭제 API 가 없어 추가 버튼과 삭제 버튼을 두지 않는다
 * 탈퇴한 트레이너의 프로필도 목록에 와서(트레이너 관계가 withTrashed) 계정 칸에 탈퇴, 정지를 보여 준다
 * 응답에 등록일(created_at)이 없어 표에 두지 않았다. 정렬은 서버가 받는 created_at, career_started_year 만 둔다
 */

// 서버가 받는 사진 칸 최대 장 수 (TrainerProfile::MAX_PHOTO_COUNT)
const photoMaxCount = 10;

const specialtyOptions = toSelectOptions(Object.values(TrainerSpecialty), FormatTrainerSpecialty);

const isTrainerWithdrawn = profile => isWithdrawn(profile.trainer);

// 전문분야를 고르지 않은 프로필은 null 이다 (트레이너 저장, 관리자 수정 모두 빈 목록을 null 로 저장한다)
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

// 상세의 자격증 (취득연도 내림차순). 인증한 자격증은 이름 뒤에 인증을 붙인다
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
    // 탈퇴한 트레이너의 프로필은 회원에게 보이지 않아 고칠 일이 없다. 회원 화면과 같이 값만 보여준다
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

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <TrainerProfileIndex/>
        </Suspense>
    );
}
