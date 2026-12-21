export default function PhoneAuthTitle({title, description, className = ''}) {
    return (
        <>
            <h1 className={`font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${className}`}>
                {title}
            </h1>
            <p className="mt-[10px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                {description}
            </p>
        </>
    );
}
