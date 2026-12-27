import PolicyDocument, {PolicyCards, PolicyCompanySection, PolicySection} from "@/components/app/PolicyDocument";
import PolicyList from "@/components/app/PolicyList";
import {PROT_EMAIL, PROT_PHONE, PROT_SUPPORT_HOURS, SITE_URL, TRAINER_POLICY_PATH} from "@/lib/util/constants";

const accountDeletionUrl = `${SITE_URL}${TRAINER_POLICY_PATH}/account-deletion`;

const separateRetentionRows = [
    {name: '신고가 접수되어 처리되지 않은 대화', details: [['보유 기간', '사건 확인에 필요한 메시지와 휴대폰 번호는 신고 처리가 끝날 때까지 보관하고, 처리가 끝나면 삭제합니다.']]},
    {name: '이용정지 계정', details: [['보유 기간', '정지 조치를 이행하는 데 필요한 휴대폰 번호는 정지가 해제될 때까지 보관합니다.']]},
    {name: '성별, 트레이너 코드, 약관 동의 이력 등', details: [['보유 기간', '이름과 휴대폰 번호를 삭제한 뒤에도 성별, 트레이너 코드, 가입일과 탈퇴일, 동의한 약관과 선택 동의(위치기반서비스 이용약관, 마케팅 정보 수신)의 버전, 동의와 철회 시각, 동의한 이용 환경이 계정 기록에 남습니다. 법령상 보존해야 하는 동의와 철회 증빙은 그 근거와 기간에 한해 따로 보관합니다.']]},
    {name: '헬스장 소속, 수업, 결제 기록', details: [['보유 기간', '헬스장에 이미 남은 담당 관계와 완료된 예약, 수업, 루틴, 수업일지, 이용권, 결제, 정산 등은 해당 헬스장이 관리합니다. 계정 정보를 삭제한 뒤에는 이 기록의 트레이너 이름이 알 수 없음으로 표시됩니다. 열람, 정정, 삭제와 보유 근거, 기간은 해당 헬스장이나 프로티에 문의해주세요.']]},
    {name: '다른 사람이 작성한 기록', details: [['보유 기간', '회원이 쓴 후기와 상대방이 보낸 메시지는 작성자가 다릅니다. 회원이 쓴 후기는 그 회원이 삭제하거나 탈퇴하고 7일이 지날 때까지 남지만, 탈퇴한 트레이너의 프로필은 회원 앱에 표시되지 않아 다른 회원은 그 트레이너가 받은 후기를 볼 수 없습니다. 회원이 남긴 좋아요와 키워드는 헬스장의 수업 기록에 남습니다.']]},
    {name: '법령에 따라 보존하는 거래 기록', details: [['보유 기간', '해당 의무가 있는 사업자가 대상 항목을 분리해서 보관합니다. 전자상거래 관련 법령이 적용되는 경우 표시, 광고 기록은 6개월, 계약이나 청약철회와 대금결제, 재화 공급 기록은 5년, 소비자 불만과 분쟁 처리 기록은 3년입니다.']]},
];

// 트레이너앱 계정 삭제 안내. 구글 플레이 트레이너앱(프로티 트레이너) 데이터 보안에 적는 계정 삭제 주소다
// 단계는 마이 → 계정 관리(회원 탈퇴 줄), 탈퇴 확인 모달(해지하기) 순서다. 탈퇴 사유는 건너뛸 수 있고, 7일 안에 로그인하면 복구할 수 있다 (TrainerWithdrawButton, TrainerSignInForm)
export default function Page() {
    return (
        <PolicyDocument title="계정 삭제 안내" fallbackHref={TRAINER_POLICY_PATH}>
            <p>프로티 트레이너 앱에서 탈퇴해도 7일 안에는 계정을 복구할 수 있습니다. 그동안 같은 휴대폰 번호로는 탈퇴하고 7일 동안 새로 가입할 수 없습니다. 한 곳에서만 근무를 마친 경우에는 마이의 헬스장 관리에서 그 헬스장을 삭제하거나 해당 헬스장에 소속 종료를 요청할 수 있으며, 다른 소속을 위해 계정을 유지할 수 있습니다.</p>

            <PolicySection title="앱 또는 웹에서 삭제 요청하기">
                <PolicyList>
                    <li>프로티 트레이너 앱에 로그인한 뒤 마이 탭의 계정 관리에서 회원 탈퇴를 누릅니다.</li>
                    <li>탈퇴 사유를 고르거나 건너뛴 뒤, 안내를 확인하고 계정 탈퇴하기를 눌러 탈퇴를 확정합니다.</li>
                    <li>로그인할 수 없거나 앱을 삭제했다면 앱을 다시 설치하지 않고도 이메일({PROT_EMAIL})이나 전화({PROT_PHONE}, {PROT_SUPPORT_HOURS})로 트레이너 계정 삭제를 요청할 수 있습니다. 본인 확인에 필요한 정보와 처리 결과를 받을 방법을 안내해드립니다. 처음 문의할 때 신분증 사본이나 인증번호는 보내지 마세요.</li>
                </PolicyList>
                <p>로그인하지 않고 웹에서 볼 수 있는 계정 삭제 안내 주소는 <span className="wrap-anywhere">{accountDeletionUrl}</span>입니다.</p>
            </PolicySection>

            <PolicySection title="탈퇴를 확정하면">
                <p>탈퇴하면 계정 이용이 바로 종료됩니다. 7일 안에 같은 번호로 로그인하면 복구할 수 있고, 퇴사한 헬스장의 권한은 돌아오지 않습니다. 기존 수업, 근무, 정산 계약은 계약한 헬스장과 정리해야 하므로 남은 수업이나 정산금이 있으면 해당 헬스장에 문의해주세요.</p>
            </PolicySection>

            <PolicySection title="지워지는 정보">
                <PolicyList isOrdered={false}>
                    <li>탈퇴한 날부터 7일이 지난 뒤 매일 진행하는 삭제 작업에서 이름을 알 수 없음으로 바꾸고, 휴대폰 번호, 대표 사진과 추가로 올린 사진, 소개, 한마디, 경력, 전문 분야와 자격증을 삭제합니다.</li>
                    <li>본인이 보낸 일반 대화 메시지와 첨부 파일, 회원 후기에 단 답글, 차단 내역, 알림 내역과 알림 설정, 푸시 토큰, 계정에 연결된 화면 오류 기록을 삭제합니다. 처리되지 않은 신고가 있는 대화에는 아래 기준을 적용합니다.</li>
                    <li>사진과 첨부 파일은 저장소에서 원본과 변환본을 삭제합니다.</li>
                </PolicyList>
            </PolicySection>

            <PolicySection title="별도 기간이 적용되는 정보">
                <PolicyCards rows={separateRetentionRows}/>
            </PolicySection>

            <PolicyCompanySection title="운영자와 문의" officerLabel="개인정보 보호책임자">
                <p>지금 표시되는 프로필과 자격증만 바꾸려면 마이의 프로필 편집에서 수정하고, 이름 변경은 고객센터에 요청해주세요. 계정 밖에서 이루어진 특정 헬스장의 처리에 대해서도 확인을 요청할 수 있습니다. 삭제, 열람, 정정과 동의 철회 요청은 이메일({PROT_EMAIL})이나 전화({PROT_PHONE})로 받습니다.</p>
            </PolicyCompanySection>
        </PolicyDocument>
    );
}
