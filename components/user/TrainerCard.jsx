import Link from "next/link";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import {FormatTrainerSpecialty} from "@/enums/types";
import {formatCareerYears, formatNumber, formatRelativeDayTime, getGivenNameInitial} from "@/lib/util/utils";

// 트레이너 카드. Figma PROT / Card / Patterns 인스턴스 (트레이너 전체 탐색, 등록한 트레이너 화면)
// 대표 사진(img)이 있으면 Kind=Content 24 의 사진, 없으면 Kind=Content 25 의 이름 첫 글자 칸을 그린다. 오른쪽 글자 묶음은 두 카드가 같다
// 카드마다 하트와 예약 정보가 같은 자리에 보이게 해달라는 고객 요청(12-11)으로 글자 묶음 배치를 Figma 와 다르게 둔다 (퍼블리싱 결정.md 트레이너 카드 배치)
//   ♥ 만족한 회원 수는 이름 줄 오른쪽 끝, 예약 가능 시간은 카드 맨 아래 줄이다. 사진, 경력, 전문분야가 있든 없든 두 자리는 움직이지 않는다
//   카드 높이는 경력 줄과 전문분야 칩 한 줄이 있는 카드에 맞춰, 경력이나 전문분야가 없는 카드는 그 아래가 비고 예약 가능 시간은 같은 자리에 있다
//   전문분야는 여러 개 고를 수 있어(개수 제한 없음, 정해야할것 06-1) 한 줄에 다 들어가지 않으면 다음 줄로 넘어가고 그 카드만 높아진다
//   ♥ 숫자 칸은 세 자리(999)까지 같은 폭이라 ♥ 는 카드마다 같은 가로 자리에 있다
//   예약 가능 시간은 시간 칩이든 안내 글자든 같은 높이(26px) 한 줄이다. 시간 칩 3개가 한 줄에 다 들어가지 않는 폭(앱 폭 390px 보다 좁은 폰)에서는 들어가는 앞쪽 칩만 보인다
//   안내 글자는 앱 폭이 330px 보다 좁으면 두 줄로 넘어간다. 경력이나 전문분야가 없어 빈 높이가 있는 카드는 그 안에서 위로 늘어나고, 빈 높이가 없는 카드는 그만큼 높아진다
// 전문분야는 Figma 의 글자 한 줄(Content 25 에만 있음) 대신 경력 줄 아래에 회색 테두리 칩으로 그린다 (사용자 지시 11-26, 퍼블리싱 결정.md 트레이너 카드 전문분야)
// 이름은 길어지면 한 줄로 말줄임한다
// 다크 시안은 카드 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있다
// 누르면 트레이너 프로필(/trainers/{id}, Figma 프로필확인_회원 1:7709)로 간다
// 값은 GET /api/trainers 의 TrainerDetailResource 다 (06 프론트 연동 2). 경력(career_years), 전문분야(specialties)는 비어 있을 수 있어 빈 값이면 그 줄을 빼고 그린다
// ♥ 숫자는 수업에 만족한 회원 수(satisfied_user_count)다. Figma 수정본(11-27)에서 리뷰 수와 평점이 이것으로 바뀌었다. 만족한 회원이 없으면 ♥ 0 이다

// 카드 높이 138px 는 글자 묶음 위 여백 16px, 이름 줄 24px, 경력 줄(6px 아래) 18px, 전문분야 칩 줄(6px 아래) 20px, 예약 가능 시간 줄(8px 아래) 26px, 아래 여백 12px 와 위아래 테두리 1px 를 더한 값이다
const cardClassName = 'flex min-h-[138px] cursor-pointer items-center gap-[12px] rounded-[var(--prot-shared-cornerradius-16,16px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[13.66px] pl-[13.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const thumbnailClassName = 'flex h-[80px] w-[64px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-14,14px)]';

// 글자 묶음은 카드 높이를 채워 예약 가능 시간 줄을 맨 아래에 둔다
const textColumnClassName = 'flex min-w-0 flex-1 flex-col self-stretch pt-[16px] pb-[12px]';

// 이름 줄. 이름이 길면 말줄임하고 ♥ 숫자는 오른쪽 끝에 둔다
const nameRowClassName = 'flex h-[24px] items-center gap-[8px]';

const specialtyChipClassName = 'flex-none rounded-[var(--prot-shared-cornerradius-100,100px)] border border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[8px] py-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[16px] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-border-default)] dark:bg-transparent dark:text-[color:var(--prot-dark-text-secondary)]';

const nameClassName = 'min-w-0 flex-1 truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

// 예약 가능 시간 줄의 위 간격. 카드 맨 아래에 붙이고, 위 줄과는 8px 이상 띄운다
const slotRowClassName = 'mt-auto pt-[8px]';

// 만족한 회원 수 (PROT / Icon / Material Favorite 14px 와 Caption SemiBold 숫자). 하트는 밝은 시안과 다크 시안이 같은 brand primary 다
// 숫자 칸 최소 폭 24px 는 Pretendard SemiBold 12px 에서 가장 넓은 숫자(4, 7.75px) 세 개의 폭(23.25px)을 덮는 값이다. 숫자는 칸 왼쪽에 붙어 ♥ 와 4px 띄운다
function SatisfiedUserCount({count}) {
    return (
        <span className={`flex flex-none items-center gap-[var(--prot-shared-itemspacing-4,4px)] whitespace-nowrap ${secondaryTextClassName}`}>
            <Img className="flex-none" src="/images/user-trainers/icon_favorite.svg" width={14} height={14} alt="만족한 회원"/>
            <span className={`min-w-[24px] ${captionClassName} font-semibold`}>{formatNumber(count)}</span>
        </span>
    );
}

