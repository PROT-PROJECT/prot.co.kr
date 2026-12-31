import Link from "next/link";
import PolicyList from "@/components/app/PolicyList";
import {policyBoxClassName, policyLinkButtonClassName} from "@/components/app/commonClassNames";
import {USER_ACCOUNT_DELETION_PATH} from "@/lib/util/constants";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const erasedItems = [
    "프로티 계정의 닉네임과 휴대폰 번호 (계정의 이름은 '알 수 없음'으로 바뀝니다)",
    '작성한 후기와 후기에 달린 트레이너 답글',
    '고객문의, 운동 기록, PT 예약과 상담 신청에 적은 요청 사항',
    '보낸 채팅 메시지와 첨부파일, 알림 목록과 알림 설정',
    '선택한 탈퇴 사유 (개인을 알아볼 수 없는 통계로만 남습니다)',
    '프로티 계정의 누적 출석 횟수, 경험치, 칭호',
];

const keptItems = [
    '헬스장이 관리하는 회원명부(이름, 휴대폰 번호), 회원권, 잔여 PT, 예약, 수업, 출석, 결제 기록',
    '트레이너가 작성한 수업일지와 루틴',
    '수업 만족도와 키워드 (작성자 표시 없이 트레이너 만족도 집계에 반영됩니다)',
    '동의 기록 (이름과 휴대폰 번호를 삭제한 계정 기록에 남습니다)',
];

export default function WithdrawNotice({className = ''}) {
    return (
        <section aria-labelledby="withdraw-notice-title" className={className}>
            <h2 id="withdraw-notice-title" className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>탈퇴하기 전에 확인해주세요</h2>
            <div className={`mt-[10px] flex flex-col gap-[8px] ${captionClassName} ${secondaryTextClassName}`}>
                <NoticeBox title="7일 동안 복구할 수 있습니다">
                    <p>탈퇴한 뒤 7일 동안은 같은 휴대폰 번호로 인증해 로그인하면 계정을 복구할 수 있습니다. 이 기간에는 같은 번호로 새로 가입할 수 없습니다.</p>
                </NoticeBox>
                <NoticeBox title="7일이 지나면 삭제되는 정보">
                    <PolicyList isOrdered={false}>
                        {erasedItems.map(item => <li key={item}>{item}</li>)}
                    </PolicyList>
                </NoticeBox>
                <NoticeBox title="탈퇴해도 남는 정보">
                    <PolicyList isOrdered={false}>
                        {keptItems.map(item => <li key={item}>{item}</li>)}
                    </PolicyList>
                </NoticeBox>
                <p className={`font-bold ${primaryTextClassName}`}>보유한 포인트와 쿠폰은 7일이 지나면 소멸되며, 같은 번호로 다시 가입해도 옮겨지지 않습니다.</p>
                <p className={`font-bold ${primaryTextClassName}`}>탈퇴만으로 이용권이 해지되거나 환불되지 않습니다. 해지와 환불은 상품을 판매한 사업자에게 요청해주세요.</p>
                <p>신고를 처리하는 중인 대화와 분쟁, 법령에 따라 보관해야 하는 기록은 정해진 기간 동안 보관할 수 있습니다.</p>
                <Link href={USER_ACCOUNT_DELETION_PATH} className={policyLinkButtonClassName}>계정 삭제 안내 전체 보기</Link>
            </div>
        </section>
    );
}

function NoticeBox({title, children}) {
    return (
        <div className={policyBoxClassName}>
            <h3 className={`mb-[4px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{title}</h3>
            {children}
        </div>
    );
}
