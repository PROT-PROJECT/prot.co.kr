import {PostRowSkeleton} from "@/components/app/PostRow";

const rowListClassName = 'flex flex-col gap-[8px]';

export function NewsPostSection({title, className, children}) {
    return (
        <section className={`px-[20px] ${className}`}>
            <h2 className="pl-[10px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{title}</h2>
            {children}
        </section>
    );
}

export function NewsPostRows({listClassName, children}) {
    return <ul className={`${rowListClassName} ${listClassName}`}>{children}</ul>;
}

export function NewsPostRowsSkeleton({rowCount, listClassName, type}) {
    return (
        <ul aria-busy="true" className={`${rowListClassName} ${listClassName}`}>
            {Array.from({length: rowCount}, (_, index) => (
                <li key={index}>
                    <PostRowSkeleton type={type}/>
                </li>
            ))}
        </ul>
    );
}
