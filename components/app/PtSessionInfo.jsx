import ThemeImg from "@/components/ThemeImg";

// PT 수업 날짜 줄. Figma PROT / Card / Patterns (Exercise 12, Exercise 13, Schedule 62) 의 [달력 아이콘][날짜][장소 또는 시계 아이콘][글자]
// 마이피티(1:6119) 카드와 수업일지확인(1:6274) 트레이너 카드가 같이 쓴다
// 아이콘은 14px 상자 안에 Figma 가 나눠 그린 선(달력 몸통과 윗선, 시계 원과 바늘)을 출력의 비율 자리대로 겹쳐 둔다
// 아이콘은 글자 줄(20px)보다 3.43px 내려와 있다 (Figma 아이콘 가운데가 글자 가운데보다 0.43px 아래)
// 장소(location)를 주면 위치 아이콘, 없으면 시계 아이콘과 수업 시간(duration)을 그린다. 장소와 시간은 API 값이라 길면 말줄임한다
// 수업 시간은 실제 시작, 종료 시각이 없으면 null 이라(Lesson duration_minutes) 둘 다 없으면 날짜만 그린다

const iconBoxClassName = 'relative mt-[3.43px] size-[13.996px] flex-none';

// date: 날짜 문구, location: 장소 (없으면 duration 을 그린다), duration: 수업 시간 문구 (없으면 시계 아이콘도 그리지 않는다)
export default function PtSessionInfo({date, location, duration, className = ''}) {
    return (
        <div className={`flex min-w-0 items-start font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${className}`}>
            <span className={iconBoxClassName}>
                <ThemeImg className="absolute top-[2.332px] left-[1.457px]" src="/images/user-pt/icon_calendar_body.svg" darkSrc="/images/user-pt/icon_calendar_body_dark.svg" width={11.0804} height={10.2057} alt=""/>
                <ThemeImg className="absolute top-[1.166px] left-[1.457px]" src="/images/user-pt/icon_calendar_top.svg" darkSrc="/images/user-pt/icon_calendar_top_dark.svg" width={11.0804} height={4.95704} alt=""/>
            </span>
            <span className="ml-[4.01px] flex-none whitespace-nowrap">{date}</span>
            {location ? (
                <>
                    <span className={`ml-[1.47px] ${iconBoxClassName}`}>
                        <ThemeImg className="absolute top-[0.979px] left-[0.383px]" src="/images/user-pt/icon_pin.svg" darkSrc="/images/user-pt/icon_pin_dark.svg" width={13} height={13} alt=""/>
                    </span>
                    <span className="ml-[2.01px] min-w-0 truncate">{location}</span>
                </>
            ) : duration && (
                <>
                    <span className={`ml-[1.47px] ${iconBoxClassName}`}>
                        <ThemeImg className="absolute top-[1.459px] left-[1.457px]" src="/images/user-pt/icon_clock_circle.svg" darkSrc="/images/user-pt/icon_clock_circle_dark.svg" width={11.0804} height={11.0804} alt=""/>
                        <ThemeImg className="absolute top-[3.499px] left-[6.415px]" src="/images/user-pt/icon_clock_hand.svg" darkSrc="/images/user-pt/icon_clock_hand_dark.svg" width={3.09095} height={5.36535} alt=""/>
                    </span>
                    <span className="ml-[4px] min-w-0 truncate">{duration}</span>
                </>
            )}
        </div>
    );
}
