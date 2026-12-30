'use client';

import {useEffect, useState} from "react";
import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import FlowScreen, {FlowRow, FlowSection, flowAccentClassName, flowBoxClassName, flowPrimaryClassName, flowSubClassName} from "@/components/app/FlowScreen";
import Skeleton from "@/components/app/Skeleton";
import consentRecordsApi from "@/lib/api/consentRecordsApi";
import {PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";
import {pushOverlayClose} from "@/lib/util/overlayStack";
import {monthDay} from "@/lib/util/pause";

// 내 약관·동의 관리 (법적문서 S13 '기존 선택 확인').
// 회원: Figma '동의 관리 / 적용 중과 개정 예정', '동의 관리 / 지점별 연결' (2186:42341). 트레이너: '내 약관·동의 관리 / 현재와 예정', '헬스장별 동의' (2186:54554)
// 시안의 시행 예정, 재동의, 철회 요청·접수는 서버에 없어 두지 않는다
// 지난 버전의 동의를 지금 본문에 연결하지 않는다. 원문을 이을 수 없는 기록은 버전을 글로 남긴다
const sources = {
    user: {
        queryFn: consentRecordsApi.index,
        queryKey: ['consent-records'],
        marketingHref: '/mypage/notification-settings/marketing',
        addGymHref: '/mypage/center',
    },
    trainer: {
        queryFn: consentRecordsApi.trainerIndex,
        queryKey: ['trainer', 'consent-records'],
        marketingHref: '/trainer/mypage/notification-settings/marketing',
        addGymHref: '/trainer/mypage/gyms/add',
    },
};

const requiredDocuments = ['USER_TERMS', 'TRAINER_TERMS', 'TRAINER_PROFILE'];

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
const koreanDate = (dateTime) => `${dateTime.slice(0, 4)}년 ${monthDay(dateTime)}`;
const versionText = (record) => record.version ? `문서 버전 ${record.version}` : '';

function Note() {
    return <p className={flowSubClassName}>동의를 철회하려면 프로티 고객센터({PROT_EMAIL}, {PROT_PHONE}) 또는 해당 지점에 요청해 주세요.</p>;
}

// 트레이너 시안의 카드: 제목과 오른쪽 동작, 아래 설명 줄
function Card({title, action, children}) {
    return (
        <div className={flowBoxClassName}>
            <div className="flex items-start justify-between gap-[12px]">
                <p className="min-w-0 wrap-anywhere font-bold">{title}</p>
                {action && <span className="flex-none font-bold">{action}</span>}
            </div>
            {children && <div className={`mt-[4px] ${flowSubClassName}`}>{children}</div>}
        </div>
    );
}

const stateText = (record) => record.withdrawn_at ? `${formatDate(record.withdrawn_at)} 철회` : `${formatDate(record.agreed_at)} 동의`;

// 회원 시안의 상자 안 한 건
function Record({record, variant}) {
    const detail = [record.withdrawn_at && `${formatDate(record.agreed_at)} 동의`, !getOriginalPath(record, variant) && versionText(record)].filter(Boolean).join(' · ');

    return (
        <>
            <FlowRow label={record.label} value={stateText(record)}/>
            {detail && <p className={flowSubClassName}>{detail}</p>}
        </>
    );
}

// 시안은 원문 링크를 상자 아래에 하나 둔다
function OriginalLink({records, variant, children}) {
    const path = records.map(record => getOriginalPath(record, variant)).find(Boolean);

    return path ? <div className="py-[3px]"><Link href={path} className={flowAccentClassName}>{children}</Link></div> : null;
}

export default function ConsentRecordsScreen({fallbackHref, variant}) {
    const source = sources[variant];
    const isTrainer = variant === 'trainer';
    const [view, setView] = useState('main');
    const {data: records, isPending, isError} = useQuery({
        queryKey: source.queryKey,
        queryFn: () => source.queryFn().then(response => response.data.data),
    });

    // 지점별 화면은 같은 주소의 안쪽 화면이라 안드로이드 뒤로가기는 첫 화면으로 돌린다
    useEffect(() => {
        if (view === 'main') return;
        return pushOverlayClose(() => setView('main'));
    }, [view]);

    const title = '내 약관·동의 관리';

    if (isPending || isError) {
        return (
            <FlowScreen title={title} fallbackHref={fallbackHref}>
                {isPending
                    ? <div aria-busy="true"><Skeleton className="h-[72px] w-full rounded-[18px]"/></div>
                    : <p className={flowSubClassName}>동의 내역을 불러오지 못했어요. 잠시 뒤 다시 들어와 주세요.</p>}
            </FlowScreen>
        );
    }

    const terms = records.filter(record => !record.center_name);
    const centerRecords = records.filter(record => record.center_name);
    // ponytail: 서버가 지점 번호를 주지 않아 이름으로 묶는다. 이름이 같은 지점은 한 묶음이 된다
    const centers = [...new Set(centerRecords.map(record => record.center_name))];
    const addGym = <Link href={source.addGymHref} className={flowPrimaryClassName}>다른 헬스장 추가하기</Link>;
    const isDisconnected = (centerName) => {
        const links = centerRecords.filter(record => record.center_name === centerName && record.document === 'CENTER_THIRD_PARTY');
        return links.length > 0 && links.every(record => record.withdrawn_at);
    };

    if (view === 'centers') {
        return isTrainer ? (
            <FlowScreen title="헬스장별 동의" onBack={() => setView('main')} heading="개인정보 제공 동의" description="등록한 헬스장별로 동의한 문서를 확인하세요." footer={addGym}>
                {centerRecords.map((record, index) => {
                    const isLink = record.document === 'CENTER_THIRD_PARTY';

                    return (
                        <Card key={index} title={record.center_name} action={record.withdrawn_at ? '철회 완료' : '동의 중'}>
                            <p>{koreanDate(record.withdrawn_at ?? record.agreed_at)} · {isLink ? (record.withdrawn_at ? '정보 제공 종료' : '소속 등록') : `${record.label}${record.withdrawn_at ? ' 철회' : ''}`}</p>
                            <p>{versionText(record)}</p>
                            {isLink && (
                                <div className="flex justify-between gap-[12px]">
                                    {/* 동의서 원문 보기와 철회 요청은 서버 기능이 없어 자리만 둔다 */}
                                    <span aria-disabled="true" className="font-bold opacity-40">동의서 보기 ›</span>
                                    {!record.withdrawn_at && <span aria-disabled="true" className="opacity-40">철회 요청</span>}
                                    {record.withdrawn_at && isDisconnected(record.center_name) && <Link href={source.addGymHref} className={flowAccentClassName}>다시 연결</Link>}
                                </div>
                            )}
                        </Card>
                    );
                })}
                <Note/>
            </FlowScreen>
        ) : (
            <FlowScreen title={title} onBack={() => setView('main')} badge="헬스장별 동의" heading="연결한 헬스장" description="동의한 문서와 날짜를 지점별로 확인하세요." footer={addGym}>
                {centers.map(centerName => (
                    <FlowSection key={centerName} title={centerName}>
                        {centerRecords.filter(record => record.center_name === centerName).map((record, index) => (
                            <div key={index} className="border-t border-[var(--prot-color-supporting-0f172a-alpha-7)] py-[6px] first:border-t-0 first:pt-0 last:pb-0 dark:border-[var(--prot-dark-border-default)]">
                                <FlowRow label={record.document === 'CENTER_THIRD_PARTY' ? '개인정보 제공' : record.label} value={record.withdrawn_at ? '철회 완료' : '동의 중'} isAccent={!record.withdrawn_at}/>
                                {record.withdrawn_at
                                    ? <FlowRow label="처리일" value={formatDate(record.withdrawn_at)}/>
                                    : <FlowRow label="동의일" value={formatDate(record.agreed_at)}/>}
                                <p className={flowSubClassName}>{versionText(record)}</p>
                            </div>
                        ))}
                        {isDisconnected(centerName) && <Link href={source.addGymHref} className={flowAccentClassName}>다시 연결하기</Link>}
                    </FlowSection>
                ))}
                <Note/>
            </FlowScreen>
        );
    }

    const empty = records.length === 0 && <p className={flowSubClassName}>저장된 동의 내역이 없어요.</p>;

    if (isTrainer) {
        const isAgreed = (document) => terms.concat(centerRecords).some(record => record.document === document && !record.withdrawn_at);

        // 시행 예정 약관과 재동의는 서버 기능이 없어 시안의 자리만 비워 둔다
        const upcoming = <button type="button" disabled className={flowPrimaryClassName}>변경 내용 확인하기</button>;

        return (
            <FlowScreen title={title} fallbackHref={fallbackHref} heading="적용 중인 약관" description="동의 당시 문서와 날짜를 확인할 수 있어요." footer={upcoming}>
                {empty}
                {terms.map((record, index) => {
                    const path = getOriginalPath(record, variant);

                    return (
                        <Card key={index} title={record.label} action={path && <Link href={path} className="relative touch-target">원문 보기 ›</Link>}>
                            <p>{koreanDate(record.agreed_at)} 동의{record.withdrawn_at ? ` · ${koreanDate(record.withdrawn_at)} 철회` : path && ' · 현재 적용 중'}</p>
                            {!path && <p>{versionText(record)}</p>}
                        </Card>
                    );
                })}
                <Card title="선택 동의" action={<Link href={source.marketingHref} className="relative touch-target">설정 변경 ›</Link>}>
                    위치서비스 {isAgreed('LOCATION_TERMS') ? '동의' : '미동의'} · 마케팅 수신 {isAgreed('MARKETING') ? '동의' : '거절'}
                </Card>
                {centers.length > 0 && (
                    <button type="button" onClick={() => setView('centers')} className={`${flowBoxClassName} flex cursor-pointer justify-between gap-[12px] text-left font-bold`}>
                        헬스장별 정보 제공 동의 관리<span aria-hidden>›</span>
                    </button>
                )}
                <h3 className="font-extrabold">시행 예정</h3>
                <Card title="트레이너 이용약관" action="-">-</Card>
                <Card title="개인정보 처리방침" action="-">-</Card>
                <Note/>
            </FlowScreen>
        );
    }

    const required = terms.filter(record => requiredDocuments.includes(record.document));
    // 광고 수신 동의는 '광고성 정보 수신' 줄 아래에 날짜만 둔다
    const marketing = terms.filter(record => record.document === 'MARKETING');
    const optional = terms.filter(record => !requiredDocuments.includes(record.document) && record.document !== 'MARKETING');

    return (
        <FlowScreen title={title} fallbackHref={fallbackHref} badge="이용약관" heading="약관과 동의 내역" description="동의한 문서와 날짜를 확인할 수 있어요.">
            {empty}
            <FlowSection title="현재 적용 중">
                {required.map((record, index) => <Record key={index} record={record} variant={variant}/>)}
                <FlowRow label="개인정보 처리방침" value={<Link href="/policy/privacy" className={flowAccentClassName}>전문 보기</Link>}/>
                <OriginalLink records={required} variant={variant}>내가 동의한 원문 보기</OriginalLink>
            </FlowSection>
            <FlowSection title="선택 동의">
                {optional.map((record, index) => <Record key={index} record={record} variant={variant}/>)}
                <FlowRow label="광고성 정보 수신" value={<Link href={source.marketingHref} className={flowAccentClassName}>수신 설정</Link>}/>
                {marketing.map((record, index) => <p key={index} className={flowSubClassName}>{[stateText(record), !getOriginalPath(record, variant) && versionText(record)].filter(Boolean).join(' · ')}</p>)}
                {centerRecords.some(record => record.document === 'PT_HEALTH') && <FlowRow label="PT 건강정보" value={<Link href="/mypage/health" className={flowAccentClassName}>동의 관리</Link>}/>}
                {centers.length > 0 && <FlowRow label="헬스장별 개인정보 제공" value={<button type="button" onClick={() => setView('centers')} className={flowAccentClassName}>지점별로 보기</button>}/>}
                <OriginalLink records={optional} variant={variant}>위치기반서비스 약관 원문 보기</OriginalLink>
            </FlowSection>
            <Note/>
        </FlowScreen>
    );
}
