import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {tooltipClassName} from "@/components/app/commonClassNames";
import {glassCardClassName} from "@/components/owner/ownerClassNames";

// 대시보드(1:88) 위쪽 KPI 카드. Figma PROT / Card (Kind=Content 113) 인스턴스
// 다크 시안은 그림자 대신 PROT/Dark/Glass/Surface (아래 그림자와 위쪽 안쪽 밝은 선)이다
// (?) 도움말은 10 · 보조 상태·툴팁 섹션의 _info 프레임(1:391 ~ 1:400, 다크 31:38040 ~ 31:38049, PROT / Tooltip Kind=Tooltip 1)이다
// Figma 에 (?) 와 말풍선을 잇는 프로토타입 연결이 없다. 말풍선에 닫기 버튼이 없어서, 누르면 열리는 방식이면 Figma 에 없는 닫는 방법을 따로 정해야 한다
// 그래서 PC 관리자 웹에서 흔한 방식대로 (?) 에 마우스를 올리거나 초점이 가면 보이고, 벗어나면 숨긴다
// Tailwind hover 는 마우스가 있는 기기에서만 걸려서, 태블릿은 (?) 를 눌러 초점이 가면 보이고 다른 곳을 누르면 숨는다
// 말풍선 자리도 Figma 에 없어서 (?) 아래 8px 에 (?) 오른쪽 끝을 맞춰 둔다 (오른쪽 카드에서도 화면 밖으로 나가지 않게 왼쪽으로 펼친다)

const iconPath = '/images/owner-dashboard';

// (?) 아이콘. Figma 는 원, 물음표, 점 세 벡터로 그렸다 (14px 상자 안의 자리는 출력의 퍼센트 inset 을 px 로 바꾼 값)
const helpIconParts = [
    {name: 'help_circle', className: 'top-[1.283px] left-[1.283px] size-[11.433px]', width: 11, height: 11},
    {name: 'help_mark', className: 'top-[3.617px] left-[5.074px] h-[4.433px] w-[3.85px]', width: 4, height: 4},
    {name: 'help_dot', className: 'top-[9.333px] left-[6.416px] size-[1.167px]', width: 1, height: 1},
];

// kpi: {key, icon, label, value, delta, isDecrease, help}
// value: 큰 숫자 줄 ('313 명'), delta: 지난달 대비 줄의 앞 글자 ('+9 명', '+12.4%'). 지난달 값이 없어 비교할 수 없으면 delta 는 null 이고 줄을 '지난달 기록 없음' 으로 쓴다
//   KPI 를 받지 못했으면 value 가 null 이고 두 줄 자리를 비운다 (안내는 axiosInstance 가 띄운다)
// isDecrease: 지난달보다 줄어든 값. Figma 응답 대기 요청 카드만 밝은 시안에서 빨간 글자(PROT/Light/brand/ctaAccessible), 다크 시안은 흰 글자다
// isLoading: KPI 를 받기 전. 아이콘, 이름, 도움말은 그대로 두고 숫자 줄과 지난달 대비 줄 자리에 스켈레톤을 둔다
export default function DashboardKpiCard({kpi, isLoading = false}) {
    const tooltipId = `kpi-help-${kpi.key}`;

    return (
        <div className={`relative flex h-[132px] min-w-0 flex-col px-[17.67px] pt-[17.66px] ${glassCardClassName}`}>
            <div className="flex items-start">
                <span className="flex size-[32px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-9,9px)] bg-[var(--prot-color-brand-primary-alpha-4)] dark:bg-[var(--prot-dark-brand-tint)]">
                    {/* 다크 시안 아이콘도 같은 빨간 선이라 같은 파일을 쓴다 */}
                    <Img className="size-[20px]" src={`${iconPath}/${kpi.icon}.svg`} width={20} height={20} alt=""/>
                </span>
                <p className="mt-[6px] ml-[10px] min-w-0 flex-1 truncate pr-[8px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-semibold text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                    {kpi.label}
                </p>
                <span className="relative mt-[9px] flex-none">
                    <button type="button" aria-label={`${kpi.label} 도움말`} aria-describedby={tooltipId} className="peer relative block size-[14px] cursor-pointer">
                        {helpIconParts.map(part => (
                            <ThemeImg
                                key={part.name}
                                className={`absolute max-w-none ${part.className}`}
                                src={`${iconPath}/${part.name}.svg`}
                                darkSrc={`${iconPath}/${part.name}_dark.svg`}
                                width={part.width}
                                height={part.height}
                                alt=""
                            />
                        ))}
                    </button>
                    {/* PROT / Tooltip (Kind=Tooltip 1) */}
                    <span
                        id={tooltipId}
                        role="tooltip"
                        className={`invisible absolute top-[calc(100%+8px)] right-0 z-20 flex flex-col gap-[var(--prot-shared-itemspacing-4,4px)] whitespace-nowrap peer-hover:visible peer-focus:visible ${tooltipClassName}`}
                    >
                        <span className="font-bold">도움말</span>
                        <span className="font-medium">{kpi.help}</span>
                    </span>
                </span>
            </div>
            {!isLoading && kpi.value === null && (
                <>
                    <div className="mt-[11px] h-[var(--prot-metric-lineheight)]"/>
                    <div className="mt-[-1.33px] h-[var(--prot-bodysmall-lineheight)]"/>
                </>
            )}
            {isLoading && (
                <div aria-busy="true">
                    {/* 숫자 줄 (Metric) 과 지난달 대비 줄 (BodySmall) 자리 */}
                    <div className="mt-[11px] flex h-[var(--prot-metric-lineheight)] items-center">
                        <Skeleton className="h-[60%] w-[96px] rounded-[6px]"/>
                    </div>
                    <div className="mt-[-1.33px] flex h-[var(--prot-bodysmall-lineheight)] items-center">
                        <Skeleton className="h-[70%] w-[110px] rounded-[4px]"/>
                    </div>
                </div>
            )}
            {!isLoading && kpi.value !== null && (
                <>
                    <p className="mt-[11px] truncate text-[length:var(--prot-metric-fontsize)] leading-[var(--prot-metric-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                        {kpi.value}
                    </p>
                    {/* Figma 는 이 줄을 금액 줄 아래에 1.33px 겹쳐 그렸다 */}
                    <p className="mt-[-1.33px] flex min-w-0 gap-[4px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] whitespace-nowrap">
                        {kpi.delta !== null && (
                            <span className={`flex-none font-bold ${kpi.isDecrease
                                ? 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]'
                                : 'text-[color:var(--prot-color-status-success)] dark:text-[color:var(--prot-dark-feedback-success)]'}`}>
                                {kpi.delta}
                            </span>
                        )}
                        {kpi.delta === null ? (
                            // 지난달 값이 없어 비율을 낼 수 없을 때의 문구는 Figma 에 없다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 대표연동-5 일부)
                            <span className="min-w-0 truncate font-medium text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">지난달 기록 없음</span>
                        ) : (
                            <span className="min-w-0 truncate font-medium text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">지난달 대비</span>
                        )}
                    </p>
                </>
            )}
        </div>
    );
}
