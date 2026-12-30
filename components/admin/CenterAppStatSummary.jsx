'use client';

import {useQuery} from "@tanstack/react-query";
import InfoTip from "@/components/app/InfoTip";
import Skeleton from "@/components/app/Skeleton";
import {bodySmallClassName, borderColorClassName, captionClassName, cardClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {ClientPlatform, DeviceOs, FormatClientPlatform, FormatDeviceOs} from "@/enums/types";
import useQueryForm from "@/hooks/useQueryForm";
import adminCenterAppStatsApi from "@/lib/api/admin/adminCenterAppStatsApi";
import {formatDate, formatLabeledCounts, formatNumber} from "@/lib/util/utils";

const metricClassName = `font-extrabold text-[length:var(--prot-metric-fontsize)] leading-[var(--prot-metric-lineheight)] ${primaryTextClassName}`;

const installClickTip = '센터의 앱 설치 QR을 스캔하거나 앱 설치 링크, 연동 요청 문자의 링크를 클릭한 수예요. 센터 정보가 없는 링크와 삭제된 센터의 링크를 클릭한 수는 유입 경로 미확인으로 집계돼요. 센터별 수는 아래 표에서 조회하실 수 있어요.';

const appInstallTip = '회원앱을 설치하고 처음 실행한 기기 수예요. 앱에서는 어느 센터의 링크로 설치했는지 알 수 없어 모두 유입 경로 미확인으로 집계돼요. 다시 설치한 기기, 예전 프로티 앱에서 업데이트한 기기, 이 집계를 시작하기 전에 설치한 기기도 처음 실행할 때 한 번 집계돼서 스토어의 다운로드 수와 다를 수 있어요.';

function SummaryBlock({title, tip, children}) {
    return (
        <div className={`flex min-w-0 flex-col rounded-[12px] border p-[16px] ${borderColorClassName}`}>
            <div className="flex items-center gap-[4px]">
                <p className={`truncate font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>{title}</p>
                <InfoTip label={`${title} 설명`} maxWidthClassName="max-w-[360px]">{tip}</InfoTip>
            </div>
            {children}
        </div>
    );
}

function SummaryValues({count, unit, detail, unattributedCount}) {
    return (
        <>
            <p className={`mt-[6px] truncate ${metricClassName}`}>{formatNumber(count)}{unit}</p>
            <p className={`mt-[2px] truncate ${captionClassName} ${tertiaryTextClassName}`}>{detail}</p>
            <p className={`mt-[2px] truncate ${captionClassName} ${tertiaryTextClassName}`}>유입 경로 미확인 {formatNumber(unattributedCount)}{unit}</p>
        </>
    );
}

function SummaryValuesSkeleton() {
    return (
        <div aria-busy="true">
            <div className="mt-[6px] flex h-[var(--prot-metric-lineheight)] items-center"><Skeleton className="h-[60%] w-[80px] rounded-[6px]"/></div>
            <div className="mt-[2px] flex h-[var(--prot-caption-lineheight)] items-center"><Skeleton className="h-[70%] w-[180px] rounded-[4px]"/></div>
            <div className="mt-[2px] flex h-[var(--prot-caption-lineheight)] items-center"><Skeleton className="h-[70%] w-[120px] rounded-[4px]"/></div>
        </div>
    );
}

export default function CenterAppStatSummary({initialPeriod}) {
    const {form} = useQueryForm({period: initialPeriod});
    const summaryQuery = useQuery({
        queryKey: ['/api/admin/center-app-stats', 'summary', form.period],
        queryFn: () => adminCenterAppStatsApi.summary({period: form.period}).then(response => response.data.data),
    });

    if (summaryQuery.isError) return null;

    const summary = summaryQuery.data;
    const isLoading = summaryQuery.isLoading || summaryQuery.isPlaceholderData;

    return (
        <section className={`p-[20px] ${cardClassName}`}>
            <div className="flex items-center gap-[6px]">
                <h2 className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>최근 {form.period}일</h2>
                {isLoading ? (
                    <Skeleton className="h-[12px] w-[150px] rounded-[4px]"/>
                ) : (
                    <span className={`${captionClassName} ${tertiaryTextClassName}`}>{formatDate(summary.started_on, '.')} ~ {formatDate(summary.ended_on, '.')}</span>
                )}
                <InfoTip label="앱 이용 현황 항목 설명" maxWidthClassName="max-w-[440px]">
                    앱 연결 회원은 센터 회원명부에 앱 계정이 연결된 회원 수예요. 기간과 상관없이 오늘 기준으로 집계돼요.<br/>
                    앱 이용 회원과 웹 이용 회원은 기간 안에 회원앱이나 웹 브라우저로 그 센터의 화면이나 기능을 이용한 연결 회원 수예요. 여러 번 이용해도 한 명으로 집계되고, 1명에서 4명이면 회원을 알아볼 수 있어 숫자 대신 5명 미만으로 표시돼요. 5명 미만인 센터끼리는 정렬 순서로도 많고 적음이 나뉘지 않아요.<br/>
                    출석은 기간 안의 체크인 수, PT 예약은 기간 안에 회원이 신청한 PT 예약 수예요. 거절되거나 취소된 신청도 집계돼요.
                </InfoTip>
            </div>
            <div className="mt-[14px] grid grid-cols-2 gap-[12px]">
                <SummaryBlock title="설치 링크 클릭" tip={installClickTip}>
                    {isLoading ? <SummaryValuesSkeleton/> : (
                        <SummaryValues
                            count={summary.install_click.total_count}
                            unit="회"
                            detail={formatLabeledCounts([
                                [FormatDeviceOs[DeviceOs.IOS], summary.install_click.ios_count],
                                [FormatDeviceOs[DeviceOs.ANDROID], summary.install_click.android_count],
                                [FormatDeviceOs[DeviceOs.OTHER], summary.install_click.other_count],
                            ])}
                            unattributedCount={summary.install_click.unattributed_count}
                        />
                    )}
                </SummaryBlock>
                <SummaryBlock title="앱 첫 실행" tip={appInstallTip}>
                    {isLoading ? <SummaryValuesSkeleton/> : (
                        <SummaryValues
                            count={summary.app_install.total_count}
                            unit="대"
                            detail={formatLabeledCounts([
                                [FormatClientPlatform[ClientPlatform.IOS], summary.app_install.ios_count],
                                [FormatClientPlatform[ClientPlatform.ANDROID], summary.app_install.android_count],
                            ])}
                            unattributedCount={summary.app_install.total_count}
                        />
                    )}
                </SummaryBlock>
            </div>
        </section>
    );
}
