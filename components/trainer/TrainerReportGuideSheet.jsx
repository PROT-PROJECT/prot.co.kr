import TitledBottomSheet from "@/components/trainer/TitledBottomSheet";
import {FlowRow, FlowSection, flowSubClassName} from "@/components/app/FlowScreen";
import {labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";

const guides = [
    {label: '일반 신고', value: '영업일 기준', text: '영업일 기준 24시간 이내에 먼저 확인해요. 처리가 완료되면 결과를 따로 알려 드려요.'},
    {label: '긴급 신고', value: '우선 확인', text: '긴급한 신고는 일반 신고보다 먼저 확인해요.'},
];

// '메시지 / 콘텐츠 운영정책' 시트 (트레이너 Figma 25 / 거래 상세와 차단·신고)
export default function TrainerReportGuideSheet({isOpen, onClose}) {
    return (
        <TitledBottomSheet isOpen={isOpen} onClose={onClose} title="콘텐츠 운영정책" description="신고 접수와 처리 기준">
            <div className="mt-[16px] flex flex-col gap-[8px] px-[22px] pb-[24px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                {guides.map(({label, value, text}) => (
                    <FlowSection key={label}>
                        <FlowRow label={label} value={value}/>
                        <p className={flowSubClassName}>{text}</p>
                    </FlowSection>
                ))}
                <p className={flowSubClassName}>처리 결과에 의견이 있다면 계정 관리의 신고 처리 내역에서 이의제기를 남겨 주세요.</p>
                <button type="button" onClick={onClose} className={`mt-[8px] h-[52px] w-full ${labelClassName} ${primaryButtonClassName}`}>확인</button>
            </div>
        </TitledBottomSheet>
    );
}
