'use client';

import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import BackButton from "@/components/app/BackButton";
import Skeleton from "@/components/app/Skeleton";
import consentRecordsApi from "@/lib/api/consentRecordsApi";
import {PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";

// 내 약관·동의 관리 (법적문서 S13 '기존 선택 확인'). 피그마 시안이 없어 알림 설정 화면 모양을 따른다. 시안이 나오면 바꾼다
// 지난 버전의 동의를 지금 본문에 연결하지 않는다. 버전과 날짜만 보여 준다
const sources = {
    user: {queryFn: consentRecordsApi.index, queryKey: ['consent-records']},
    trainer: {queryFn: consentRecordsApi.trainerIndex, queryKey: ['trainer', 'consent-records']},
};

const secondaryClassName = 'font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const cardClassName = 'mx-[20px] mt-[18px] rounded-[24px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 지금 게시한 본문의 버전(서버 ConsentRecord::CURRENT_VERSION). 같은 버전으로 동의한 기록에만 원문을 잇는다
// ponytail: 본문을 바꿀 때는 지난 본문을 따로 남기고 버전별로 이어야 한다
const publishedVersion = '2027-01-06';
const originalPaths = {
    USER_TERMS: '/policy/terms',
    TRAINER_TERMS: '/trainer/policy/terms',
    TRAINER_PROFILE: '/trainer/policy/profile-sharing',
    LOCATION_TERMS: '/policy/location',
    MARKETING: '/policy/marketing',
};
const getOriginalPath = (record, variant) => {
    if (record.version !== publishedVersion) return null;
    const path = originalPaths[record.document];
    if (!path) return null;
    return variant === 'trainer' && !path.startsWith('/trainer') ? `/trainer${path}` : path;
};

const formatDate = (dateTime) => dateTime.slice(0, 10).replaceAll('-', '.');

export default function ConsentRecordsScreen({fallbackHref, variant}) {
    const source = sources[variant];
    const {data: records, isPending, isError} = useQuery({
        queryKey: source.queryKey,
        queryFn: () => source.queryFn().then(response => response.data.data),
    });

    return (
        <div className="pb-[40px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref={fallbackHref} className="mt-[2.87px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">약관·동의 관리</h1>
            </header>

            <main>
                {isPending && <div aria-busy="true" className={`${cardClassName} p-[17px]`}><Skeleton className="h-[40px] w-full rounded-[4px]"/></div>}
                {isError && <p className={`mx-[24px] mt-[18px] ${secondaryClassName}`}>동의 내역을 불러오지 못했어요. 잠시 뒤 다시 들어와 주세요.</p>}
                {records?.length === 0 && <p className={`mx-[24px] mt-[18px] ${secondaryClassName}`}>저장된 동의 내역이 없어요.</p>}
                {records?.length > 0 && (
                    <ul className={cardClassName}>
                        {records.map((record, index) => (
                            <li key={index} className="border-t border-[var(--prot-color-supporting-0f172a-alpha-7)] p-[17px] first:border-t-0 dark:border-[var(--prot-dark-border-default)]">
                                <p className="font-semibold wrap-anywhere text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{record.label}</p>
                                {record.center_name && <p className={`wrap-anywhere ${secondaryClassName}`}>{record.center_name}</p>}
                                <p className={secondaryClassName}>동의 {formatDate(record.agreed_at)}{record.version && ` · 문서 버전 ${record.version}`}</p>
                                {record.withdrawn_at && <p className={secondaryClassName}>철회 {formatDate(record.withdrawn_at)}</p>}
                                {getOriginalPath(record, variant) && <Link href={getOriginalPath(record, variant)} className={`underline ${secondaryClassName}`}>동의한 원문 보기</Link>}
                            </li>
                        ))}
                    </ul>
                )}
                <p className={`mx-[24px] mt-[14px] ${secondaryClassName}`}>광고 수신 동의는 알림 설정에서 끌 수 있어요.<br/>{records?.some(record => record.document === "PT_HEALTH") && <>PT 건강정보 동의는 마이의 PT 건강정보에서 철회할 수 있어요.<br/></>}그 밖의 동의 철회는 프로티 고객센터({PROT_EMAIL}, {PROT_PHONE}) 또는 해당 지점에 요청해 주세요.</p>
            </main>
        </div>
    );
}
