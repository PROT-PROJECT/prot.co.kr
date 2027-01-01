'use client';

import {useEffect, useState} from "react";
import Link from "next/link";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import FlowScreen, {FlowRow, FlowSection, flowAccentClassName, flowBoxClassName, flowPrimaryClassName, flowSecondaryClassName, flowSubClassName} from "@/components/app/FlowScreen";
import Skeleton from "@/components/app/Skeleton";
import ConsentCenterDialogs from "@/components/user/ConsentCenterDialogs";
import useConsentMutation from "@/hooks/useConsentMutation";
import useLocationAgreement from "@/hooks/useLocationAgreement";
import useReloadTrainerCenterData from "@/hooks/useReloadTrainerCenterData";
import useTrainerCenterTrainersQuery from "@/hooks/useTrainerCenterTrainersQuery";
import consentRecordsApi from "@/lib/api/consentRecordsApi";
import archivedVersions from "@/lib/policies/archive/versions";
import {PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";
import {showConfirm} from "@/lib/util/dialog";
import {pushOverlayClose} from "@/lib/util/overlayStack";
import {monthDay} from "@/lib/util/pause";

// 내 약관·동의 관리 (법적문서 S13 '기존 선택 확인').
// 회원: Figma '동의 관리 / 적용 중과 개정 예정', '동의 관리 / 지점별 연결' (2186:42341). 트레이너: '내 약관·동의 관리 / 현재와 예정', '헬스장별 동의' (2186:54554)
// 재동의는 서버가 알려준 문서(지금 버전보다 앞선 동의)만 받는다. 지점별 동의 철회는 바로 처리돼 시안의 '요청 접수' 상태는 없다. 트레이너의 철회는 그 지점 퇴사다 (다시 연결하기 시트는 회원만)
// 지난 버전의 동의는 그때 게시한 글(lib/policies/archive)에 잇는다. 원문이 없는 기록(버전 없음)은 날짜만 남긴다
const sources = {
    user: {
        queryFn: consentRecordsApi.index,
        queryKey: ['consent-records'],
        pendingFn: consentRecordsApi.pending,
        reagree: consentRecordsApi.reagree,
        marketingHref: '/mypage/notification-settings/marketing',
        addGymHref: '/mypage/center',
    },
    trainer: {
        queryFn: consentRecordsApi.trainerIndex,
        queryKey: ['trainer', 'consent-records'],
        pendingFn: consentRecordsApi.trainerPending,
        reagree: consentRecordsApi.trainerReagree,
        marketingHref: '/trainer/mypage/notification-settings/marketing',
        addGymHref: '/trainer/mypage/gyms/add',
    },
};

const requiredDocuments = ['USER_TERMS', 'TRAINER_TERMS', 'TRAINER_PROFILE'];

// 지금 게시한 본문의 버전(서버 ConsentRecord::CURRENT_VERSION)
const publishedVersion = '2027-01-06';
const originalPaths = {
    USER_TERMS: '/policy/terms',
    TRAINER_TERMS: '/trainer/policy/terms',
    TRAINER_PROFILE: '/trainer/policy/profile-sharing',
    LOCATION_TERMS: '/policy/location',
    MARKETING: '/policy/marketing',
};
const getDocumentPath = (document, variant) => {
    const path = originalPaths[document];
    if (!path) return null;
    return variant === 'trainer' && !path.startsWith('/trainer') ? `/trainer${path}` : path;
};
const getArchivedPath = (document, version, variant) => (archivedVersions[version]?.[variant].includes(document)
    ? `${variant === 'trainer' ? '/trainer' : ''}/policy/history?version=${version}&document=${document}`
    : null);
const getOriginalPath = (record, variant) => (record.version === publishedVersion
    ? getDocumentPath(record.document, variant)
    : getArchivedPath(record.document, record.version, variant));
// 게시한 본문을 보여 줄 수 있는 문서만 재동의를 받는다. 서버 버전이 본문과 다르면 다른 글에 동의한 기록이 남는다
// 지점별 동의서는 회원의 개인정보 제공만 창이 있다. 지점 광고, 트레이너의 지점 제공 재동의는 창이 생길 때까지 내놓지 않는다
const canReagree = (item, variant) => item.current_version === publishedVersion
    && (item.center_id === null ? getDocumentPath(item.document, variant) !== null : variant === 'user' && item.document === 'CENTER_THIRD_PARTY');
// 위치 약관은 게시한 본문이 선택 항목이라, 서버가 필수로 줘도 따로 받는다
const isRequired = (item) => item.is_required && item.document !== 'LOCATION_TERMS';
const centerKey = (record) => record.center_id ?? record.center_name ?? null;
const today = () => new Date().toLocaleDateString('sv-SE');

const formatDate = (dateTime) => dateTime.slice(0, 10).replaceAll('-', '.');
const koreanDate = (dateTime) => `${dateTime.slice(0, 4)}년 ${monthDay(dateTime)}`;
const versionText = (record) => record.version ? `문서 버전 ${record.version}` : '';

// 지난 버전 기록은 원문이 서로 달라 상자 아래 링크 하나가 아니라 줄마다 잇는다
function ArchivedLink({record, variant}) {
    const path = getArchivedPath(record.document, record.version, variant);

    return path ? <Link href={path} className={`self-start ${flowAccentClassName}`}>동의한 원문 보기</Link> : null;
}

// direct: 이 화면에서 바로 철회할 수 있는 동의
function Note({direct = []}) {
    return (
        <p className={flowSubClassName}>
            {direct.length > 0
                ? `${direct.join('과 ')} 동의는 여기서 바로 철회할 수 있어요. 다른 동의는 프로티 고객센터(${PROT_EMAIL}, ${PROT_PHONE})에 요청해 주세요.`
                : `동의를 철회하려면 프로티 고객센터(${PROT_EMAIL}, ${PROT_PHONE}) 또는 해당 지점에 요청해 주세요.`}
        </p>
    );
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
    const detail = [record.withdrawn_at && `${formatDate(record.agreed_at)} 동의`, record.version !== publishedVersion && versionText(record)].filter(Boolean).join(' · ');

    return (
        <>
            <FlowRow label={record.label} value={stateText(record)}/>
            {detail && <p className={flowSubClassName}>{detail}</p>}
            <ArchivedLink record={record} variant={variant}/>
        </>
    );
}

// 시안은 원문 링크를 상자 아래에 하나 둔다
function OriginalLink({records, variant, children}) {
    const path = records.filter(record => record.version === publishedVersion).map(record => getDocumentPath(record.document, variant) && getOriginalPath(record, variant)).find(Boolean);

    return path ? <div className="py-[3px]"><Link href={path} className={flowAccentClassName}>{children}</Link></div> : null;
}

export default function ConsentRecordsScreen({fallbackHref, variant}) {
    const source = sources[variant];
    const isTrainer = variant === 'trainer';
    const [view, setView] = useState('main');
    const [dialog, setDialog] = useState(null);
    const queryClient = useQueryClient();
    const {data: records, isPending, isError, isFetching} = useQuery({
        queryKey: source.queryKey,
        queryFn: () => source.queryFn().then(response => response.data.data),
    });
    const centerTrainersQuery = useTrainerCenterTrainersQuery(isTrainer);
    const {data: pending = []} = useQuery({
        queryKey: [...source.queryKey, 'pending'],
        queryFn: () => source.pendingFn().then(response => response.data.data),
        retry: false,
    });
    const reagree = useConsentMutation(source.reagree, () => queryClient.invalidateQueries({queryKey: source.queryKey}));
    const {isLocationAgreed, withdrawMutation} = useLocationAgreement();
    const withdrawLocation = async () => {
        const isConfirmed = await showConfirm({
            title: '위치서비스 동의를 철회할까요?',
            description: isTrainer
                ? '주변 헬스장 찾기, 거리 표시, 길찾기에서 현재 위치를 쓸 수 없고, 위치정보 이용 기록이 삭제돼요.'
                : '비콘 자동 출석과 내 주변 헬스장 찾기를 쓸 수 없고, 위치정보 이용 기록이 삭제돼요.',
            confirmLabel: '동의 철회',
            isDestructive: true,
        });
        if (isConfirmed) withdrawMutation.mutate();
    };
    const withdrawLocationButton = isLocationAgreed && (
        <button type="button" onClick={withdrawLocation} disabled={withdrawMutation.isPending} className={flowAccentClassName}>위치서비스 동의 철회</button>
    );

    const reloadTrainerCenterData = useReloadTrainerCenterData();
    const withdrawCenterMutation = useMutation({
        mutationFn: consentRecordsApi.trainerWithdraw,
        // 퇴사가 돼 지금 센터가 바뀔 수 있다. 내 정보를 먼저 받고 센터마다 다른 값을 다시 받는다 (근무 센터 삭제와 같다)
        onSuccess: reloadTrainerCenterData,
    });
    const withdrawCenter = async (record) => {
        const isConfirmed = await showConfirm({
            title: `${record.center_name} 동의를 철회할까요?`,
            description: '철회하면 이 헬스장에서 퇴사한 것으로 처리돼요. 다시 근무하려면 헬스장 대표에게 요청해야 해요.',
            confirmLabel: '철회하고 퇴사',
            isDestructive: true,
        });
        if (isConfirmed) withdrawCenterMutation.mutate(record.center_id);
    };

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
    // 지점 번호를 주지 않는 서버에서는 이름으로 묶는다
    const centers = [...new Set(centerRecords.map(centerKey))].map(key => ({key, name: centerRecords.find(record => centerKey(record) === key).center_name}));
    const addGym = <Link href={source.addGymHref} className={flowPrimaryClassName}>다른 헬스장 추가하기</Link>;
    const isDisconnected = (key) => {
        const links = centerRecords.filter(record => centerKey(record) === key && record.document === 'CENTER_THIRD_PARTY');
        return links.length > 0 && links.every(record => record.withdrawn_at);
    };
    // 재동의하면 새 기록이 쌓인다. 서버는 최신순으로 주므로 문서·지점마다 첫 기록이 지금 상태다
    const isLatest = (record) => records.find(other => other.document === record.document && centerKey(other) === centerKey(record)) === record;
    const stateLabel = (record) => (record.withdrawn_at ? '철회 완료' : isLatest(record) ? '동의 중' : '이전 동의');
    const withdrawable = (record) => record.document === 'CENTER_THIRD_PARTY' && record.center_id != null && !record.withdrawn_at && isLatest(record);

    // 지점 동의 기록이 생기기 전에 등록한 근무 센터는 철회 버튼을 붙일 기록이 없다
    // 한쪽만 새로 받은 사이에는 견주지 않는다. 지점 번호가 없는 응답만 이름으로 견주고, 같은 이름의 근무 센터가 둘이면 어느 쪽 기록인지 몰라 안내를 남긴다
    const centerTrainers = isFetching || centerTrainersQuery.isFetching ? [] : (centerTrainersQuery.data ?? []).filter(item => item.center);
    const isSameCenter = (record, item) => record.center_id != null
        ? record.center_id === item.center_id
        : record.center_name === item.center.name && centerTrainers.filter(other => other.center.name === item.center.name).length === 1;
    const unrecordedCenters = centerTrainers.filter(item => !centerRecords.some(record => record.document === 'CENTER_THIRD_PARTY' && isSameCenter(record, item)));

    const offered = pending.filter(item => canReagree(item, variant));
    const generalItems = offered.filter(item => item.center_id === null);
    const centerItems = offered.filter(item => item.center_id !== null);
    const requiredItems = generalItems.filter(isRequired);
    const isUpcoming = offered.some(item => item.current_version > today());
    const reviewButton = <button type="button" onClick={() => setView('reagree')} disabled={offered.length === 0} className={flowPrimaryClassName}>변경 내용 확인하기</button>;
    const pendingCards = offered.map(item => (
        <Card key={`${item.document}-${item.center_id}`} title={item.center_name ? `${item.center_name} 개인정보 제공` : item.label} action={<span className="text-[color:var(--prot-color-text-accent-contrast)] dark:text-[#E25241]">재동의 필요</span>}>
            {koreanDate(item.current_version)} 시행
        </Card>
    ));
    const dialogs = dialog && <ConsentCenterDialogs action={dialog} onClose={() => setDialog(null)}/>;

    // 다 동의하면 첫 화면으로 돌아온다
    if (view === 'reagree' && offered.length === 0) setView('main');

    if (view === 'reagree' && offered.length > 0) {
        return (
            <FlowScreen
                title="약관 개정 안내"
                onBack={() => setView('main')}
                badge="재동의 필요"
                heading="바뀐 내용을 확인해 주세요"
                description="새 내용을 확인한 뒤 동의해 주세요."
                footer={requiredItems.length > 0 && (
                    <>
                        <button type="button" onClick={() => setView('main')} className={flowSecondaryClassName}>거절</button>
                        <button type="button" onClick={() => reagree.mutate({documents: requiredItems.map(item => item.document)})} disabled={reagree.isPending} className={flowPrimaryClassName}>새 약관에 동의</button>
                    </>
                )}
            >
                {generalItems.map(item => (
                    <FlowSection key={item.document} title={item.label}>
                        <FlowRow label={item.current_version > today() ? '시행 예정일' : '시행일'} value={formatDate(item.current_version)}/>
                        {item.agreed_version && <FlowRow label="동의한 버전" value={getArchivedPath(item.document, item.agreed_version, variant)
                            ? <Link href={getArchivedPath(item.document, item.agreed_version, variant)} className={flowAccentClassName}>{item.agreed_version} 원문 보기</Link>
                            : item.agreed_version}/>}
                        <FlowRow label="새 약관" value={<Link href={getDocumentPath(item.document, variant)} className={flowAccentClassName}>전문 보기</Link>}/>
                        {!isRequired(item) && <FlowRow label="선택 동의" value={<button type="button" onClick={() => reagree.mutate({documents: [item.document]})} disabled={reagree.isPending} className={flowAccentClassName}>동의하기</button>}/>}
                    </FlowSection>
                ))}
                {centerItems.map(item => (
                    <FlowSection key={item.center_id} title={item.center_name}>
                        <FlowRow label={item.current_version > today() ? '시행 예정일' : '시행일'} value={formatDate(item.current_version)}/>
                        <FlowRow label="개인정보 제공" value={<button type="button" onClick={() => setDialog({type: 'reagree', centerId: item.center_id, centerName: item.center_name})} className={flowAccentClassName}>동의서 보기</button>}/>
                    </FlowSection>
                ))}
                {dialogs}
            </FlowScreen>
        );
    }

    if (view === 'centers') {
        return isTrainer ? (
            <FlowScreen title="헬스장별 동의" onBack={() => setView('main')} heading="개인정보 제공 동의" description="등록한 헬스장별로 동의한 문서를 확인하세요." footer={addGym}>
                {centerRecords.map((record, index) => {
                    const isLink = record.document === 'CENTER_THIRD_PARTY';

                    return (
                        <Card key={index} title={record.center_name} action={stateLabel(record)}>
                            <p>{koreanDate(record.withdrawn_at ?? record.agreed_at)} · {isLink ? (record.withdrawn_at ? '정보 제공 종료' : '소속 등록') : `${record.label}${record.withdrawn_at ? ' 철회' : ''}`}</p>
                            <p>{versionText(record)}</p>
                            {isLink && (
                                <div className="flex justify-between gap-[12px]">
                                    {/* 동의서 원문 보기는 서버 기능이 없어 자리만 둔다 */}
                                    <span aria-disabled="true" className="font-bold opacity-40">동의서 보기 ›</span>
                                    {withdrawable(record) && <button type="button" onClick={() => withdrawCenter(record)} disabled={withdrawCenterMutation.isPending} className={flowAccentClassName}>철회 요청</button>}
                                    {record.withdrawn_at && isDisconnected(centerKey(record)) && <Link href={source.addGymHref} className={flowAccentClassName}>다시 연결</Link>}
                                </div>
                            )}
                            {isLink && record.withdrawn_at && isDisconnected(centerKey(record)) && <p className="mt-[4px]">퇴사 처리된 헬스장은 대표에게 먼저 요청해 주세요.</p>}
                        </Card>
                    );
                })}
                <Note direct={centerRecords.some(withdrawable) ? ['지점별 개인정보 제공'] : []}/>
            </FlowScreen>
        ) : (
            <FlowScreen title={title} onBack={() => setView('main')} badge="헬스장별 동의" heading="연결한 헬스장" description="동의한 문서와 날짜를 지점별로 확인하세요." footer={addGym}>
                {centers.map(({key, name}) => (
                    <FlowSection key={key} title={name}>
                        {centerRecords.filter(record => centerKey(record) === key).map((record, index) => (
                            <div key={index} className="border-t border-[var(--prot-color-supporting-0f172a-alpha-7)] py-[6px] first:border-t-0 first:pt-0 last:pb-0 dark:border-[var(--prot-dark-border-default)]">
                                <FlowRow label={record.document === 'CENTER_THIRD_PARTY' ? '개인정보 제공' : record.label} value={stateLabel(record)} isAccent={!record.withdrawn_at && isLatest(record)}/>
                                {record.withdrawn_at
                                    ? <FlowRow label="처리일" value={formatDate(record.withdrawn_at)}/>
                                    : <FlowRow label="동의일" value={formatDate(record.agreed_at)}/>}
                                <p className={flowSubClassName}>{versionText(record)}</p>
                                <ArchivedLink record={record} variant={variant}/>
                                {withdrawable(record) && <button type="button" onClick={() => setDialog({type: 'withdraw', centerId: record.center_id, centerName: name})} className={flowAccentClassName}>철회 요청</button>}
                            </div>
                        ))}
                        {isDisconnected(key) && (typeof key === 'number'
                            ? <button type="button" onClick={() => setDialog({type: 'reconnect', centerId: key, centerName: name})} className={flowAccentClassName}>다시 연결하기</button>
                            : <Link href={source.addGymHref} className={flowAccentClassName}>다시 연결하기</Link>)}
                    </FlowSection>
                ))}
                {dialogs}
                <Note direct={centerRecords.some(withdrawable) ? ['지점별 개인정보 제공'] : []}/>
            </FlowScreen>
        );
    }

    const empty = records.length === 0 && <p className={flowSubClassName}>저장된 동의 내역이 없어요.</p>;

    if (isTrainer) {
        const isAgreed = (document) => terms.concat(centerRecords).some(record => record.document === document && !record.withdrawn_at);

        return (
            <FlowScreen title={title} fallbackHref={fallbackHref} heading="적용 중인 약관" description="동의 당시 문서와 날짜를 확인할 수 있어요." footer={reviewButton}>
                {empty}
                {terms.map((record, index) => {
                    const path = getOriginalPath(record, variant);

                    return (
                        <Card key={index} title={record.label} action={path && <Link href={path} className="relative touch-target">원문 보기 ›</Link>}>
                            <p>{koreanDate(record.agreed_at)} 동의{record.withdrawn_at ? ` · ${koreanDate(record.withdrawn_at)} 철회` : record.version === publishedVersion && ' · 현재 적용 중'}</p>
                            {record.version !== publishedVersion && <p>{versionText(record)}</p>}
                        </Card>
                    );
                })}
                <Card title="선택 동의" action={<Link href={source.marketingHref} className="relative touch-target">설정 변경 ›</Link>}>
                    <p>위치서비스 {isLocationAgreed ? '동의' : '미동의'} · 마케팅 수신 {isAgreed('MARKETING') ? '동의' : '거절'}</p>
                    {withdrawLocationButton}
                </Card>
                {centers.length > 0 && (
                    <button type="button" onClick={() => setView('centers')} className={`${flowBoxClassName} flex cursor-pointer justify-between gap-[12px] text-left font-bold`}>
                        헬스장별 정보 제공 동의 관리<span aria-hidden>›</span>
                    </button>
                )}
                {unrecordedCenters.map(item => (
                    <Card key={item.id} title={`${item.center.name} 개인정보 제공`}>
                        저장된 동의 기록이 없어 여기서는 철회할 수 없어요. 철회하려면 프로티 고객센터({PROT_EMAIL}, {PROT_PHONE})에 요청해 주세요.
                    </Card>
                ))}
                <h3 className="font-extrabold">{offered.length > 0 && !isUpcoming ? '다시 동의가 필요한 약관' : '시행 예정'}</h3>
                {offered.length > 0 ? pendingCards : <Card title="트레이너 이용약관" action="-">-</Card>}
                {/* 처리방침은 동의를 받는 문서가 아니라 서버에 개정 예정이 없다 */}
                <Card title="개인정보 처리방침" action="-">-</Card>
                <Note direct={[centerRecords.some(withdrawable) && '지점별 개인정보 제공', isLocationAgreed && '위치서비스'].filter(Boolean)}/>
            </FlowScreen>
        );
    }

    const required = terms.filter(record => requiredDocuments.includes(record.document));
    // 광고 수신 동의는 '광고성 정보 수신' 줄 아래에 날짜만 둔다
    const marketing = terms.filter(record => record.document === 'MARKETING');
    const optional = terms.filter(record => !requiredDocuments.includes(record.document) && record.document !== 'MARKETING');

    return (
        <FlowScreen title={title} fallbackHref={fallbackHref} badge="이용약관" heading="약관과 동의 내역" description="동의한 문서와 날짜를 확인할 수 있어요." footer={offered.length > 0 && reviewButton}>
            {empty}
            {offered.length > 0 && (
                <div className="flex flex-col gap-[8px]">
                    <h3 className="font-extrabold">{isUpcoming ? '시행 예정' : '다시 동의가 필요한 약관'}</h3>
                    {pendingCards}
                </div>
            )}
            <FlowSection title="현재 적용 중">
                {required.map((record, index) => <Record key={index} record={record} variant={variant}/>)}
                <FlowRow label="개인정보 처리방침" value={<Link href="/policy/privacy" className={flowAccentClassName}>전문 보기</Link>}/>
                <OriginalLink records={required} variant={variant}>내가 동의한 원문 보기</OriginalLink>
            </FlowSection>
            <FlowSection title="선택 동의">
                {optional.map((record, index) => <Record key={index} record={record} variant={variant}/>)}
                <FlowRow label="광고성 정보 수신" value={<Link href={source.marketingHref} className={flowAccentClassName}>수신 설정</Link>}/>
                {marketing.map((record, index) => (
                    <div key={index} className="flex flex-col">
                        <p className={flowSubClassName}>{[stateText(record), record.version !== publishedVersion && versionText(record)].filter(Boolean).join(' · ')}</p>
                        <ArchivedLink record={record} variant={variant}/>
                    </div>
                ))}
                {centerRecords.some(record => record.document === 'PT_HEALTH') && <FlowRow label="PT 건강정보" value={<Link href="/mypage/health" className={flowAccentClassName}>동의 관리</Link>}/>}
                {centers.length > 0 && <FlowRow label="헬스장별 개인정보 제공" value={<button type="button" onClick={() => setView('centers')} className={flowAccentClassName}>지점별로 보기</button>}/>}
                <OriginalLink records={optional} variant={variant}>위치기반서비스 약관 원문 보기</OriginalLink>
                {withdrawLocationButton && <div className="py-[3px]">{withdrawLocationButton}</div>}
            </FlowSection>
            <Note direct={[centerRecords.some(withdrawable) && '지점별 개인정보 제공', isLocationAgreed && '위치서비스'].filter(Boolean)}/>
        </FlowScreen>
    );
}
