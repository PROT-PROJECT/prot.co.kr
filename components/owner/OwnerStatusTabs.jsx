import {labelSmallClassName, secondaryTextClassName, selectedTabClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 목록 카드 도구 줄의 상태 탭. 회원 관리(1:2556), 트레이너 관리(1:2972), 상담 신청(1:730) 분류 탭과 관리자 웹 목록(AdminIndex)이 같이 쓴다. 고른 탭만 흰 칸으로 감싼다
// 관리자 웹은 Figma 가 없는 화면이라 대표 웹 모양을 그대로 따른다 (사용자 지시 12-10)
// Figma 탭은 글자마다 양옆 간격이 달라 화면마다 첫 탭 값으로 맞췄고, 그 값(탭 묶음 자리와 여백, 탭 사이, 탭 안쪽 여백)이 화면마다 달라 쓰는 쪽이 정한다
// 글자는 Figma 수정본 대로 Label small SemiBold(12px) 다 (12-10 대조). 고른 탭 안쪽 여백은 세 화면 모두 8px 이다
// 공지/이벤트(NoticeBoard)는 1.433배 크기라 따로 그린다

// label: 탭 묶음 이름, tabs: [{key, label}], selectedKey: 고른 탭, onSelect: 탭을 누를 때 (key 를 넘긴다)
// className: 탭 묶음 자리, 여백, 탭 사이, tabClassName: 탭 안쪽 여백
export default function OwnerStatusTabs({label, tabs, selectedKey, onSelect, className, tabClassName}) {
    return (
        <div role="tablist" aria-label={label} className={`flex flex-none rounded-[var(--prot-shared-cornerradius-10,10px)] bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
            {tabs.map(tab => {
                const isSelected = tab.key === selectedKey;
                return (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => onSelect(tab.key)}
                        className={`flex h-[27.33px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-7,7px)] whitespace-nowrap font-semibold ${labelSmallClassName} ${tabClassName} ${isSelected ? selectedTabClassName : secondaryTextClassName}`}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
}
