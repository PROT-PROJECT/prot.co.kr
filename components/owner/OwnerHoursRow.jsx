import SwitchTrack from "@/components/app/SwitchTrack";
import Skeleton from "@/components/app/Skeleton";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 요일별 시간 설정의 요일 줄 (요일, 시작 시간 칸 – 끝 시간 칸, 휴무 스위치)
// 헬스장 정보 운영 시간 카드(SettingsGymInfoForm, 1:14584)와 상담 시간 설정 모달(ConsultationTimeModal, 1:15402)이 같이 쓴다
// 두 시안은 줄 짜임이 같고, 요일 글자 폭, 시간 칸(운영 시간 PROT / Controls Input description 92px, 상담 시간 PROT / Input 5 늘어나는 폭), 칸 사이, 여백 값이 달라 그 값은 쓰는 쪽이 정한다
// 휴무가 켜진 요일은 시간 칸을 막는다 (Figma 공휴일 줄). 값과 바꾸는 함수는 useOwnerHours 가 맡는다
// Figma 는 '휴무' 글자와 스위치 사이를 2.76px 로 그려 붙어보여서 8px 띄운다 (사용자 지시 12-01)
// 요일 글자 칸은 줄 폭이 모자라면(좁은 창의 운영 시간 카드) 줄어든다. 줄지 않으면 휴무 스위치가 카드 밖으로 나간다. 얼마까지 줄지는 쓰는 쪽이 정하고, 정하지 않으면 글자 폭까지 준다

// day: {key, label, start, end, isClosed}, onChangeTime(dayKey, field, value): 시간 칸 입력, onToggleClosed(dayKey): 휴무 스위치
// className: 줄 높이, 구분선, 여백, labelClassName: 요일 글자 폭
// timesClassName: 시간 칸 묶음 자리, 폭, 칸 사이, timeInputClassName: 시간 칸 모양
// dashClassName: 시간 칸 사이 – 자리, closedClassName: 휴무 묶음 여백
export default function OwnerHoursRow({day, onChangeTime, onToggleClosed, className, labelClassName, timesClassName, timeInputClassName, dashClassName = '', closedClassName = ''}) {
    return (
        <div className={`flex items-center ${className}`}>
            <span className={`font-bold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName} ${labelClassName}`}>{day.label}</span>
            <div className={`flex items-center ${timesClassName}`}>
                <input
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    name={`${day.key}-start`}
                    aria-label={`${day.label} 시작 시간`}
                    value={day.start}
                    disabled={day.isClosed}
                    onChange={event => onChangeTime(day.key, 'start', event.target.value)}
                    className={timeInputClassName}
                />
                <span className={`font-normal text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${tertiaryTextClassName} ${dashClassName}`}>–</span>
                <input
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    name={`${day.key}-end`}
                    aria-label={`${day.label} 끝 시간`}
                    value={day.end}
                    disabled={day.isClosed}
                    onChange={event => onChangeTime(day.key, 'end', event.target.value)}
                    className={timeInputClassName}
                />
            </div>
            <div className={`ml-auto flex items-center gap-[var(--prot-shared-itemspacing-8,8px)] ${closedClassName}`}>
                <span className={`font-semibold whitespace-nowrap ${secondaryTextClassName} ${bodySmallClassName}`}>휴무</span>
                <button type="button" role="switch" aria-checked={day.isClosed} aria-label={`${day.label} 휴무`} onClick={() => onToggleClosed(day.key)} className="cursor-pointer rounded-full">
                    <SwitchTrack isOn={day.isClosed} size="small"/>
                </button>
            </div>
        </div>
    );
}

// 저장된 시간을 받기 전 요일 줄 자리. 요일 이름과 '휴무' 글자는 그대로 두고 시간 칸 두 개와 휴무 스위치(42x24) 자리에 스켈레톤을 둔다 (위 요일 줄과 같은 짜임)
// label: 요일 이름, timeSkeletonClassName: 시간 칸 자리 크기. 나머지는 요일 줄과 같은 값을 받는다
export function OwnerHoursRowSkeleton({label, className, labelClassName, timesClassName, timeSkeletonClassName, dashClassName = '', closedClassName = ''}) {
    return (
        <div className={`flex items-center ${className}`}>
            <span className={`font-bold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName} ${labelClassName}`}>{label}</span>
            <div className={`flex items-center ${timesClassName}`}>
                <Skeleton className={timeSkeletonClassName}/>
                <span className={`font-normal text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${tertiaryTextClassName} ${dashClassName}`}>–</span>
                <Skeleton className={timeSkeletonClassName}/>
            </div>
            <div className={`ml-auto flex items-center gap-[var(--prot-shared-itemspacing-8,8px)] ${closedClassName}`}>
                <span className={`font-semibold whitespace-nowrap ${secondaryTextClassName} ${bodySmallClassName}`}>휴무</span>
                <Skeleton className="h-[24px] w-[42px] rounded-full"/>
            </div>
        </div>
    );
}
