'use client';

import PolicyDocument, {PolicyCards, PolicySection} from "@/components/app/PolicyDocument";
import PolicyList from "@/components/app/PolicyList";
import PolicyOverlayButton from "@/components/app/PolicyOverlayButton";
import TrainerPrivacyPolicy from "@/components/trainer/TrainerPrivacyPolicy";
import {PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";

export default function TrainerSignUpPrivacyNotice({fallbackHref, onClose}) {
    return (
        <PolicyDocument title="가입 시 개인정보 처리 안내" fallbackHref={fallbackHref} onClose={onClose}>
            <p>프로티(PROT)는 휴대폰 번호를 확인한 뒤 트레이너 계정을 만듭니다. 가입할 때 입력한 이름은 회원이 트레이너를 찾아 예약할 때에도 표시됩니다. 휴대폰 번호는 회원에게 공개되지 않습니다.</p>

            <PolicySection title="가입할 때 사용하는 정보">
                <PolicyCards
                    rows={[
                        {
                            name: '계정',
                            details: [
                                ['정보', '이름, 성별, 휴대폰 번호'],
                                ['사용 목적', '계정 개설, 본인 번호 확인, 로그인과 트레이너 식별'],
                                ['보유 기간', '계정을 이용하는 동안 보유합니다. 탈퇴하고 7일이 지나면 정기 삭제 작업에서 이름을 알 수 없음으로 바꾸고 휴대폰 번호를 삭제합니다. 성별은 탈퇴한 뒤에도 계정 기록에 남습니다. 신고와 이용정지에 따른 예외는 아래 탈퇴와 정보 삭제에서 안내합니다.'],
                            ],
                        },
                        {
                            name: '번호 확인',
                            details: [
                                ['정보', '입력한 번호, 인증에 필요한 기록과 인증을 요청한 IP 주소'],
                                ['사용 목적', '문자로 보낸 인증번호 확인, 인증 남용 방지'],
                                ['보유 기간', '인증에 사용한 기록은 삭제합니다. 사용하지 않은 기록은 마지막으로 갱신하고 1일이 지나면 정기적으로 삭제합니다.'],
                            ],
                        },
                        {
                            name: '자동 생성',
                            details: [
                                ['정보', '트레이너 코드와 계정 번호, 가입 시각, 동의한 약관의 버전, 동의 시각과 동의한 이용 환경(iOS 앱, Android 앱, 웹 브라우저), 계정 상태'],
                                ['사용 목적', '계정 식별과 소속 연결, 서비스 이용과 약관 적용 이력 관리'],
                                ['보유 기간', '계정을 이용하는 동안 보유하고, 탈퇴한 뒤에도 이름과 휴대폰 번호를 삭제한 계정 기록에 남습니다. 법령상 보존해야 하는 동의와 철회 증빙은 그 근거와 기간에 한해 따로 보관합니다.'],
                            ],
                        },
                    ]}
                />
                <p>계약을 체결하고 이행하는 데 필요한 가입 정보는 이 목적으로 처리합니다. 휴대폰 인증이나 계정 개설에 필요한 정보를 입력하지 않으면 가입을 마칠 수 없습니다. 휴대폰 인증은 해당 번호로 받은 인증 문자를 확인하는 절차입니다.</p>
            </PolicySection>

            <PolicySection title="가입 후에 선택할 사항">
                <PolicyList isOrdered={false}>
                    <li>프로필: 사진, 경력, 전문 분야, 자격증 명칭, 발급기관, 취득연도, 소개와 한마디는 본인이 등록합니다. 선택 항목을 비워두고 가입할 수 있으며 나중에 수정하거나 삭제할 수 있습니다. 자격 확인을 위해 증빙을 따로 요청받으면 주민등록번호나 다른 사람의 개인정보는 가려주세요.</li>
                    <li>회원 공개와 센터 연결: 회원이 볼 수 있는 항목과 헬스장에 제공하는 항목은 프로필 공개 및 개인정보 제3자 제공 동의에서 각각 확인할 수 있습니다. 헬스장을 추가할 때에는 고른 헬스장이 맞는지 확인한 뒤 그 헬스장의 초대 코드를 입력해주세요.</li>
                    <li>소속과 수업 업무: 소속 헬스장과 담당 관계는 소속 확인과 권한 관리에 쓰입니다. 예약, 대화, 수업일지, 회원 관리 기록은 해당 업무에 필요한 기간 동안 처리합니다. 소속이 끝나면 해당 헬스장에서 회원을 새로 조회할 권한이 끝납니다. 이미 진행한 수업과 정산 등 헬스장이 따로 보유하는 기록의 기간은 해당 헬스장의 처리방침에 따릅니다.</li>
                    <li>위치와 기기 권한: 위치는 가까운 헬스장을 찾는 기능 등을 이용할 때 따로 선택합니다. 허용하지 않아도 이름으로 검색할 수 있습니다. 촬영과 알림 권한은 해당 기능을 이용할 때 선택할 수 있습니다.</li>
                    <li>광고성 알림: 프로모션 수신은 선택입니다. 동의하지 않아도 가입, 로그인, 예약, 수업 관리 기능을 이용할 수 있습니다. 동의와 철회는 마이의 알림 설정에서 프로모션을 켜거나 꺼서 할 수 있습니다. 예약, 수업, 메시지 등 서비스 알림은 기기나 앱의 알림 설정에서 관리합니다.</li>
                </PolicyList>
            </PolicySection>

            <PolicySection title="탈퇴와 정보 삭제">
                <p>마이의 트레이너 탈퇴 버튼으로 계정을 삭제할 수 있습니다. 탈퇴하면 계정을 복구할 수 없으며 같은 번호로 7일 동안 다시 가입할 수 없습니다. 처리되지 않은 신고가 있는 대화의 관련 메시지와 필요한 연락처는 신고 처리가 끝날 때까지, 이용정지에 필요한 연락처는 정지가 해제될 때까지 보관할 수 있습니다. 헬스장이 따로 관리하는 수업과 정산 기록의 보유 기간은 해당 헬스장에서 확인할 수 있습니다.</p>
            </PolicySection>

            <PolicySection title="가입 화면에서 확인할 항목">
                <PolicyList isOrdered={false}>
                    <li>서비스 이용약관 동의 (필수)</li>
                    <li>개인정보 처리 안내 확인 (필수)</li>
                    <li>프로필 공개 및 개인정보 제3자 제공 동의 (필수)</li>
                </PolicyList>
                <p>회원에게 프로필을 공개하는 것과 소속 헬스장에 개인정보를 제공하는 것은 프로필 공개 및 개인정보 제3자 제공 동의에서 따로 받습니다. 개인정보의 열람, 정정, 삭제나 동의 철회는 프로티에 요청해주세요. 문의는 이메일({PROT_EMAIL})이나 전화({PROT_PHONE})로 접수할 수 있습니다.</p>
            </PolicySection>

            <PolicyOverlayButton Policy={TrainerPrivacyPolicy} label="개인정보 처리방침">개인정보 처리방침 전체 보기</PolicyOverlayButton>
        </PolicyDocument>
    );
}
