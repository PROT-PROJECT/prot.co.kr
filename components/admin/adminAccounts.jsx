import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {badgeTones, captionClassName, primaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {AccountStatus, FormatAccountStatus} from "@/enums/statuses";
import {FormatClientPlatform, FormatConsentDocument} from "@/enums/types";
import {formatDate, formatDateTime, toSelectOptions} from "@/lib/util/utils";

export const isWithdrawn = account => account.deleted_at !== null;

export const isSuspended = account => account.suspended_at !== null;

// 상태 탭 (목록 API 의 status)
export const getAccountStatusTabs = label => ({
    key: 'status',
    label,
    items: toSelectOptions(Object.values(AccountStatus), FormatAccountStatus),
});

const getAccountStatus = account => {
    if (isWithdrawn(account)) return {label: isSuspended(account) ? `${FormatAccountStatus[AccountStatus.WITHDRAWN]} (${FormatAccountStatus[AccountStatus.SUSPENDED]})` : FormatAccountStatus[AccountStatus.WITHDRAWN], tone: badgeTones.inactive};
    if (isSuspended(account)) return {label: FormatAccountStatus[AccountStatus.SUSPENDED], tone: badgeTones.warning};
    return {label: FormatAccountStatus[AccountStatus.ACTIVE], tone: badgeTones.success};
};

// 계정 상태 뱃지. 회원, 트레이너, 트레이너 프로필 목록이 같이 쓴다
export function AccountStatusBadge({account}) {
    return <OwnerDotBadge {...getAccountStatus(account)} className={adminDotBadgeClassName}/>;
}

export const accountStatusColumn = {
    key: 'status', label: '상태', width: '104px',
    render: account => <AccountStatusBadge account={account}/>,
};

// 이름이나 코드 뒤에 탈퇴, 정지를 붙인다. 활동 중인 계정은 그대로 둔다 (트레이너 소속, 센터 회원)
export const withAccountStatus = (text, account) => (isWithdrawn(account) || isSuspended(account) ? `${text} (${FormatAccountStatus[isWithdrawn(account) ? AccountStatus.WITHDRAWN : AccountStatus.SUSPENDED]})` : text);

const formatConsentVersion = version => (version === null ? '버전 기록 전' : `${formatDate(version, '.')} 시행 버전`);

function ConsentRecordList({records}) {
    if (records.length === 0) return '동의 기록이 없어요.';

    return (
        <ul className="flex w-full min-w-0 flex-col gap-[14px] font-normal">
            {records.map(record => (
                <li key={record.id} className="min-w-0">
                    <p className="flex min-w-0 flex-wrap items-baseline gap-x-[6px]">
                        <span className={`min-w-0 font-bold break-keep ${primaryTextClassName}`}>{FormatConsentDocument[record.document]}</span>
                        <span className={`whitespace-nowrap ${captionClassName} ${tertiaryTextClassName}`}>{formatConsentVersion(record.version)}</span>
                    </p>
                    {record.center !== null && <p className="mt-[2px] break-words">{record.center.name}</p>}
                    <p className={`mt-[2px] ${captionClassName} ${tertiaryTextClassName}`}>
                        동의 {formatDateTime(record.agreed_at, '.')}{record.platform !== null && ` (${FormatClientPlatform[record.platform]})`}
                    </p>
                    {record.withdrawn_at !== null && <p className={`${captionClassName} ${tertiaryTextClassName}`}>철회 {formatDateTime(record.withdrawn_at, '.')}</p>}
                </li>
            ))}
        </ul>
    );
}

export const consentRecordsField = {
    type: 'readonly',
    label: '동의 기록',
    getValue: account => <ConsentRecordList records={account.consent_records}/>,
    hint: '버전은 동의한 문서의 시행일이에요. 버전 기록 전은 버전을 기록하기 전에 받은 동의라 어느 버전의 문서에 동의했는지 알 수 없어요.',
};

export const getAccountSorts = form => [
    {value: '', label: '가입일 ↓'},
    {value: 'created_at:asc', label: '가입일 ↑'},
    {value: 'name:asc', label: '이름 ↑'},
    {value: 'name:desc', label: '이름 ↓'},
    ...(form.status === AccountStatus.WITHDRAWN ? [{value: 'deleted_at:desc', label: '탈퇴일 ↓'}] : []),
];

/*
 * 수정 패널 왼쪽 아래의 이용 정지, 정지 해제 버튼 (AdminEditPanel 의 secondaryAction). PATCH {url}/{id}/suspension
 * title: 이름 뒤에 붙는 말 (회원, 트레이너), suspendDescription: 탈퇴하지 않은 계정을 정지할 때의 안내
 */
export const getSuspensionAction = ({url, title, suspendDescription}) => ({
    getLabel: account => (isSuspended(account) ? '정지 해제' : '이용 정지'),
    // 탈퇴하고 7일이 지나 휴대폰 번호까지 지운 계정은 막을 번호가 없어 정지하지 않는다
    isHidden: account => !isSuspended(account) && account.contact === null,
    getUrl: account => `${url}/${account.id}/suspension`,
    getPayload: account => ({is_suspended: isSuspended(account) ? 0 : 1}),
    getConfirm: account => {
        if (isSuspended(account)) {
            return {
                title: `${account.name} ${title}의 이용 정지를 해제할까요?`,
                description: isWithdrawn(account) ? '탈퇴하고 7일이 지나면 같은 번호로 다시 가입할 수 있어요.' : '다시 로그인해서 이용할 수 있어요.',
            };
        }
        return {
            title: `${account.name} ${title}의 이용을 정지할까요?`,
            description: isWithdrawn(account) ? '이미 탈퇴한 계정이에요. 정지를 해제할 때까지 같은 번호로 다시 가입할 수 없어요.' : suspendDescription,
            isDestructive: true,
        };
    },
});
