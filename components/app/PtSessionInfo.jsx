import ThemeImg from "@/components/ThemeImg";

const iconBoxClassName = 'relative mt-[3.43px] size-[13.996px] flex-none';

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
