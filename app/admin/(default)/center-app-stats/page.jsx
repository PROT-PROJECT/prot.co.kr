'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import CenterAppStatSummary from "@/components/admin/CenterAppStatSummary";
import {tableMainTextClassName, tableSubTextClassName} from "@/components/owner/ownerClassNames";
import {DeviceOs, FormatDeviceOs} from "@/enums/types";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, CENTER_APP_STAT_PERIOD_DAYS} from "@/lib/util/constants";
import {formatAppStatMemberCount, formatLabeledCounts, formatNumber} from "@/lib/util/utils";

const initialPeriod = String(Math.max(...CENTER_APP_STAT_PERIOD_DAYS));

const periodFilter = {key: 'period', label: '기간', options: CENTER_APP_STAT_PERIOD_DAYS.map(days => ({value: String(days), label: `최근 ${days}일`}))};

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

function CenterAppStatIndex() {
    return (
        <div className="flex flex-col gap-[16px]">
            <CenterAppStatSummary initialPeriod={initialPeriod}/>
            <AdminIndex
                url="/api/admin/center-app-stats"
                name="센터"
                unit="곳"
                columns={columns}
                initialForm={{period: initialPeriod}}
                filters={[periodFilter]}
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
