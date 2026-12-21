export const switchTransitionClassName = 'duration-200 ease-in-out motion-reduce:transition-none';

const sizes = {
    medium: {
        track: 'h-[25.998px] w-[44.002px] rounded-[var(--prot-shared-cornerradius-138-06776428222656,138.068px)]',
        knob: 'top-[2px] left-[2px] size-[21.994px] rounded-[var(--prot-shared-cornerradius-11-003999710083008,11.004px)] shadow-[0px_1.381px_4.142px_0px_rgba(0,0,0,0.2)]',
        on: 'translate-x-[18.008px]',
    },
    small: {
        track: 'h-[24.018px] w-[42.027px] rounded-[var(--prot-shared-cornerradius-171-67881774902344,171.679px)]',
        knob: 'top-[3.004px] left-[3.002px] size-[18.009px] rounded-[var(--prot-shared-cornerradius-9-013137817382812,9.013px)] shadow-[0px_1.717px_5.15px_0px_rgba(0,0,0,0.25)]',
        on: 'translate-x-[18.014px]',
    },
    xsmall: {
        track: 'h-[22px] w-[36px] rounded-[var(--prot-shared-cornerradius-22,22px)]',
        knob: 'top-[2px] left-[2px] size-[18px] rounded-[var(--prot-shared-cornerradius-18,18px)]',
        on: 'translate-x-[14px]',
    },
};

const onTrackClassName = 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

const offTrackClassName = 'bg-[var(--prot-color-supporting-0f172a-alpha-13)] dark:bg-[var(--prot-dark-surface-selected)]';

export default function SwitchTrack({isOn, size}) {
    const sizeClassNames = sizes[size];

    return (
        <span className={`relative block flex-none transition-colors ${switchTransitionClassName} ${sizeClassNames.track} ${isOn ? onTrackClassName : offTrackClassName}`}>
            <span className={`absolute bg-[var(--prot-color-surface-default)] transition-transform dark:bg-[var(--prot-dark-text-secondary)] dark:shadow-none ${switchTransitionClassName} ${sizeClassNames.knob} ${isOn ? sizeClassNames.on : ''}`}/>
        </span>
    );
}
