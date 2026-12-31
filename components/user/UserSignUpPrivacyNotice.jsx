import PolicyDocument, {PolicySection} from "@/components/app/PolicyDocument";
import PolicyList from "@/components/app/PolicyList";
import PolicyOverlayButton from "@/components/app/PolicyOverlayButton";
import UserPrivacyPolicy from "@/components/user/UserPrivacyPolicy";
import {PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";

export default function UserSignUpPrivacyNotice({onClose}) {
    return (
        <PolicyDocument title="회원가입 안내" onClose={onClose}>
            <PolicySection title="가입에 필요한 정보">
                <p>만 14세 이상이면 가입할 수 있습니다. 휴대전화번호로 가입할 때에는 이름과 휴대전화번호를 입력하고 문자로 받은 인증번호를 확인해주세요. 휴대전화 인증은 입력한 번호로 문자를 받을 수 있는지 확인하는 절차입니다. 카카오·Apple 로그인으로 가입할 때에는 번호를 입력하지 않고 가입하며, 헬스장을 연결하기 전에 휴대전화번호를 인증합니다. 나이는 가입하는 분이 직접 확인합니다.</p>
                <p>프로티는 회원 서비스 이용계약을 맺고 이행하기 위해 계정을 만들고 로그인할 수 있도록 이름, 휴대전화번호, 가입 일시와 계정 상태를 처리합니다. 카카오·Apple 로그인으로 가입하면 제공자의 계정 식별값, 이름(카카오는 닉네임), 확인된 이메일(카카오는 선택 동의), Apple 연결 해제에 쓰는 토큰을 처리합니다. 필수 항목을 입력하지 않으면 가입할 수 없습니다. 인증번호를 요청했을 때의 IP 주소는 부정 가입과 문자 인증 남용을 막는 데 사용합니다. 닉네임은 가입 후 설정할 수 있습니다.</p>
            </PolicySection>

            <PolicySection title="가입 화면에서 확인해주세요">
                <PolicyList isOrdered={false}>
                    <li>필수: 만 14세 이상입니다.</li>
                    <li>필수: PROT 회원 서비스 이용약관에 동의합니다.</li>
                    <li>필수: 회원가입을 위한 개인정보 처리 안내를 확인했습니다. 처리 항목과 보유기간은 회원 개인정보처리방침에서 자세히 볼 수 있습니다.</li>
                    <li>선택: 이벤트, 혜택 등 광고성 정보 수신에 동의합니다.</li>
                </PolicyList>
                <PolicyOverlayButton Policy={UserPrivacyPolicy} label="개인정보 처리방침">개인정보 처리방침 전체 보기</PolicyOverlayButton>
                <p>서비스 이용약관 동의와 광고성 정보 수신 동의는 동의한 문서의 버전과 일시, 동의한 이용 환경(iOS 앱, Android 앱, 웹 브라우저)을 함께 기록합니다.</p>
                <p>광고성 정보 수신은 직접 선택할 수 있습니다. 동의하지 않아도 가입하거나 기본 기능을 이용할 수 있습니다. 예약 확인, 인증번호 등 서비스 이용에 필요한 안내는 별도로 받을 수 있습니다. 광고성 정보는 앱 푸시로만 보내며, 앱의 알림 설정에서 광고 알림을 끄거나 고객센터에 수신 거부를 요청할 수 있습니다.</p>
            </PolicySection>

            <PolicySection title="헬스장 연결과 위치 기능">
                <p>가입한 뒤 원하는 헬스장을 선택할 수 있습니다. 처음 연결하는 헬스장은 누가 어떤 정보를 받고 언제까지 쓰는지 확인한 다음 별도로 동의해주세요. 다른 센터의 제공에 미리 동의할 필요는 없습니다. 주변 센터를 찾거나 비콘으로 출석할 때에는 해당 위치 기능의 안내와 필요한 기기 권한을 확인할 수 있습니다.</p>
            </PolicySection>

            <PolicySection title="보관과 계정 삭제">
                <p>가입과 로그인에 사용한 인증 기록은 사용을 마치면 지우고, 사용하지 않은 인증 기록은 마지막 갱신 후 1일이 지난 뒤 정기적으로 지웁니다. 탈퇴하면 계정 이용이 중지됩니다. 7일의 복구 기간이 지난 뒤 이름, 휴대전화번호, 닉네임과 직접 작성한 기록은 정기 삭제 작업으로 처리합니다. 처리 중인 신고와 이용정지 등 예외, 법령에 따라 보관해야 하는 거래기록은 회원 개인정보처리방침과 계정 삭제 안내에서 확인할 수 있습니다.</p>
                <p>개인정보 문의는 이메일({PROT_EMAIL}) 또는 전화({PROT_PHONE})로 접수해주세요.</p>
            </PolicySection>
        </PolicyDocument>
    );
}
