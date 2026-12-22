// 켜고 끄는 스위치 모양 (Figma 알림 설정, 가능시간 회원 알림, 상품 노출 스위치). 누르는 동작은 쓰는 쪽 button(role="switch")이 맡는다
// 스위치만 감싼 button 은 rounded-full 을 줘서 키보드 초점 테두리도 알약 모양으로 그린다
// Figma 에는 대부분 켜진 모습만 있어서 꺼진 모습은 알림 설정 시안대로 회색 바탕에 손잡이를 왼쪽(오른쪽과 같은 간격)으로 옮긴다
// 다크 시안은 손잡이가 회색이고 그림자가 없다
// size: medium(44x26, 알림 설정, 나만 보기), small(42x24, 가능시간 회원 알림, 상품 노출), xsmall(36x22, 회원 일지 작성 시작 알림. Figma 손잡이 그림자 없음). 손잡이 간격은 시안마다 0.4px 안쪽으로 달라 크기마다 하나로 맞춘다
// Figma 에 전환 효과가 없지만 켜고 끌 때 손잡이가 좌우로 미끄러지고 바탕색이 같이 바뀐다 (사용자 지시 11-25). 기기의 동작 줄이기를 켜면 바로 바뀐다
//   손잡이는 늘 왼쪽 간격에 두고 켜지면 트랙 폭 - 손잡이 폭 - 양쪽 간격만큼 옮긴다 (left, right 를 바꾸면 미끄러지지 않는다)

// 켜고 끌 때의 전환. 공용 스위치를 쓰지 않는 스위치(문의 익명으로 접수)도 같은 전환을 쓴다
export const switchTransitionClassName = 'duration-200 ease-in-out motion-reduce:transition-none';

const sizes = {
    medium: {
        track: 'h-[25.998px] w-[44.002px] rounded-[var(--prot-shared-cornerradius-138-06776428222656,138.068px)]',
        knob: 'top-[2px] left-[2px] size-[21.994px] rounded-[var(--prot-shared-cornerradius-11-003999710083008,11.004px)] shadow-[0px_1.381px_4.142px_0px_rgba(0,0,0,0.2)]',
        // 44.002 - 21.994 - 2 * 2
        on: 'translate-x-[18.008px]',
    },
    small: {
        track: 'h-[24.018px] w-[42.027px] rounded-[var(--prot-shared-cornerradius-171-67881774902344,171.679px)]',
        knob: 'top-[3.004px] left-[3.002px] size-[18.009px] rounded-[var(--prot-shared-cornerradius-9-013137817382812,9.013px)] shadow-[0px_1.717px_5.15px_0px_rgba(0,0,0,0.25)]',
        // 42.027 - 18.009 - 3.002 * 2
        on: 'translate-x-[18.014px]',
    },
    xsmall: {
        track: 'h-[22px] w-[36px] rounded-[var(--prot-shared-cornerradius-22,22px)]',
        knob: 'top-[2px] left-[2px] size-[18px] rounded-[var(--prot-shared-cornerradius-18,18px)]',
        // 36 - 18 - 2 * 2
        on: 'translate-x-[14px]',
    },
};

const onTrackClassName = 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

const offTrackClassName = 'bg-[var(--prot-color-supporting-0f172a-alpha-13)] dark:bg-[var(--prot-dark-surface-selected)]';

// isOn: 켜짐 여부, size: medium, small, xsmall
export default function SwitchTrack({isOn, size}) {
    const sizeClassNames = sizes[size];

    return (
        <span className={`relative block flex-none transition-colors ${switchTransitionClassName} ${sizeClassNames.track} ${isOn ? onTrackClassName : offTrackClassName}`}>
            <span className={`absolute bg-[var(--prot-color-surface-default)] transition-transform dark:bg-[var(--prot-dark-text-secondary)] dark:shadow-none ${switchTransitionClassName} ${sizeClassNames.knob} ${isOn ? sizeClassNames.on : ''}`}/>
        </span>
    );
}
