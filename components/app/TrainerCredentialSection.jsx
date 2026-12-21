import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {getTrainerCredentials} from "@/lib/util/utils";

const verifiedBadgeClassName = 'ml-[6px] inline-block rounded-[var(--prot-shared-cornerradius-4,4px)] bg-[var(--prot-color-brand-primary-alpha-8)] px-[6px] py-[1px] align-[1px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[16px] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]';

const listClassName = 'mt-[12px] pt-[var(--prot-shared-paddingtop-3-1514289379119873,3.151px)]';

const rowClassName = 'flex items-center gap-[var(--prot-shared-itemspacing-10,10px)] border-b-[0.571px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[var(--prot-shared-paddingtop-12,12px)] pr-[var(--prot-shared-paddingright-16,16px)] pb-[var(--prot-shared-paddingbottom-12,12px)] pl-[var(--prot-shared-paddingleft-16,16px)] last:border-b-0 dark:border-[var(--prot-dark-border-default)]';

const iconBoxClassName = 'flex size-[32px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)]';

const textColumnClassName = 'flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-2,2px)]';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const cardClassName = 'rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const credentialIcons = {
    default: {icon: '/images/user-trainer-profile/icon_star.svg', darkIcon: '/images/user-trainer-profile/icon_star_dark.svg', iconBoxClassName: 'bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]'},
    currentCenter: {icon: '/images/user-trainer-profile/icon_dumbbell.svg', darkIcon: '/images/user-trainer-profile/icon_dumbbell.svg', iconBoxClassName: 'bg-[var(--prot-color-brand-primary-alpha-4)] dark:bg-[var(--prot-dark-brand-tint)]'},
};

function CredentialSectionTitle() {
    return <h2 className={`pt-[9.99px] pr-[20px] pl-[10px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>자격증/경력</h2>;
}

export default function TrainerCredentialSection({credentials, className = ''}) {
    return (
        <section className={className}>
            <CredentialSectionTitle/>
            <ul className={`${listClassName} ${cardClassName}`}>
                {credentials.map(credential => {
                    const credentialIcon = credential.isCurrentCenter ? credentialIcons.currentCenter : credentialIcons.default;

                    return (
                        <li key={credential.id} className={rowClassName}>
                            <span className={`${iconBoxClassName} ${credentialIcon.iconBoxClassName}`}>
                                <ThemeImg className="flex-none" src={credentialIcon.icon} darkSrc={credentialIcon.darkIcon} width={14} height={14} alt=""/>
                            </span>
                            <span className={textColumnClassName}>
                                <span className={`font-bold wrap-anywhere text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName}`}>
                                    {credential.title}
                                    {credential.isVerified && <span className={verifiedBadgeClassName}>인증</span>}
                                </span>
                                <span className={`font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>{credential.period}</span>
                            </span>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

export function TrainerCredentialSectionSkeleton({rowCount, className = ''}) {
    return (
        <section aria-busy="true" className={className}>
            <CredentialSectionTitle/>
            <ul className={`${listClassName} ${cardClassName}`}>
                {Array.from({length: rowCount}, (_, index) => (
                    <li key={index} className={rowClassName}>
                        <Skeleton className={iconBoxClassName}/>
                        <div className={textColumnClassName}>
                            <div className="py-[3px]">
                                <Skeleton className="h-[14px] w-[140px] rounded-[4px]"/>
                            </div>
                            <div className="py-[3px]">
                                <Skeleton className="h-[12px] w-[72px] rounded-[4px]"/>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function TrainerDetailCredentialSection({trainer, className}) {
    return <TrainerCredentialSection credentials={getTrainerCredentials(trainer)} className={className}/>;
}
