export default function Skeleton({className = '', as: Tag = 'div'}) {
    return (
        <Tag
            aria-hidden="true"
            className={`animate-pulse bg-[var(--prot-color-supporting-efefef)] dark:bg-[var(--prot-dark-surface-selected)] ${className}`}
        />
    );
}
