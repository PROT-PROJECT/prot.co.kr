import ConfirmModal from "@/components/app/ConfirmModal";
import {PolicyStackedList} from "@/components/app/PolicyDocument";
import {policyBoxClassName} from "@/components/app/commonClassNames";
import {CHECK_IN_RETENTION_NOTICE, PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";
import {addHyphen} from "@/lib/util/utils";

const captionClassName = 'font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 문안: 법적문서 S05 (회원 지점 연결), S06 (트레이너 지점 소속)
const variants = {
    user: {
        confirmAction: '연결하기',
        description: '이 지점에 회원 계정을 연결합니다. 같은 이름을 사용하는 헬스장이 있을 수 있으니 지점을 확인해 주세요.',
        details: [
            ['이용 목적', '이 지점의 명부에서 회원 확인 또는 새 등록, 이용권 조회와 상담·예약·출석·결제와 문의 처리'],
            ['처음 연결할 때 제공하는 항목', '이름, 휴대전화번호'],
            ['해당 기능을 사용한 경우에만 제공하는 항목', '이 지점에 신청한 예약·상담 일시, 운동 목적과 직접 작성한 요청 사항, 출석 일시, 상품, 거래 금액과 결제 상태, 이 지점으로 보낸 메시지, 문의와 첨부파일'],
            ['보유 및 이용 기간', '이 지점과 회원 관계가 유지되는 동안 이용합니다. 동의를 먼저 철회하면 이 동의에 근거한 제공과 이용을 중단합니다. ' + CHECK_IN_RETENTION_NOTICE],
        ],
        scope: '다른 지점의 이용 내역과 현재 위도·경도는 포함되지 않습니다. 비콘 출석, 건강정보 입력과 광고 수신은 별도로 선택합니다.',
        refusal: '거부하면 이 지점과의 연결이 필요한 이용권 조회, 예약, 출석이 제한됩니다. 프로티 계정과 다른 지점은 계속 사용할 수 있습니다.',
    },
    trainer: {
        confirmAction: '소속 등록하기',
        description: '이 지점에 트레이너로 소속을 등록합니다. 같은 이름을 사용하는 헬스장이 있을 수 있으니 지점을 확인해 주세요.',
        details: [
            ['이용 목적', '소속 확인과 업무 연락, 담당 회원 배정과 수업·상품·정산 관리'],
            ['제공하는 항목', '이름, 휴대전화번호, 소속 상태와 시작일'],
            ['업무를 하면서 이 지점에 해당하는 것만 제공하는 항목', '담당 관계, 일정, 예약과 수업 내역, 수업일지, 루틴, 일반 코칭 메모, PT 상품과 결제, 매출 및 정산 내역, 이 헬스장과 주고받은 업무 메시지'],
            ['보유 및 이용 기간', '이 지점에 소속되어 있는 동안 이용합니다. 동의를 먼저 철회하면 이 동의에 근거한 제공과 이용을 중단합니다.'],
        ],
        scope: '성별과 다른 지점의 자료, 회원의 별도 건강정보는 이 동의에 포함되지 않습니다.',
        refusal: '거부하면 이 지점 소속으로 회원·수업·정산을 관리할 수 없습니다. 기존 소속과 공개 평가에는 영향이 없습니다.',
    },
};

export default function CenterAgreementModal({isOpen, onClose, centerName, centerAddress, centerContact, onAgree, isAgreePending, isTrainer = false, confirmLabel = null, isReagree = false}) {
    const variant = isTrainer ? variants.trainer : variants.user;
    const contactText = centerContact === null ? '등록된 연락처가 없습니다. 프로티 고객센터로 문의해주세요.' : addHyphen(centerContact);

    return (
        <ConfirmModal
            isOpen={isOpen}
            onClose={onClose}
            title={<><span className="wrap-anywhere">{centerName}</span> 개인정보 제3자 제공 동의</>}
            description={isReagree ? '바뀐 개인정보 제공 내용을 확인해 주세요.' : variant.description}
            confirmLabel={confirmLabel ?? (
                <span className="flex min-w-0 max-w-full gap-[0.25em]">
                    <span className="flex-none">동의하고</span>
                    <span className="min-w-0 truncate">{centerName}</span>
                    <span className="flex-none">{variant.confirmAction}</span>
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
                    details={[
                        ['제공하는 곳', '프로티'],
                        ['제공받는 자', centerName],
                        ...(centerAddress ? [['사업장 주소', centerAddress]] : []),
                        ...variant.details,
                        ['지점 문의처', contactText],
                    ]}
                    className={policyBoxClassName}
                />
                <p>{variant.scope}</p>
                <p><strong className="font-bold">동의를 거부할 수 있습니다.</strong> {isReagree ? '지금 동의하지 않고 닫으면 기존 동의와 지점 연결은 그대로입니다. 기존 동의는 헬스장별 동의의 ‘철회 요청’으로 철회할 수 있습니다.' : variant.refusal} 거부하거나 철회해도 이미 맺은 계약이 자동으로 해지되지는 않습니다.</p>
                <p>동의를 철회하려면 프로티 고객센터({PROT_EMAIL}, {PROT_PHONE}) 또는 위 지점 문의처로 요청해주세요.</p>
            </div>
        </ConfirmModal>
    );
}
