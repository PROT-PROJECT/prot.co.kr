'use client';

import {Suspense, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import InfoTip from "@/components/app/InfoTip";
import {AdminCard, AdminCaseTable, bodySmallClassName} from "@/components/admin/AdminCaseParts";
import AdminIndex, {AdminCellText, fetchAllAdminPages} from "@/components/admin/AdminIndex";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {borderColorClassName, captionClassName, cardClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName, tableMainTextClassName, tableSubTextClassName} from "@/components/owner/ownerClassNames";
import {DeviceOs, FormatDeviceOs} from "@/enums/types";
import useQueryForm from "@/hooks/useQueryForm";
import adminCenterAppStatsApi from "@/lib/api/admin/adminCenterAppStatsApi";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, CENTER_APP_STAT_PERIOD_DAYS} from "@/lib/util/constants";
import {formatAppStatMemberCount, formatDate, formatLabeledCounts, formatNumber} from "@/lib/util/utils";

const initialPeriod = String(Math.max(...CENTER_APP_STAT_PERIOD_DAYS));

const getCountCell = text => <span className={`block ${tableMainTextClassName}`}>{text}</span>;

const columns = [
    {key: 'name', label: '센터', width: '200fr', render: stat => <AdminCellText main={stat.name} sub={stat.code}/>},
    {key: 'linked_member_count', label: '앱 연결 회원', width: '110fr', render: stat => getCountCell(`${formatNumber(stat.linked_member_count)}명`)},
    {key: 'app_member_count', label: '앱 이용 회원', width: '110fr', render: stat => getCountCell(formatAppStatMemberCount(stat.app_member_count))},
    {key: 'web_member_count', label: '웹 이용 회원', width: '110fr', render: stat => getCountCell(formatAppStatMemberCount(stat.web_member_count))},
    {key: 'check_in_count', label: '출석', width: '90fr', render: stat => getCountCell(`${formatNumber(stat.check_in_count)}건`)},
    {key: 'pt_booking_count', label: 'PT 예약', width: '90fr', render: stat => getCountCell(`${formatNumber(stat.pt_booking_count)}건`)},
    {
        key: 'install_click_count', label: '설치 링크 클릭', width: '210fr', render: stat => (
            <div className="flex min-w-0 flex-col gap-[2px]">
                <span className={tableMainTextClassName}>{formatNumber(stat.install_click_count)}회</span>
                <span className={tableSubTextClassName}>
                    {formatLabeledCounts([
                        [FormatDeviceOs[DeviceOs.IOS], stat.ios_install_click_count],
                        [FormatDeviceOs[DeviceOs.ANDROID], stat.android_install_click_count],
                        [FormatDeviceOs[DeviceOs.OTHER], stat.other_install_click_count],
                    ])}
                </span>
            </div>
        ),
    },
];

// 유입 경로. 서버는 유입 경로를 남기지 않아 전체 수가 모두 '미확인'이다
const channelNames = ['헬스장 QR 코드', '문자', '트레이너 초대', 'SNS', '홈페이지', '미확인'];

const channelColumns = [
    {key: 'name', label: '유입 경로', width: '26%', render: row => row.name},
    ...[['clicks', '링크 클릭'], ['installs', '앱 첫 실행'], ['signUps', '회원가입'], ['links', '헬스장 연동']]
        .map(([key, label]) => ({key, label, width: '18.5%', render: row => (row[key] === null ? '—' : formatNumber(row[key]))})),
];

