// 바텀시트 위쪽 가운데 손잡이. Figma 는 손잡이(38x4)와 그 둘레 누르는 영역(64x24)이 모두 닫기(CLOSE)다
// onClose: 닫기, className: 손잡이 줄 위치를 시트마다 맞출 때 (위 간격, 폭)
export default function SheetHandle({onClose, className = 'top-0'}) {
    return (
        <div className={`pointer-events-none absolute inset-x-0 flex justify-center ${className}`}>
            {/* button 은 안의 내용을 세로 가운데에 두므로 flex 로 위에 붙인다 */}
            <button type="button" onClick={onClose} aria-label="닫기" className="pointer-events-auto flex h-[24px] w-[64px] cursor-pointer items-start justify-center pt-[10px]">
                <span className="h-[4px] w-[38px] rounded-[var(--prot-shared-cornerradius-4,4px)] bg-[var(--prot-color-supporting-0f172a-alpha-13)] dark:bg-[var(--prot-dark-text-primary)]"/>
            </button>
        </div>
    );
}
