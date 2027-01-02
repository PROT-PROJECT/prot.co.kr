'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import MarketingPolicy, {MARKETING_POLICY_TITLE} from "@/components/app/MarketingPolicy";
import PolicyOverlay from "@/components/app/PolicyOverlay";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import {policyLinkButtonClassName} from "@/components/app/commonClassNames";
import useAuth from "@/hooks/useAuth";
import notificationSettingsApi from "@/lib/api/notificationSettingsApi";
import trainerNotificationSettingsApi from "@/lib/api/trainer/trainerNotificationSettingsApi";
import {FormatNotificationSettingType, NotificationSettingType} from "@/enums/types";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import {PUSH_PERMISSION_DENIED_ALERT, PUSH_SETUP_FAILED_ALERT} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {checkPushPermission, registerPush} from "@/lib/util/pushNotifications";
import {isNetworkOrServerError} from "@/lib/util/utils";

export const notificationSettingSources = {
    user: {api: notificationSettingsApi, queryKey: ['notification-settings'], guard: 'api'},
    trainer: {api: trainerNotificationSettingsApi, queryKey: ['trainer', 'notification-settings'], guard: 'trainer'},
};

// 이 기기의 알림 권한 쿼리 키. 서버 값이 아니라 기기 값이라 회원앱, 트레이너앱이 하나를 같이 쓴다
// staleTime 0 이라 화면을 열 때마다 다시 묻고, 앱으로 돌아올 때 지금 화면의 오래된 쿼리를 다시 받는 처리(회원앱 AppResumeRefetch, 트레이너앱 TrainerUserSync)가 다시 묻는다
const pushPermissionQueryKey = ['device-push-permission'];

// 트레이너앱 Figma 알림설정_트레이너의 이름. 나머지는 FormatNotificationSettingType 그대로다
const trainerLabels = {
    [NotificationSettingType.NEWS]: '소식·공지',
    [NotificationSettingType.PROMOTION]: '프로티 소식 받기 (광고)',
    [NotificationSettingType.MESSAGE]: '회원 메시지',
};

const skeletonRowCount = 6;

const promotionRowIndex = 2;

const rowClassName = 'group flex items-start justify-between border-t-[0.789px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[17.781px] pr-[17.2px] pb-[18.004px] pl-[17.19px] first:border-t-0 first:pt-[17.19px] last:pb-[17.192px] dark:border-[var(--prot-dark-border-default)]';

const labelPositionClassName = 'mt-[0.576px] group-first:mt-[0.562px]';

export function NotificationSettingCard({children, isBusy = false}) {
    return (
        <ul aria-busy={isBusy || undefined} className="mt-[17.868px] mr-[19.99px] ml-[20.01px] rounded-[var(--prot-shared-cornerradius-24-852195739746094,24.852px)] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1.381px_1.381px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
            {children}
        </ul>
    );
}

export function NotificationSettingRow({label, isEnabled, onToggle, disabled = false, children = null}) {
    return (
        <li className={rowClassName}>
            <div className={`${labelPositionClassName} flex min-w-0 flex-col items-start`}>
                <span className="font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{label}</span>
                {children}
            </div>
            <button type="button" role="switch" aria-checked={isEnabled} aria-label={label} onClick={onToggle} disabled={disabled} className="relative flex-none cursor-pointer rounded-full touch-target disabled:cursor-default disabled:opacity-40">
                <SwitchTrack isOn={isEnabled} size="medium"/>
            </button>
        </li>
    );
}

// 설정을 받기 전 자리. rowCount 만큼 항목 이름(16px, 줄 24px)과 스위치(44x26)를 같은 크기의 상자로 그린다
function NotificationSettingSkeleton({rowCount}) {
    return (
        <NotificationSettingCard isBusy>
            {Array.from({length: rowCount}, (_, index) => (
                <li key={index} className={rowClassName}>
                    <div className={`${labelPositionClassName} flex flex-col`}>
                        <Skeleton className="my-[4px] h-[16px] w-[100px] rounded-[4px]"/>
                        {index === promotionRowIndex && <Skeleton className="mt-[5px] mb-[3px] h-[14px] w-[170px] rounded-[4px]"/>}
                    </div>
                    <Skeleton className="h-[25.998px] w-[44.002px] flex-none rounded-full"/>
                </li>
            ))}
        </NotificationSettingCard>
    );
}

