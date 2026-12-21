import ConfirmModal from "@/components/app/ConfirmModal";
import {PolicyStackedList} from "@/components/app/PolicyDocument";
import {policyBoxClassName} from "@/components/app/commonClassNames";
import {CENTER_SHARING_DETAILS, PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";
import {addHyphen} from "@/lib/util/utils";

const captionClassName = 'font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function CenterAgreementModal({isOpen, onClose, centerName, centerContact, onAgree, isAgreePending}) {
    const contactText = centerContact === null ? '등록된 연락처가 없습니다. 프로티 고객센터로 문의해주세요.' : addHyphen(centerContact);

    return (
        <ConfirmModal
            isOpen={isOpen}
            onClose={onClose}
            title={<><span className="wrap-anywhere">{centerName}</span> 개인정보 제3자 제공 동의</>}
            description={<>프로티 회원 계정을 <span className="wrap-anywhere">{centerName}</span>의 회원명부에 연결합니다. 이 센터의 회원권, PT 예약, 출석을 앱에서 이용하시려면 아래 내용을 확인해주세요.</>}
            confirmLabel={(
                <span className="flex min-w-0 max-w-full gap-[0.25em]">
                    <span className="flex-none">동의하고</span>
                    <span className="min-w-0 truncate">{centerName}</span>
                    <span className="flex-none">연결하기</span>
                </span>
            )}
            onConfirm={onAgree}
            isConfirmDisabled={isAgreePending}
            cancelLabel="동의하지 않고 닫기"
            onCancel={onClose}
            isStacked
        >
            <div className={`flex flex-col gap-[8px] ${captionClassName}`}>
                <PolicyStackedList
                    details={[['제공받는 자', centerName], ...CENTER_SHARING_DETAILS, ['센터 문의처', contactText]]}
                    className={policyBoxClassName}
                />
                <p>이 동의는 위에 표시된 센터에 적용됩니다. 담당 트레이너에게 개인적으로 보낸 대화는 받는 사람을 기준으로 처리합니다. 센터가 회원과 직접 체결한 계약과 센터가 작성한 수업일지의 처리 방법은 해당 센터에서 안내받을 수 있습니다.</p>
                <p><strong className="font-bold">동의를 거부할 수 있습니다.</strong> 거부해도 PROT 계정은 이용할 수 있습니다. 다만 이 센터 명부와 연결해야 하는 회원권 조회, PT 예약, 출석 등은 제한됩니다. 다른 센터를 처음 연결할 때에는 해당 센터의 제공 내용을 따로 확인합니다.</p>
                <p>동의를 철회하려면 프로티 고객센터({PROT_EMAIL}, {PROT_PHONE}) 또는 위 센터 문의처로 요청해주세요. 현재 센터를 바꾸거나 제공 동의를 철회해도 해당 센터의 회원권 또는 PT 계약이 자동으로 해지되지는 않습니다. 법령상 보관하거나 센터가 별도로 적법하게 보유하는 기록은 해당 근거와 보유기간을 따릅니다.</p>
            </div>
        </ConfirmModal>
    );
}
