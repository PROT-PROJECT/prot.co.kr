import Img from "@/components/Img";
import {FormatMemberTitle, MemberTitle} from "@/enums/types";

const plateClassName = {
    // 홈 출석과 칭호 요약, 칭호 보관함, 마이 (132x38, 글자 Label SemiBold)
    medium: 'h-[38px] w-[132px]',
    // 나의 성장 대표 칭호 배너 (Figma 204.6x58.9, 글자 21.7px)
    large: 'h-[58.9px] w-[204.6px]',
};

const nameSizeClassName = {
    medium: 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]',
    large: 'text-[21.7px] leading-[31px]',
};

const plates = {
    [MemberTitle.STARTER]: {background: 'title_first_step_bg.svg', backgroundClassName: 'inset-[21.05%_0.76%_10.53%_14.39%]', illustration: 'title_first_step.png', illustrationClassName: 'inset-[0_71.97%_0_0]', nameClassName: 'top-[31.58%] bottom-[23.68%] left-[59.47%] text-[color:var(--prot-color-text-primary)]'},
    [MemberTitle.HELLINI]: {background: 'title_rhythm_maker_bg.svg', backgroundClassName: 'inset-[21.05%_0.76%_10.53%_14.39%]', illustration: 'title_rhythm_maker.png', illustrationClassName: 'inset-[0_71.97%_0_0]', nameClassName: 'top-[31.58%] bottom-[23.68%] left-[59.09%] text-[color:var(--prot-color-text-primary)]'},
    // 파일 이름은 칭호 순서와 다르다. 어느 칭호의 그림인지는 Figma 'PROT / 출석 칭호'(1005:7437)를 따른다
    [MemberTitle.NOVICE]: {background: 'title_regular_member_bg.svg', backgroundClassName: 'inset-[21.05%_0.76%_10.53%_14.39%]', illustration: 'title_regular_member.png', illustrationClassName: 'inset-[0_71.97%_0_0]', nameClassName: 'top-[31.58%] bottom-[23.68%] left-[59.47%] text-[color:var(--prot-color-text-primary)]'},
    [MemberTitle.INTERMEDIATE]: {background: 'title_steady_steps_bg.svg', backgroundClassName: 'inset-[21.05%_0.76%_10.53%_14.39%]', illustration: 'title_steady_steps.png', illustrationClassName: 'inset-[5.26%_65.15%_5.26%_0]', nameClassName: 'top-[31.58%] bottom-[23.68%] left-[64.02%] text-[color:var(--prot-color-text-primary)]'},
    [MemberTitle.ADVANCED]: {background: 'title_routine_keeper_bg.svg', backgroundClassName: 'inset-[21.05%_0.76%_10.53%_14.39%]', illustration: 'title_routine_keeper.png', illustrationClassName: 'inset-[0_71.97%_0_0]', nameClassName: 'top-[31.58%] bottom-[23.68%] left-[59.47%] text-[color:var(--prot-color-text-primary)]'},
    [MemberTitle.MASTER]: {background: 'title_hundred_days_bg.png', backgroundClassName: 'inset-[21.05%_0_7.89%_12.12%]', illustration: 'title_hundred_days.png', illustrationClassName: 'inset-[0_68.18%_0_0]', nameClassName: 'top-[34.21%] bottom-[21.05%] left-[56.44%] text-[color:var(--prot-color-text-primary)]'},
    [MemberTitle.HELLCHANG]: {background: 'title_routine_master_bg.png', backgroundClassName: 'inset-[7.89%_0_5.26%_12.12%]', illustration: 'title_routine_master.png', illustrationClassName: 'inset-[0_71.97%_0_0]', nameClassName: 'top-[39.47%] bottom-[15.79%] left-[56.06%] text-[color:var(--prot-color-text-inverse)]'},
};

// title: MemberTitle, size: medium(132x38) 또는 large(204.6x58.9), className: 놓는 자리
export default function TitleNameplate({title, size = 'medium', className = ''}) {
    const plate = plates[title];

    return (
        <span className={`relative block flex-none ${plateClassName[size]} ${className}`}>
            <span className={`absolute ${plate.backgroundClassName}`}>
                <Img className="object-contain" src={`/images/user-growth/${plate.background}`} fill sizes="220px" alt=""/>
            </span>
            <span className={`absolute ${plate.illustrationClassName}`}>
                <Img className="object-contain" src={`/images/user-growth/${plate.illustration}`} fill sizes="64px" alt=""/>
            </span>
            <span className={`absolute flex -translate-x-1/2 items-center font-semibold whitespace-nowrap ${plate.nameClassName} ${nameSizeClassName[size]}`}>{FormatMemberTitle[title]}</span>
        </span>
    );
}
