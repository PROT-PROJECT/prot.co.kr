import ThemeImg from "@/components/ThemeImg";
import {bodySmallClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";

const features = [
    {title: '트레이너가 작성한 수업 일지 실시간 확인', description: '회원별 컨디션, 중량, 메모까지'},
    {title: '회원의 문의, 건의, 불만 한 곳에서 응답', description: '24시간 내 응답률 자동 집계'},
    {title: '1회 PT, 환불, 정산 자동 정리', description: '월 마감 보고서 PDF 다운로드'},
];

const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const brandTextClassName = 'text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]';

export default function SignUpHero() {
    return (
        <>
            <h2 className={`text-[length:var(--prot-displaylarge-fontsize)] leading-[var(--prot-displaylarge-lineheight)] font-extrabold ${primaryTextClassName}`}>
                헬스장 운영을<br/><span className={brandTextClassName}>PROT</span>으로 한 화면에.
            </h2>
            <p className={`mt-[27px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-normal ${secondaryTextClassName}`}>
                가입 즉시 발급되는 <strong className={`font-bold ${primaryTextClassName}`}>헬스장 코드</strong>로 소속 트레이너를 초대하고,<br/>회원 문의, PT 등록, 매출까지 한 곳에서 관리하세요.
            </p>
            <ul className="mt-[32.72px] flex flex-col gap-[33px]">
                {features.map(feature => (
                    <li key={feature.title} className="flex items-start gap-[12px]">
                        <span className="relative size-[22px] flex-none rounded-[7px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]">
                            <ThemeImg className="absolute top-[3px] left-[3px] size-[16px]" src="/images/owner-auth/icon_check.svg" darkSrc="/images/owner-auth/icon_check_dark.svg" width={16} height={16} alt=""/>
                        </span>
                        <span className="-mt-[2px] min-w-0">
                            <span className={`block font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{feature.title}</span>
                            <span className={`mt-[3px] block font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{feature.description}</span>
                        </span>
                    </li>
                ))}
            </ul>
        </>
    );
}
