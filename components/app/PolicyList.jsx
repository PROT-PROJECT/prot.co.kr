export default function PolicyList({isOrdered = true, children}) {
    const Tag = isOrdered ? 'ol' : 'ul';

    return <Tag className={`flex flex-col gap-[6px] pl-[22px] [&_ol]:mt-[6px] [&_ol]:list-[hangul] ${isOrdered ? 'list-decimal' : 'list-disc'}`}>{children}</Tag>;
}
