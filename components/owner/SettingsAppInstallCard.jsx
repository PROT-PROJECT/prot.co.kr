'use client';

import {useQuery} from "@tanstack/react-query";
import InfoTip from "@/components/app/InfoTip";
import Skeleton from "@/components/app/Skeleton";
import {SettingsQrImage, SettingsQrImageSkeleton, SettingsQrSaveButton, settingsQrCardClassName} from "@/components/owner/SettingsQrParts";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useQrCodeImage from "@/hooks/useQrCodeImage";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {getAppInstallUrl} from "@/lib/util/appInstall";
import {showAlert} from "@/lib/util/dialog";
import {copyToClipboard, formatAppStatMemberCount, formatNumber} from "@/lib/util/utils";
import {bodySmallClassName, borderColorClassName, captionClassName, primaryTextClassName, secondaryTextClassName, settingsCardButtonClassName, settingsCardDescriptionClassName, settingsCardTitleClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";

const appStatsQueryKey = ['owner', 'center-app-stats'];

const statHeaderClassName = `py-[6px] pr-[16px] text-left font-semibold whitespace-nowrap ${captionClassName} ${tertiaryTextClassName}`;
const statCellClassName = `py-[6px] pr-[16px] whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`;

const periodSkeleton = <span className="flex h-[var(--prot-caption-lineheight)] items-center"><Skeleton as="span" className="h-[12px] w-[48px] rounded-[4px]"/></span>;
const countSkeleton = <span className="flex h-[var(--prot-bodysmall-lineheight)] items-center"><Skeleton as="span" className="h-[14px] w-[56px] rounded-[4px]"/></span>;

export default function SettingsAppInstallCard({className = ''}) {
    const {data: center, isError} = useOwnerCenterQuery();
    const appStatsQuery = useQuery({
        queryKey: appStatsQueryKey,
        queryFn: () => ownerCentersApi.appStats().then(response => response.data.data),
    });

    const centerId = center === undefined ? null : center.id;
    const qrImage = useQrCodeImage(centerId, origin => getAppInstallUrl(origin, centerId));

    const copyLink = async () => {
        const isCopied = await copyToClipboard(qrImage.url);
        showAlert(isCopied ? {title: '링크를 복사했어요.'} : {title: '링크를 복사하지 못했어요.', description: '앱 설치 링크를 직접 선택해 복사해주세요.'});
    };

    if (isError) return null;
    if (center === undefined) return <AppInstallCardSkeleton className={className}/>;

    return (
        <section className={`${settingsQrCardClassName} ${className}`}>
            <SettingsQrImage qrImage={qrImage} alt="앱 설치 QR 코드"/>
            <div className="flex min-w-0 flex-1 flex-col">
                <h2 className={settingsCardTitleClassName}>앱 설치 QR</h2>
                <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>
                    회원이 이 QR을 스캔하거나 링크를 클릭하면 휴대폰에 맞는 스토어로 이동해요. 이미지를 저장해 헬스장에 게시하거나 링크를 회원에게 보내주세요.
                </p>
                {qrImage === null ? (
                    <div className="mt-[8px] flex h-[var(--prot-bodysmall-lineheight)] items-center"><Skeleton className="h-[70%] w-[260px] rounded-[4px]"/></div>
                ) : (
                    <p className={`mt-[8px] truncate select-all ${bodySmallClassName} ${tertiaryTextClassName}`}>{qrImage.url}</p>
                )}
                <div className="mt-[12px] flex flex-wrap gap-[8px]">
                    <SettingsQrSaveButton qrImage={qrImage} fileName={`앱 설치 QR ${center.name}.png`}/>
                    {qrImage === null ? (
                        <span aria-disabled="true" className={`${settingsCardButtonClassName} cursor-default opacity-50`}>링크 복사</span>
                    ) : (
                        <button type="button" onClick={copyLink} className={settingsCardButtonClassName}>링크 복사</button>
                    )}
                </div>

                {!appStatsQuery.isError && (
                    <div className={`mt-[16px] border-t pt-[12px] ${borderColorClassName}`}>
                        <div className="flex items-center gap-[4px]">
                            <h3 className={`font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>이용 현황</h3>
                            <InfoTip label="이용 현황 설명" maxWidthClassName="max-w-[420px]">
                                앱 이용 회원은 기간 안에 회원앱으로 이 헬스장의 화면이나 기능을 이용한 회원 수예요. 여러 번 이용해도 한 명으로 집계되고, 1명에서 4명이면 회원을 알아볼 수 있어 숫자 대신 5명 미만으로 표시돼요.
                                설치 링크 클릭은 이 QR을 스캔하거나 이 링크, 연동 요청 문자의 앱 설치 링크를 클릭한 수예요.
                            </InfoTip>
                        </div>
                        <AppStatsTable appStatsQuery={appStatsQuery}/>
                    </div>
                )}
            </div>
        </section>
    );
}

function AppStatsTable({appStatsQuery}) {
    const periods = appStatsQuery.isSuccess ? appStatsQuery.data.periods : null;
    const rows = [
        {label: '앱 이용 회원', format: period => formatAppStatMemberCount(period.app_member_count)},
        {label: '설치 링크 클릭', format: period => `${formatNumber(period.install_click_count)}회`},
    ];

    return (
        <table className="mt-[6px]" aria-busy={periods === null}>
            <thead>
                <tr>
                    <th scope="col" className={statHeaderClassName}><span className="sr-only">항목</span></th>
                    {periods === null ? (
                        <>
                            <th scope="col" className={statHeaderClassName}>{periodSkeleton}</th>
                            <th scope="col" className={statHeaderClassName}>{periodSkeleton}</th>
                        </>
                    ) : periods.map(period => <th key={period.days} scope="col" className={statHeaderClassName}>최근 {period.days}일</th>)}
                </tr>
            </thead>
            <tbody>
                {rows.map(row => (
                    <tr key={row.label}>
                        <th scope="row" className={`${statCellClassName} text-left font-normal`}>{row.label}</th>
                        {periods === null ? (
                            <>
                                <td className={statCellClassName}>{countSkeleton}</td>
                                <td className={statCellClassName}>{countSkeleton}</td>
                            </>
                        ) : periods.map(period => <td key={period.days} className={`${statCellClassName} font-semibold`}>{row.format(period)}</td>)}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

function AppInstallCardSkeleton({className}) {
    return (
        <section aria-busy="true" className={`${settingsQrCardClassName} ${className}`}>
            <SettingsQrImageSkeleton/>
            <div className="flex min-w-0 flex-1 flex-col">
                <Skeleton className="my-[4px] h-[16px] w-[88px] rounded-[4px]"/>
                <Skeleton className="mt-[9px] mb-[3px] h-[14px] w-[80%] rounded-[4px]"/>
                <Skeleton className="mt-[11px] mb-[3px] h-[14px] w-[260px] rounded-[4px]"/>
                <div className="mt-[12px] flex gap-[8px]">
                    <Skeleton className="h-[40px] w-[94px] rounded-[10px]"/>
                    <Skeleton className="h-[40px] w-[82px] rounded-[10px]"/>
                </div>
                <div className={`mt-[16px] border-t pt-[12px] ${borderColorClassName}`}>
                    <Skeleton className="my-[3px] h-[14px] w-[64px] rounded-[4px]"/>
                    <Skeleton className="mt-[6px] h-[94px] w-[300px] rounded-[8px]"/>
                </div>
            </div>
        </section>
    );
}