const slotClassName = 'flex-none rounded-[var(--prot-shared-cornerradius-4,4px)] px-[var(--prot-shared-paddingleft-8,8px)] py-[var(--prot-shared-paddingtop-4,4px)] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

// 시간 칩 줄은 한 줄(칩 높이 26px)만 보인다. 다음 줄로 넘어간 칩은 잘려서 예약 가능 시간 줄 높이가 늘 같다
const slotListClassName = 'flex h-[26px] flex-wrap gap-[var(--prot-shared-itemspacing-6,6px)] overflow-hidden';

// Figma 에서 첫 시간만 채운 칩이다
const firstSlotClassName = 'bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const otherSlotClassName = 'bg-[var(--prot-color-brand-primary-alpha-4)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// 카드 예약 가능 시간 칩 수 (Figma 칩 3개, 06 next_slots 앞 3개)
const SLOT_COUNT = 3;

// slots: 예약 가능 시작 시각 목록 ('2026-11-22 19:00:00')
// 오늘부터 7일 안에 예약 가능 칸이 없으면 시간 칩 대신 달력 아이콘과 안내 글자를 시간 칩 줄과 같은 높이로 그린다 (한 줄에 들어가지 않는 좁은 폭에서는 두 줄로 넘긴다). Figma 에 없는 모습이라 사용자 지시 11-26 으로 정했다 (퍼블리싱 결정.md 트레이너 카드 예약 가능 시간 없음)
function TrainerSlots({slots}) {
    if (slots.length === 0) {
        return (
            <span className="flex min-h-[26px] items-center gap-[4px] font-medium text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                <svg className="flex-none" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <rect x="1.75" y="2.75" width="10.5" height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M1.75 5.75h10.5M4.5 1.5v2.5M9.5 1.5v2.5M5.5 7.75l3 3M8.5 7.75l-3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                </svg>
                7일 안에 예약 가능한 시간이 없어요
            </span>
        );
    }

    return (
        <span className={slotListClassName}>
            {slots.map((slot, index) => (
                <span key={slot} className={`${slotClassName} ${index === 0 ? firstSlotClassName : otherSlotClassName}`}>{formatRelativeDayTime(slot)}</span>
            ))}
        </span>
    );
}

// specialties: TrainerSpecialty 값 목록 (빈 목록은 넘기지 않는다)
function TrainerSpecialtyChips({specialties}) {
    return (
        <span className="mt-[6px] flex flex-wrap gap-[4px]">
            {specialties.map(specialty => (
                <span key={specialty} className={specialtyChipClassName}>{FormatTrainerSpecialty[specialty]}</span>
            ))}
        </span>
    );
}

// trainer: GET /api/trainers 의 트레이너 한 명
export default function TrainerCard({trainer}) {
    const careerYears = trainer.trainer_profile.career_years;
    const specialties = trainer.trainer_profile.specialties;

    return (
        <Link href={`/trainers/${trainer.id}`} className={cardClassName}>
            {trainer.img ? (
                <span className={`${thumbnailClassName} overflow-hidden bg-[var(--prot-color-supporting-e5e5e5)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
                    {/* 사진은 API 의 외부 주소라 next/image 대신 img 로 그린다 */}
                    <span className="relative h-[93.919px] w-[64px] flex-none">
                        <Img className="absolute inset-0 size-full object-cover" src={trainer.img.url} alt=""/>
                    </span>
                </span>
            ) : (
                <span className={`${thumbnailClassName} bg-[var(--prot-color-surface-canvas)] px-[0.5px] py-[8px] dark:bg-[var(--prot-dark-background-secondary)]`}>
                    <span className="text-center font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{getGivenNameInitial(trainer.name)}</span>
                </span>
            )}
            <span className={textColumnClassName}>
                <span className={nameRowClassName}>
                    <span className={nameClassName}>{trainer.name}</span>
                    <SatisfiedUserCount count={trainer.satisfied_user_count}/>
                </span>
                {careerYears !== null && <span className={`mt-[6px] truncate ${captionClassName} ${secondaryTextClassName}`}>{formatCareerYears(careerYears)}</span>}
                {specialties !== null && specialties.length > 0 && <TrainerSpecialtyChips specialties={specialties}/>}
                <span className={slotRowClassName}>
                    <TrainerSlots slots={trainer.next_slots}/>
                </span>
            </span>
        </Link>
    );
}

// 카드를 받기 전 자리. 받은 카드와 같은 배치로 사진, 이름과 ♥ 숫자, 경력, 전문분야 칩, 예약 가능 시간 칩을 같은 크기의 상자로 그린다
export function TrainerCardSkeleton() {
    return (
        <div className={cardClassName}>
            <Skeleton className={thumbnailClassName}/>
            <div className={textColumnClassName}>
                <div className={nameRowClassName}>
                    <Skeleton className="h-[16px] w-[64px] rounded-[4px]"/>
                    <Skeleton className="ml-auto h-[14px] w-[42px] rounded-[4px]"/>
                </div>
                <div className="mt-[6px] flex h-[18px] items-center">
                    <Skeleton className="h-[12px] w-[40px] rounded-[4px]"/>
                </div>
                <Skeleton className="mt-[6px] h-[20px] w-[48px] rounded-[var(--prot-shared-cornerradius-100,100px)]"/>
                <div className={slotRowClassName}>
                    <div className={slotListClassName}>
                        {Array.from({length: SLOT_COUNT}, (_, index) => (
                            <Skeleton key={index} className="h-[26px] w-[66px] rounded-[var(--prot-shared-cornerradius-4,4px)]"/>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
