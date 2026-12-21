export default function EmptyNotice({className = '', children}) {
    return (
        <p className={`font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${className}`}>
            {children}
        </p>
    );
}