// variant: 'user', 'trainer' (notificationSettingSources)
export default function NotificationSettingList({variant}) {
    const source = notificationSettingSources[variant];
    const queryClient = useQueryClient();
    const {refreshUser} = useAuth(source.guard);
    const [isMarketingPolicyOpen, setIsMarketingPolicyOpen] = useState(false);
    const {openDialog, dialogProps} = useTrainerDialog();

    const {data: settings, isLoading, isError} = useQuery({
        queryKey: source.queryKey,
        queryFn: () => source.api.index().then(response => response.data.data),
    });

    // 기기 알림 권한이 허용이면 true, 허용이 아니면(거절, 아직 묻지 않음) false, 기기 알림이 없는 웹이면 null (checkPushPermission)
    // 화면을 떠나면 바로 버려서(gcTime 0) 다시 들어올 때 지난번 권한으로 먼저 그리지 않는다. 확인이 실패하면 서버 값만으로 그리지 않고 오류 화면으로 보낸다 (throwOnError)
    const {data: isPushPermitted, isLoading: isPushPermissionLoading} = useQuery({
        queryKey: pushPermissionQueryKey,
        queryFn: checkPushPermission,
        staleTime: 0,
        gcTime: 0,
        throwOnError: true,
    });

    const {mutate: changeSetting, isPending, variables} = useMutation({
        // 오프라인에서도 바로 실패시켜 저장 실패 창을 띄운다
        networkMode: 'always',
        mutationFn: async (params) => {
            // 푸시 알림 허용을 켤 때만 기기 알림 권한을 받는다. 권한을 받았으면 true, 거절이면 false, 기기 알림이 없는 웹이면 null
            const isPushTurningOn = params.type === NotificationSettingType.PUSH && params.is_enabled === 1;
            const isPushGranted = isPushTurningOn ? await registerPush() : null;

            // 연결 실패와 서버 오류는 오류 화면 대신 창으로 알린다
            const changedSettings = await source.api.update(params, {skipErrorPage: true}).then(response => response.data.data);
            return {changedSettings, isPushGranted};
        },
        onSuccess: ({changedSettings, isPushGranted}, params) => {
            queryClient.setQueryData(source.queryKey, changedSettings);
            // 푸시 알림 허용을 켤 때 받은 기기 권한으로 스위치를 바로 맞춘다
            if (isPushGranted !== null) queryClient.setQueryData(pushPermissionQueryKey, isPushGranted);

            if (params.type === NotificationSettingType.PROMOTION) {
                refreshUser();
            }

            if (isPushGranted === false) {
                // 회원앱 시안(알림 / 접근 권한)의 '설정 열기'는 앱이 기기 설정을 여는 기능이 없어 [확인] 하나만 둔다
                if (variant === 'user') showConfirm({title: '기기에서 알림이 꺼져 있어요', description: '수업 일정과 센터 소식을 받으려면\n기기 설정에서 PROT 알림을 허용해 주세요.', confirmLabel: '확인', cancelLabel: null});
                else showAlert(PUSH_PERMISSION_DENIED_ALERT);
            }
        },
        // 저장 실패 문구는 axiosInstance 가 알림으로 띄운다. 기기 알림 플러그인이 실패하면 띄우는 곳이 없어 여기서 띄우고 원인은 콘솔에 남긴다
        onError: (error, params) => {
            // 권한 창에서 허용한 뒤 저장이나 기기 알림 처리가 실패해도 스위치가 지금 기기 권한을 따르게 다시 확인한다
            if (params.type === NotificationSettingType.PUSH) queryClient.invalidateQueries({queryKey: pushPermissionQueryKey});

            if (error.isAxiosError) {
                // 저장됐는데 응답만 잃었을 수 있어 스위치를 서버 값으로 맞춘다. 못 받으면 그대로 둔다
                source.api.index({}, {skipErrorPage: true, skipAlert: true})
                    .then(response => queryClient.setQueryData(source.queryKey, response.data.data))
                    .catch(() => {});

                // Figma 22 알림 설정 / 저장 실패
                if (variant === 'trainer' && isNetworkOrServerError(error)) {
                    openDialog({
                        title: '변경 사항을 저장하지 못했어요',
                        description: '기존 수신 설정을 유지했어요.\n연결을 확인한 뒤 다시 시도해 주세요.',
                        confirmLabel: '다시 시도',
                        cancelLabel: '취소',
                        onConfirm: () => changeSetting(params),
                    });
                }
                if (variant === 'user' && isNetworkOrServerError(error)) {
                    showConfirm({title: '설정을 바꾸지 못했어요', description: '변경한 내용이 저장되지 않았어요.\n연결 상태를 확인하고 다시 시도해 주세요.', cancelLabel: '닫기', confirmLabel: '다시 시도'})
                        .then(isRetrying => isRetrying && changeSetting(params));
                }
                return;
            }

            console.error(error);
            showAlert(PUSH_SETUP_FAILED_ALERT);
        },
    });

    if (isLoading || isPushPermissionLoading) return <NotificationSettingSkeleton rowCount={skeletonRowCount}/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다
    if (isError) return null;

    return (
        <>
            <NotificationSettingCard>
                {settings.map(setting => {
                    const isDeviceBlocked = setting.type === NotificationSettingType.PUSH && isPushPermitted === false;
                    const isShownEnabled = setting.is_enabled === 1 && !isDeviceBlocked;
                    const isChanging = isPending && variables.type === setting.type;
                    const isEnabled = isChanging ? variables.is_enabled === 1 : isShownEnabled;

                    return (
                        <NotificationSettingRow
                            key={setting.type}
                            label={(variant === 'trainer' && trainerLabels[setting.type]) || FormatNotificationSettingType[setting.type]}
                            isEnabled={isEnabled}
                            disabled={isPending}
                            onToggle={() => changeSetting({type: setting.type, is_enabled: isShownEnabled ? 0 : 1})}
                        >
                            {setting.type === NotificationSettingType.PROMOTION && (
                                <button type="button" aria-haspopup="dialog" onClick={() => setIsMarketingPolicyOpen(true)} className={`mt-[2px] ${policyLinkButtonClassName}`}>{MARKETING_POLICY_TITLE} 보기</button>
                            )}
                        </NotificationSettingRow>
                    );
                })}
            </NotificationSettingCard>
            <TrainerDialog {...dialogProps}/>
            {isMarketingPolicyOpen && <PolicyOverlay Policy={MarketingPolicy} label={MARKETING_POLICY_TITLE} onClose={() => setIsMarketingPolicyOpen(false)}/>}
        </>
    );
}