const headerSelectClassName = `h-[38px] w-[191px] cursor-pointer rounded-[12px] border px-[14px] font-bold ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

function AppStatOverview() {
    const {form, setForm} = useQueryForm({period: initialPeriod});
    const [centerId, setCenterId] = useState('');
    const summaryQuery = useQuery({
        queryKey: ['/api/admin/center-app-stats', 'summary', form.period],
        queryFn: () => adminCenterAppStatsApi.summary({period: form.period}).then(response => response.data.data),
    });
    const {data: centers = [], isPlaceholderData: isCentersPending} = useQuery({
        queryKey: ['/api/admin/center-app-stats', 'options', form.period],
        queryFn: () => fetchAllAdminPages('/api/admin/center-app-stats', {params: {period: form.period}}),
    });
    const summary = summaryQuery.isPlaceholderData ? undefined : summaryQuery.data;
    // 기간을 바꾸고 받는 동안에는 이전 기간의 수를 보이지 않는다
    const center = isCentersPending ? undefined : centers.find(item => String(item.id) === centerId);
    const clicks = centerId === '' ? summary?.install_click.total_count ?? null : center?.install_click_count ?? null;
    // 앱 첫 실행은 어느 센터에서 왔는지 알 수 없어 지점을 고르면 비운다
    const installs = centerId === '' ? summary?.app_install.total_count ?? null : null;
    // 회원가입은 센터를 알 수 없고, 연동은 센터별로도 센다. 이 값을 주지 않는 서버에서는 비운다
    const signUps = centerId === '' ? summary?.sign_up?.total_count ?? null : null;
    const linkSummary = summary?.center_link;
    const links = !linkSummary ? null : centerId === '' ? linkSummary.total_count : linkSummary.by_center.find(item => String(item.center_id) === centerId)?.count ?? 0;
    const metrics = [
        {title: '링크 클릭', value: clicks, description: centerId === '' ? '설치 링크를 누른 횟수' : '센터 링크를 누른 횟수'},
        {title: '앱 첫 실행', value: installs, description: '설치 후 앱을 처음 연 수'},
        {title: '회원가입', value: signUps, description: '가입을 마친 계정 수'},
        {title: '헬스장 연동', value: links, description: '센터 연결을 마친 계정 수', isAccent: true},
    ];
    const rows = channelNames.map(name => ({id: name, name, clicks: name === '미확인' ? clicks : null, installs: name === '미확인' ? installs : null, signUps: name === '미확인' ? signUps : null, links: name === '미확인' ? links : null}));

    // 세로 flex 안에서는 여백이 겹치지 않아 한 덩어리로 감싼다
    return (
        <div>
            <AdminPageHeader title="앱 유입 통계" description="관리 권한이 있는 센터의 유입 경로를 비교하세요.">
                <div className="mt-[2px] mr-[4px] flex gap-[14px]">
                    {/* 시안은 지점 이름 바로 뒤에 작은 화살표가 붙는다. 기본 목록은 그렇게 못 그려 투명하게 덮는다 */}
                    <span className={`relative flex items-center justify-center gap-[4px] has-[:focus-visible]:outline-2 ${headerSelectClassName}`}>
                        <span aria-hidden="true" className="truncate">{center?.name ?? '전체 지점'}</span><span aria-hidden="true" className="text-[10px]">▾</span>
                        <select aria-label="지점" value={centerId} onChange={event => setCenterId(event.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0">
                            <option value="">전체 지점</option>
                            {centers.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                        </select>
                    </span>
                    <select aria-label="기간" value={form.period} onChange={event => setForm({period: event.target.value})} className={`appearance-none [text-align-last:center] ${headerSelectClassName}`}>
                        {CENTER_APP_STAT_PERIOD_DAYS.map(days => (
                            <option key={days} value={String(days)}>
                                {String(days) === form.period && summary ? `${formatDate(summary.started_on, '.')} – ${formatDate(summary.ended_on, '.').slice(5)}` : `최근 ${days}일`}
                            </option>
                        ))}
                    </select>
                </div>
            </AdminPageHeader>
            {summaryQuery.isError && <p role="alert" className={`mt-[12px] ${bodySmallClassName} ${secondaryTextClassName}`}>유입 통계를 불러오지 못했어요.</p>}
            <div className="mt-[36px] grid grid-cols-4 gap-[19px]">
                {metrics.map(metric => (
                    <section key={metric.title} className={`min-h-[164px] min-w-0 p-[20px] ${cardClassName}`}>
                        <h2 className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{metric.title}</h2>
                        <p className={`mt-[16px] truncate text-[28px] leading-[36px] font-bold ${metric.isAccent ? 'text-[#c52f25] dark:text-[#ff8075]' : primaryTextClassName}`}>{metric.value === null ? '-' : `${formatNumber(metric.value)}건`}</p>
                        {/* 막대는 링크 클릭 대비 비율 */}
                        <div aria-hidden="true" className="mt-[14px] h-[4px] rounded-full bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[var(--prot-dark-admin-fill)]">
                            <div style={{width: `${clicks && metric.value ? Math.min(100, metric.value / clicks * 100) : 0}%`}} className="h-full rounded-full bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                        </div>
                        <p className={`mt-[16px] ${captionClassName} ${secondaryTextClassName}`}>{metric.description}</p>
                    </section>
                ))}
            </div>
            <AdminCard title="채널별 집계" description="출처를 알 수 없는 유입은 미확인으로 표시해요." className="mt-[24px] min-h-[519px] p-[24px]! pt-[22px]!">
                <div className="mt-[27px]">
                    <AdminCaseTable label="채널별 집계" columns={channelColumns} rows={rows} isLoading={false} emptyText="" rowClassName="h-[51px]"/>
                </div>
                <p className={`mt-[21px] flex gap-[21px] ${bodySmallClassName} ${secondaryTextClassName}`}>
                    <span className="flex gap-[9px]"><span>—</span>출처 확인 불가</span>
                    <span aria-hidden="true">/</span>
                    <span className="flex gap-[15px]"><span>0</span>유입 없음</span>
                </p>
            </AdminCard>
        </div>
    );
}

function CenterAppStatIndex() {
    return (
        <div className="flex flex-col gap-[16px]">
            <AppStatOverview/>
            {/* 시안에 없는 지점별 표. 있던 기능이라 아래에 남긴다 */}
            <div className="mt-[24px] flex items-center gap-[6px]">
                <h2 className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>센터별 이용 현황</h2>
                <InfoTip label="센터별 이용 현황 항목 설명" maxWidthClassName="max-w-[440px]">
                    앱 연결 회원은 센터 회원명부에 앱 계정이 연결된 회원 수예요. 기간과 상관없이 오늘 기준으로 집계돼요.<br/>
                    앱 이용 회원과 웹 이용 회원은 기간 안에 회원앱이나 웹 브라우저로 그 센터의 화면이나 기능을 이용한 연결 회원 수예요. 여러 번 이용해도 한 명으로 집계되고, 1명에서 4명이면 회원을 알아볼 수 있어 숫자 대신 5명 미만으로 표시돼요. 5명 미만인 센터끼리는 정렬 순서로도 많고 적음이 나뉘지 않아요.<br/>
                    출석은 기간 안의 체크인 수, PT 예약은 기간 안에 회원이 신청한 PT 예약 수예요. 거절되거나 취소된 신청도 집계돼요.
                </InfoTip>
            </div>
            <AdminIndex
                url="/api/admin/center-app-stats"
                name="센터"
                unit="곳"
                columns={columns}
                initialForm={{period: initialPeriod}}
                sorts={[
                    {value: '', label: '앱 이용 회원 ↓'},
                    {value: 'linked_member_count:desc', label: '앱 연결 회원 ↓'},
                    {value: 'web_member_count:desc', label: '웹 이용 회원 ↓'},
                    {value: 'check_in_count:desc', label: '출석 ↓'},
                    {value: 'pt_booking_count:desc', label: 'PT 예약 ↓'},
                    {value: 'install_click_count:desc', label: '설치 링크 클릭 ↓'},
                    {value: 'name:asc', label: '이름 ↑'},
                ]}
                searchLabel="센터 이름, 헬스장 코드 검색"
                searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
                emptyText="해당하는 센터가 없어요."
            />
        </div>
    );
}

export default function Page() {
    return (
        <Suspense>
            <CenterAppStatIndex/>
        </Suspense>
    );
}
