'use client';

import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import socialAuthApi from "@/lib/api/socialAuthApi";
import {showConfirm} from "@/lib/util/dialog";
import {SOCIAL_PROVIDERS, startSocialLogin} from "@/lib/util/socialLogin";

const labels = {apple: 'Apple', kakao: '카카오'};

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function SocialLinkList() {
    const queryClient = useQueryClient();
    const {data, isLoading, isError} = useQuery({
        queryKey: ['social-links'],
        // 서버에 아직 없는 환경(404)에서도 오류 화면으로 넘기지 않는다
        queryFn: () => socialAuthApi.links({skipErrorPage: true}).then(response => response.data.data.providers),
    });
    const unlinkMutation = useMutation({
        mutationFn: (provider) => socialAuthApi.unlink(provider),
        onSuccess: () => queryClient.invalidateQueries({queryKey: ['social-links']}),
    });

    const unlink = async (provider) => {
        const confirmed = await showConfirm({
            title: `${labels[provider]} 연결을 해제할까요?`,
            description: `해제해도 확인된 이메일이나 번호가 같으면 다음 ${labels[provider]} 로그인 때 다시 연결될 수 있어요. 프로티 계정, 이용권과 예약은 유지돼요.`,
            confirmLabel: '연결 해제',
            cancelLabel: '연결 유지',
            isDestructive: true,
        });
        if (confirmed) unlinkMutation.mutate(provider);
    };

    if (isLoading) return null;
    if (isError) return <p className={`mt-[20px] text-center text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName}`}>지금은 로그인 연결을 불러올 수 없어요.</p>;

    return (
        <>
            <p className={`mt-[20px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName}`}>계정을 연결하면 다음부터 그 계정으로 로그인할 수 있어요.</p>
            <ul className="mt-[9px] rounded-[24px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[18px] py-[6px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                {Object.entries(SOCIAL_PROVIDERS).filter(([, {clientId}]) => clientId).map(([provider]) => {
                    const isLinked = data.includes(provider.toUpperCase());
                    return (
                        <li key={provider} className="flex items-center justify-between gap-[12px] border-b border-[var(--prot-color-supporting-0f172a-alpha-7)] py-[18px] last:border-b-0 dark:border-[var(--prot-dark-border-default)]">
                            <span className={`font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{labels[provider]}</span>
                            <button type="button" disabled={unlinkMutation.isPending} onClick={() => isLinked ? unlink(provider) : startSocialLogin(provider, {link: true})} className="relative cursor-pointer disabled:cursor-default touch-target font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]">{isLinked ? '연결 해제' : '연결하기'}</button>
                        </li>
                    );
                })}
            </ul>
        </>
    );
}
