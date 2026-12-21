import {Gaegu} from "next/font/google";
import Skeleton from "@/components/app/Skeleton";

const gaeguFont = Gaegu({weight: '700', preload: false, display: 'swap'});

const quoteBoxClassName = 'px-[4px] py-[3px]';

export default function TrainerQuote({text, className}) {
    return (
        <p className={`${gaeguFont.className} ${quoteBoxClassName} font-bold wrap-anywhere select-text text-[24px] leading-[30px] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${className}`}>{`“${text}”`}</p>
    );
}

export function TrainerQuoteSkeleton({className}) {
    return (
        <div className={`${quoteBoxClassName} ${className}`}>
            <div className="py-[3px]">
                <Skeleton className="h-[24px] w-[240px] max-w-full rounded-[4px]"/>
            </div>
        </div>
    );
}
