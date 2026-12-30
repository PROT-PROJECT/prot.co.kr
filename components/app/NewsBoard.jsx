'use client';

import useQueryForm from "@/hooks/useQueryForm";
import {FormatNoticeType, NoticeType} from "@/enums/types";

// 소식 화면의 안쪽 탭(전체, 공지사항, 이벤트)과 탭별 내용. 회원앱 소식과 트레이너앱 헬스장 소식이 같이 쓴다
// Figma 소식 전체(1:4875), 소식 공지사항(1:4984), 소식 이벤트(1:5090) 는 같은 화면에서 탭만 다르게 고른 모습이다
// 시안의 FAQ 탭은 서버에 FAQ 가 없어 트레이너앱만 눌리지 않는 자리로 그리고, 회원앱은 그리지 않는다
// Figma 프로토타입에 탭끼리의 연결은 없다. 시안에 선택, 비선택 모습이 모두 있어서 눌러 고를 수 있게 한다
// 고른 탭은 주소(?type=NOTICE, ?type=EVENT, 전체는 없음)에 둬서 뒤로가기, 새로고침에도 유지한다. 탭 값이 공지 종류(NoticeType)라 form 을 그대로 소식 목록 API 에 넘긴다 (13 프론트 연동 7)
// 탭 내용은 두 앱의 소식(components/app/NewsNoticeBoard)이 탭 줄(NewsTabList)과 탭 내용 자리(newsLayouts)를 같이 쓰고 공지 API 로 그린다
const tabs = [
    {key: '', label: '전체'},
    {key: NoticeType.NOTICE, label: FormatNoticeType[NoticeType.NOTICE]},
    {key: NoticeType.EVENT, label: FormatNoticeType[NoticeType.EVENT]},
];

// 앱마다 Figma 가 다르게 그린 탭 줄과 탭 내용 자리
// 회원앱(user): 탭 줄 테두리가 화면 폭 전체, 높이 37px. 탭 글자 가운데는 소식 전체, 공지사항 시안 자리(49.5px, 126.5px, 199.69px)다. 이벤트 시안만 탭을 74px 칸으로 나눠 그려서 글자가 5~7.5px 오른쪽에 있다
//   밑줄은 고른 탭 글자 가운데 아래에 Figma 가 그린 폭(전체 34px, 공지사항, 이벤트 66px)으로 둔다. 탭 상자 폭을 밑줄 폭으로 잡는다
//   탭 내용 사이 간격은 탭마다 Figma 시안 값 그대로다 (탭 줄 아래 전체 17px, 공지사항 23px, 이벤트 24px)
// 트레이너앱(trainer): 탭 줄 테두리가 양옆 20px 안쪽, 높이 37.33px. 탭 글자 가운데는 50.5px, 127.39px, 200.69px, 전체 밑줄 폭 37px
//   공지사항, 이벤트 탭은 시안이 없어 밑줄 폭(66px)과 내용 자리(탭 줄 아래 130px, 131px)를 회원앱 시안과 같게 둔다
// 배너 아래 넘김 막대는 회원앱 시안에만 있다
// typeTabBannerClassName: 공지사항, 이벤트 탭의 배너 위 간격. 이벤트 시안 값이고, 공지사항 탭 배너는 Figma 에 없어 같은 값을 쓴다 (사용자 지시 11-26)
//   공지사항 탭은 배너 아래 목록 간격을 탭 줄 아래 간격(noticeListClassName) 그대로 둬서, 공지 배너가 없으면 Figma 자리 그대로다
export const newsLayouts = {
    user: {
        listClassName: 'h-[37px] pl-[32.5px]',
        tabClassNames: {'': 'flex-none w-[34px]', [NoticeType.NOTICE]: 'flex-none ml-[27px] w-[66px]', [NoticeType.EVENT]: 'flex-none ml-[7.19px] w-[66px]'},
        // 밑줄은 탭 줄 아래 테두리(0.667px)를 덮는다
        underlineClassName: '-bottom-[0.667px]',
        allBannerClassName: 'mt-[17px]',
        noticeListClassName: 'mt-[23px]',
        typeTabBannerClassName: 'mt-[24px]',
        showBannerIndicators: true,
        // 시안의 FAQ 탭. 서버에 FAQ 가 없어 누를 수 없는 자리만 둔다
        disabledTabLabel: 'FAQ',
    },
    trainer: {
        listClassName: 'mx-[20px] h-[37.33px]',
        tabClassNames: {'': 'flex-1', [NoticeType.NOTICE]: 'flex-1', [NoticeType.EVENT]: 'flex-1'},
        disabledTabLabel: 'FAQ',
        // 밑줄은 탭 줄 아래 테두리(0.667px)보다 0.34px 아래까지 그린다
        underlineClassName: '-bottom-[1.01px]',
        allBannerClassName: 'mt-[16.67px]',
        noticeListClassName: 'mt-[22.67px]',
        typeTabBannerClassName: 'mt-[23.67px]',
        showBannerIndicators: false,
    },
};

const tabClassName = 'relative flex cursor-pointer justify-center pt-[10px] whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
const selectedTabClassName = 'font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const otherTabClassName = 'font-medium text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 주소의 탭(type). 주소에 없는 탭 값이 들어오면 전체를 고른다
// form 은 주소 값 그대로({word, type})라 공지사항, 이벤트 탭에서는 소식 목록 API 의 조건으로 그대로 넘긴다
export function useNewsTab() {
    const {form, setForm} = useQueryForm({type: ''});
    const selectedType = tabs.some(tab => tab.key === form.type) ? form.type : '';
    const selectTab = (type) => setForm({type});

    return {form, selectedType, selectTab};
}

// 안쪽 탭 줄. variant: user, trainer (newsLayouts), selectedType: 고른 탭 값, onSelectTab: 탭을 눌렀을 때 그 탭 값으로 부른다
export function NewsTabList({variant, selectedType, onSelectTab}) {
    const layout = newsLayouts[variant];

    return (
        <div role="tablist" className={`flex border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)] ${layout.listClassName}`}>
            {tabs.map(tab => {
                const isSelected = tab.key === selectedType;
                return (
                    <button key={tab.key} type="button" role="tab" aria-selected={isSelected} onClick={() => onSelectTab(tab.key)} className={`${tabClassName} ${layout.tabClassNames[tab.key]} ${isSelected ? selectedTabClassName : otherTabClassName}`}>
                        {tab.label}
                        {isSelected && <span className={`absolute inset-x-0 h-[2px] rounded-[2px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] ${layout.underlineClassName}`}/>}
                    </button>
                );
            })}
            {layout.disabledTabLabel && (
                <button type="button" role="tab" aria-selected={false} disabled className={`${tabClassName} flex-1 !cursor-default opacity-40 ${otherTabClassName}`}>{layout.disabledTabLabel}</button>
            )}
        </div>
    );
}
