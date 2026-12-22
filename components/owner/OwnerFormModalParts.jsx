import {borderColorClassName, captionClassName, dialogTitleClassName, labelClassName, labelSmallClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";

// 회원 추가, 수정 모달(UserFormModal, 1:13673, 1:13746)과 트레이너 정보 수정 모달(TrainerFormModal, 1:13629)이 같이 쓰는 조각
// 두 모달은 같은 Figma 틀(451.05px 카드, 제목 줄 68.97px, 아래 버튼 띠 60.62px)이다
// 입력칸, 고르는 칸(회원 모달 PROT / Badge, 트레이너 모달 PROT / Controls Select product), 아래 버튼 띠 여백은 Figma 값이 달라 각 모달에 둔다

// 입력칸 이름 (이름, 연락처, 회원권 종류 등)
export const formFieldLabelClassName = `block font-bold ${captionClassName} ${secondaryTextClassName}`;

// 제목 줄과 ✕ 닫기. 제목은 줄 가운데보다 2.87px 위에 있다
// 닫는 연결이 Figma 에 없지만 X 는 문구대로 모달을 닫는다
// titleId: 모달 제목 요소 id (CenterModal labelledBy), title: 제목, onClose: 닫기
export function OwnerFormModalHeader({titleId, title, onClose}) {
    return (
        <div className={`flex h-[68.97px] items-start gap-[12px] border-b-[0.571px] pr-[20.04px] pl-[20.81px] ${borderColorClassName}`}>
            <h2 id={titleId} className={`mt-[19.33px] min-w-0 flex-1 truncate ${dialogTitleClassName}`}>{title}</h2>
            <button
                type="button"
                aria-label="닫기"
                onClick={onClose}
                className={`mt-[20.88px] flex size-[26.73px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-9,9px)] border font-['Segoe_UI_Symbol',sans-serif] font-normal ${labelClassName} ${secondaryTextClassName} ${borderColorClassName} ${surfaceClassName}`}
            >
                ✕
            </button>
        </div>
    );
}

// 입력 묶음 제목 (빨간 막대와 글자). 막대와 글자 사이는 Figma 값이 모달마다 달라(회원 6px, 트레이너 5.85px) 쓰는 쪽이 gap 으로 준다
// 막대 모서리는 두 모달 코드에 2px 값과 Figma 변수(var(--prot-shared-cornerradius-2, 2px))로 따로 적혀 있었다. 그 변수는 정의된 곳이 없어 둘 다 2px 로 그려지므로 변수 쪽으로 쓴다
// className: 막대와 글자 사이 간격
export function OwnerFormSectionTitle({className, children}) {
    return (
        <h3 className={`flex items-center font-extrabold ${captionClassName} ${primaryTextClassName} ${className}`}>
            <span className="h-[10.86px] w-[3.34px] flex-none rounded-[var(--prot-shared-cornerradius-2,2px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
            {children}
        </h3>
    );
}

// 아래 버튼 띠의 취소. 모달을 닫는다
// onClick: 누를 때 (모달 닫기)
export function OwnerFormCancelButton({onClick}) {
    return (
        <button type="button" onClick={onClick} className={`flex h-[33.41px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] border px-[10.055px] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`}>
            취소
        </button>
    );
}
