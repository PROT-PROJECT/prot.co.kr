import PolicyDocument, {PolicySection, PolicyStackedList} from "@/components/app/PolicyDocument";
import {policyBoxClassName} from "@/components/app/commonClassNames";
import PolicyList from "@/components/app/PolicyList";
import {PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";

export const MARKETING_POLICY_TITLE = '마케팅 정보 수신 동의';

export default function MarketingPolicy({fallbackHref, onClose}) {
    return (
        <PolicyDocument title={MARKETING_POLICY_TITLE} fallbackHref={fallbackHref} onClose={onClose}>
            <p>이벤트와 혜택 안내를 위한 개인정보 이용과 광고성 앱 푸시 수신에 함께 동의하는 선택 항목입니다. 처음에는 선택되어 있지 않고, 동의하지 않아도 가입, 출석, PT 예약 등 기본 서비스를 이용할 수 있습니다.</p>

            <PolicySection title="개인정보 이용과 수신 내용">
                <PolicyStackedList
                    details={[
                        ['보내는 곳', '프로티(PROT). 이용 중인 센터의 이벤트는 프로티가 앱 푸시로 보내며, 알림에 해당 센터의 이름과 연락처를 함께 표시합니다.'],
                        ['목적', 'PROT와 이용 중인 센터의 이벤트, 혜택 및 프로모션을 앱 푸시로 안내합니다.'],
                        ['이용 항목', '대상 센터의 회원 여부와 회원권, PT 이용권 보유 여부, 동의 시각, 앱 푸시를 위한 기기 푸시 토큰'],
                        ['이용 기간', '동의 철회 또는 탈퇴 시까지 광고 발송에 사용합니다. 법령상 보존해야 하는 동의와 철회 증빙은 해당 근거와 기간에 한해 따로 보관합니다.'],
                        ['철회 방법', `회원 앱과 트레이너 앱의 마이 탭 알림 설정에서 프로모션을 끄거나 프로티 고객센터(이메일 ${PROT_EMAIL}, 전화 ${PROT_PHONE})에 요청해 수신을 중단할 수 있습니다. 광고 푸시에도 무료 수신거부 방법을 함께 표시합니다.`],
                    ]}
                    className={policyBoxClassName}
                />
            </PolicySection>

            <PolicySection title="함께 알아두세요">
                <PolicyList isOrdered={false}>
                    <li>예약 확인, 수업 변경, 인증번호처럼 서비스 이용에 필요한 안내는 마케팅 수신 선택과 별개로 전달합니다.</li>
                    <li>광고성 정보는 한국 시간 오후 9시부터 다음 날 오전 8시 전까지 발송하지 않습니다.</li>
                    <li>센터 공지와 앱 안의 알림 목록에 표시되는 이벤트 소식은 이 동의가 아니라 알림 설정의 소식/공지에 따릅니다. 이벤트 푸시 알림은 이 동의를 한 분에게만 보냅니다.</li>
                </PolicyList>
            </PolicySection>
        </PolicyDocument>
    );
}
