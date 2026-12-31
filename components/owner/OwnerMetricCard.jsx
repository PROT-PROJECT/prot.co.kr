import Skeleton from "@/components/app/Skeleton";
import {glassCardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 목록 화면 위쪽 숫자 카드. Figma PROT / Card (Kind=Metric) 인스턴스
// 회원 관리(1:2556, 다크 31:35232), 트레이너 관리(1:2972, 다크 31:35846), 공지·이벤트(1:13819, 다크 31:36597), 결제 내역(1:3427, 다크 31:37210)이 같이 쓴다
//   공지·이벤트 Figma 카드는 1.433배로 그려져 있어(모서리 25.794px, 테두리 1.433px, 높이 97.69px) 조금 다르지만 같은 부품이라 이 카드로 그린다
// 대시보드 KPI 카드(DashboardKpiCard, Kind=Content 113)와 아이콘, 도움말, 글자 크기가 달라 따로 그린다
// Figma 카드는 높이가 97.33px 로 고정이고 글자는 테두리 안쪽 16px, 위 12px 에서 시작한다
// 다크 시안은 그림자 대신 PROT/Dark/Glass/Surface (아래 그림자와 위쪽 안쪽 밝은 선)이다

const textClassName = `truncate font-bold ${primaryTextClassName}`;

// metric: {label, value, note}. note 는 글자다. 값을 받지 못했으면 value, note 가 빈 글자다 (줄 높이는 남는다)
// isLoading: 값을 받기 전. 이름은 그대로 두고 숫자 줄과 아래 줄 자리에 스켈레톤을 둔다
// isLarge: 목록에서 맨 위 한 줄을 다 쓰고 숫자를 크게 보인다 (결제 내역의 총결제액)
export default function OwnerMetricCard({metric, isLoading = false, isLarge = false}) {
    return (
        <li aria-busy={isLoading} className={`flex min-w-0 flex-col gap-[4px] px-[16px] pt-[12px] ${isLarge ? 'col-span-full h-[113.33px]' : 'h-[97.33px]'} ${glassCardClassName}`}>
            <p className={`text-[12px] leading-[18px] ${textClassName}`}>{metric.label}</p>
            {isLoading ? (
                <>
                    <div className={`flex items-center ${isLarge ? 'h-[44px]' : 'h-[28px]'}`}><Skeleton className="h-[20px] w-[64px] rounded-[6px]"/></div>
                    <div className="flex h-[18px] items-center justify-end"><Skeleton className="h-[12px] w-[72px] rounded-[4px]"/></div>
                </>
            ) : (
                <>
                    <p className={`${isLarge ? 'min-h-[44px] text-[36px] leading-[44px]' : 'min-h-[28px] text-[24px] leading-[28px]'} ${textClassName}`}>{metric.value}</p>
                    <p className={`min-h-[18px] truncate text-right text-[12px] leading-[18px] font-normal ${secondaryTextClassName}`}>{metric.note}</p>
                </>
            )}
        </li>
    );
}
