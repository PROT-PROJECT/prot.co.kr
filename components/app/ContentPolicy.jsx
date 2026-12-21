import PolicyDocument, {PolicySection} from "@/components/app/PolicyDocument";
import PolicyList from "@/components/app/PolicyList";
import {PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";

export const CONTENT_POLICY_TITLE = '커뮤니티와 이용자 콘텐츠 운영정책';

export default function ContentPolicy({fallbackHref, onClose}) {
    return (
        <PolicyDocument title={CONTENT_POLICY_TITLE} fallbackHref={fallbackHref} onClose={onClose}>
            <PolicySection title="1. 적용 범위">
                <p>회원과 트레이너가 주고받는 채팅, 이미지, 파일, 수업일지, 회원이 작성하는 글 후기, 트레이너 답글, 수업 피드백과 고객 문의에 적용합니다.</p>
            </PolicySection>

            <PolicySection title="2. 금지되는 행위">
                <PolicyList isOrdered={false}>
                    <li>타인을 위협하거나 괴롭히는 행위, 차별이나 혐오 표현, 스토킹, 성희롱</li>
                    <li>아동, 청소년 성착취물, 음란물 또는 폭력을 조장하는 콘텐츠 게시</li>
                    <li>다른 사람의 전화번호, 사진, 주민등록번호, 인증번호 등을 허락 없이 게시하거나 요구하는 행위</li>
                    <li>질환, 진단, 복약 내역 등 수업에 불필요한 민감정보를 요구하거나 공개하는 행위</li>
                    <li>허위 경험을 게시하거나 후기, 좋아요, 키워드를 조작하는 행위, 대가를 받고 작성한 사실을 숨기는 행위</li>
                    <li>지식재산권이나 초상권 침해, 사기, 피싱, 악성 파일이나 링크 유포, 스팸, 무단 광고</li>
                </PolicyList>
            </PolicySection>

            <PolicySection title="3. 후기와 수업 피드백">
                <p>회원은 글 후기를 남길 수 있고 트레이너는 답글을 달 수 있습니다. 수업에 좋아요를 표시하고, 원하면 친절해요, 설명이 이해하기 쉬워요 같은 키워드로 좋았던 점을 여러 개 고를 수 있습니다. 별점과 평균 별점은 표시하지 않습니다. 트레이너는 회원에게 긍정적인 후기나 피드백을 강요하거나 불이익을 주어서는 안 됩니다.</p>
                <p>다른 회원에게는 후기 작성자 이름의 첫 글자만 표시합니다. 회원은 작성한 후기를 앱에서 수정하거나 삭제할 수 있습니다. 트레이너는 후기를 삭제할 수 없고, 나만 보기로 설정해 회원에게 보이지 않게 할 수 있습니다.</p>
            </PolicySection>

            <PolicySection title="4. 신고와 차단">
                <p>앱에서 신고할 수 있는 대화와 게시물은 해당 화면의 신고 기능을 이용해주세요. 대화는 대화 화면 오른쪽 위의 신고 버튼으로, 후기는 후기 카드 메뉴의 신고하기로 신고할 수 있습니다. 신고 버튼이 없는 화면은 고객센터로 접수할 수 있습니다. 신고 대상을 찾을 수 있는 정보와 사유를 알려주세요. 1:1 대화에서 상대방을 차단하면 일반 메시지 전송이 제한됩니다. 확정 수업과 관련해 필요한 연락은 소속 센터에 요청할 수 있습니다.</p>
            </PolicySection>

            <PolicySection title="5. 조치와 이의제기">
                <p>신고는 접수한 때부터 24시간 안에 확인합니다. 프로티는 신고된 콘텐츠와 사건에 필요한 범위를 확인해 콘텐츠 숨김이나 삭제, 경고, 기능 제한 또는 이용 정지 조치를 할 수 있습니다. 이용이 정지된 계정은 로그인할 수 없고 같은 휴대전화번호로 다시 가입할 수 없습니다. 생명이나 신체에 급박한 위험이 의심되면 우선 확인합니다. 조치에 이의가 있으면 고객센터로 사유를 보내주세요. 확인 결과와 가능한 후속 절차를 안내합니다.</p>
            </PolicySection>

            <PolicySection title="6. 자료 보관과 계정 삭제">
                <p>회원 탈퇴 시 7일의 복구 기간이 지난 뒤 정기 삭제 작업에서 회원이 작성한 후기, 메시지, 문의와 삭제 대상 첨부파일을 처리합니다. 회원의 후기가 삭제되면 그 후기에 달린 트레이너 답글도 함께 삭제됩니다. 수업에 남긴 좋아요와 키워드는 센터의 수업 기록에 남아 작성자를 표시하지 않는 트레이너 만족도 집계에 계속 반영됩니다. 신고나 분쟁과 직접 관련된 자료는 필요한 범위에서 해당 사유가 끝날 때까지 별도로 처리할 수 있습니다.</p>
                <p>트레이너가 탈퇴하면 7일의 복구 기간이 지난 뒤 본인이 작성한 답글 내용을 삭제하며, 자세한 기준은 트레이너용 계정 삭제 안내에 따릅니다. 센터의 수업 수행 기록은 해당 기록의 보유 근거에 따릅니다.</p>
            </PolicySection>

            <PolicySection title="7. 문의">
                <p>프로티 고객센터: 이메일 {PROT_EMAIL}, 전화 {PROT_PHONE}</p>
            </PolicySection>
        </PolicyDocument>
    );
}
