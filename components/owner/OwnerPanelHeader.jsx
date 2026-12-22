import {borderColorClassName, labelClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 오른쪽 패널(SidePanel)의 머리줄과 ✕ 닫기
// 머리줄: 회원 관리03_메시지(1:15136), 공지 이벤트03_미리보기(1:15118) 패널. 높이 78.562px, 아래 선 0.684px, 닫기는 줄 가운데에 있다
//   제목 쪽 왼쪽 여백과 배치는 패널마다 Figma 값이 달라 쓰는 쪽이 정한다
// ✕ 닫기: 위 두 패널과 설정01.1_센터 미리보기(1:15198) 패널. Figma 31.997px, 테두리 1.197px, 모서리 10.773px
//   공지 미리보기 닫기는 모서리가 Figma 변수(var(--prot-shared-cornerradius-10-77337646484375, 10.773px))로 적혀 있었는데, 그 변수는 정의된 곳이 없어 같은 10.773px 로 그려진다
//   닫는 연결이 Figma 에 없는 패널도 X 는 문구대로 패널을 닫는다 (여는 전환을 거꾸로, SidePanel 이 맡는다)

// onClick: 누를 때 (패널 닫기), className: 자리(여백)
export function OwnerPanelCloseButton({onClick, className = ''}) {
    return (
        <button
            type="button"
            aria-label="닫기"
            onClick={onClick}
            className={`flex size-[31.997px] flex-none cursor-pointer items-center justify-center rounded-[10.773px] border-[1.197px] font-['Segoe_UI_Symbol',sans-serif] font-normal ${labelClassName} ${secondaryTextClassName} ${borderColorClassName} ${surfaceClassName} ${className}`}
        >
            ✕
        </button>
    );
}

// onClose: 닫기, className: 제목 쪽 왼쪽 여백과 배치, children: 제목 쪽 내용
export default function OwnerPanelHeader({onClose, className = '', children}) {
    return (
        <div className={`flex h-[78.562px] flex-none items-start gap-[12px] border-b-[0.684px] pr-[21.99px] ${borderColorClassName} ${surfaceClassName} ${className}`}>
            {children}
            <OwnerPanelCloseButton onClick={onClose} className="mt-[22.995px]"/>
        </div>
    );
}
