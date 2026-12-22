'use client';

// 트레이너 목록의 분야 칩 줄. Figma 수정본 트레이너 전체 탐색(1:7887) 의 트레이너 유형 필터 칩(860 묶음) 기준. 선택, 비선택 칩이 있어서 눌러 고를 수 있게 한다
// 수정본은 칩 줄이 가로 스크롤 대신 다음 줄로 넘어가고(가로 7px, 세로 8px 간격) 칩 글자가 SemiBold 12px 다
// 수정본 칩은 고른 칩(높이 38px, 글자가 바깥 테두리에서 14px 안)과 고르지 않은 칩(높이 40px, 8px 안)이 달라, 고를 때 크기가 바뀌지 않게 높이는 많은 쪽인 고르지 않은 칩(40px)에 맞춘다
// 글자 양옆 여백은 버튼 크기와 글자 양옆 여백을 맞춰달라는 고객 요청(12-11)으로 고른 칩의 14px(테두리 1px + 13px)를 모든 칩에 쓴다
//   8px 일 때는 두 글자 칩(전체, 재활)이 40px 원이 되어 다른 칩과 모양이 달랐다
// 분야 이름은 API 에서 받을 값이라 칩 폭을 고정하지 않는다
const chipClassName = 'flex h-[40px] flex-none cursor-pointer items-center justify-center rounded-[100px] border px-[13px] font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const selectedChipClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// categories: [{key, label}] (key 는 TrainerSpecialty 값, 전체는 빈 글자)
// selectedCategoryKeys: 채워 그릴 칩의 key 목록 (분야는 여러 개 고를 수 있다), onSelect: 칩을 누르면 그 key 로 부른다
export default function TrainerCategoryChips({categories, selectedCategoryKeys, onSelect}) {
    return (
        <div className="mt-[14px] flex flex-wrap items-center gap-x-[7px] gap-y-[8px] px-[20px]">
            {categories.map(category => {
                const isSelected = selectedCategoryKeys.includes(category.key);

                return (
                    <button key={category.key} type="button" aria-pressed={isSelected} onClick={() => onSelect(category.key)} className={`${chipClassName} ${isSelected ? selectedChipClassName : otherChipClassName}`}>
                        {category.label}
                    </button>
                );
            })}
        </div>
    );
}
