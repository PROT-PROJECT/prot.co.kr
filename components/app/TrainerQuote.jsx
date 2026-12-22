import {Gaegu} from "next/font/google";
import Skeleton from "@/components/app/Skeleton";

// 트레이너 한마디 (PROT / Trainer Quote, Figma 914:20434, 다크 914:20436). 트레이너가 프로필 편집에서 쓴 한 줄 소개(one_line_introduction)를 손글씨 글꼴로 그린다
// 회원앱 트레이너 프로필(1:7709)과 트레이너앱 내 프로필(1:8497)의 소개 아래에 둔다 (Figma 설명: 화면 소개 본문 아래에 배치합니다)
// 글꼴은 Figma 스타일 Trainer Quote/Gaegu Bold (24/30). Google Fonts 에서 받아 이 글자에만 쓰고, 첫 화면에 미리 받지 않는다 (preload false)
// 트레이너가 쓴 글이라 길면 줄을 바꾸고, 길게 눌러 선택할 수 있다 (AppFrame 은 글자 선택을 막는다)

const gaeguFont = Gaegu({weight: '700', preload: false, display: 'swap'});

const quoteBoxClassName = 'px-[4px] py-[3px]';

// text: 한 줄 소개, className: 위 간격
export default function TrainerQuote({text, className}) {
    return (
        <p className={`${gaeguFont.className} ${quoteBoxClassName} font-bold wrap-anywhere select-text text-[24px] leading-[30px] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${className}`}>{`“${text}”`}</p>
    );
}

// 받기 전 자리. 한 줄(30px) 크기의 상자다
export function TrainerQuoteSkeleton({className}) {
    return (
        <div className={`${quoteBoxClassName} ${className}`}>
            <div className="py-[3px]">
                <Skeleton className="h-[24px] w-[240px] max-w-full rounded-[4px]"/>
            </div>
        </div>
    );
}
