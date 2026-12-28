import PolicyList from "@/components/app/PolicyList";

// 약관 검토본(lib/policies)의 마크다운을 그린다. 검토본이 쓰는 문법(##, ###, 문단, 목록, 표, 굵게, 링크)만 읽는다
// 링크는 가입 화면 위에 겹쳐 띄운 글에서 입력한 값이 사라지지 않게 새 창으로 연다
function renderInline(text) {
    return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, index) => {
        if (part.startsWith('**')) return <strong key={index} className="font-bold">{renderInline(part.slice(2, -2))}</strong>;
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) return <a key={index} href={link[2]} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{link[1]}</a>;
        return part;
    });
}

const cellClassName = 'border px-[8px] py-[8px] text-left align-top wrap-anywhere border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]';

function renderBlock(block, index) {
    // 들여 쓴 줄은 앞 항목에 이어지는 글이다
    const lines = block.split(/\n(?! )/);

    if (block.startsWith('### ')) return <h3 key={index} className="mt-[6px] font-bold">{renderInline(block.slice(4))}</h3>;
    if (block.startsWith('## ')) return <h2 key={index} className="mt-[14px] font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{renderInline(block.slice(3))}</h2>;
    if (block.startsWith('- ')) return <PolicyList key={index} isOrdered={false}>{lines.map((line, i) => <li key={i}>{renderInline(line.slice(2))}</li>)}</PolicyList>;
    if (/^\d+\. /.test(block)) return <PolicyList key={index}>{lines.map((line, i) => <li key={i} className="whitespace-pre-line">{renderInline(line.replace(/^\d+\. /, '').replace(/\n +/g, '\n'))}</li>)}</PolicyList>;
    if (block.startsWith('|')) {
        const [head, , ...rows] = lines.map(line => line.split('|').slice(1, -1).map(cell => cell.trim()));
        return (
            <table key={index} className="w-full table-fixed border-collapse">
                <thead><tr>{head.map((cell, i) => <th key={i} scope="col" className={`${cellClassName} font-bold`}>{renderInline(cell)}</th>)}</tr></thead>
                <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className={cellClassName}>{renderInline(cell)}</td>)}</tr>)}</tbody>
            </table>
        );
    }
    return <p key={index}>{renderInline(block)}</p>;
}

export default function PolicyMarkdown({source}) {
    // 제목 줄 바로 아래에 빈 줄 없이 이어지는 글은 다른 덩어리로 나눈다
    const blocks = source.trim().replace(/^(#{2,3} .*)$/gm, '\n$1\n').split(/\n\s*\n/).map(block => block.trim()).filter(Boolean);

    return <div className="flex flex-col gap-[8px]">{blocks.map(renderBlock)}</div>;
}
