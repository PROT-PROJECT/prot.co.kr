// 계약서 본문. 본사 양식이 마크다운이라 제목, 표, 목록, 굵은 글씨만 그린다 (HTML 은 넣지 않는다)
const bold = text => text.split('**').map((part, index) => (index % 2 ? <strong key={index}>{part}</strong> : part));
const cells = line => line.replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());

export default function ContractBody({body}) {
    const blocks = [];
    let table = [];
    const flush = () => {
        if (table.length === 0) return;
        const rows = table.filter(line => !/^\|[\s|:-]+\|?$/.test(line));
        blocks.push(
            <table key={`t${blocks.length}`} className="my-[8px] w-full table-fixed border-collapse">
                <tbody>
                    {rows.map((line, rowIndex) => (
                        <tr key={rowIndex}>{cells(line).map((cell, index) => <td key={index} className="border border-current/20 px-[6px] py-[4px] align-top break-words">{bold(cell)}</td>)}</tr>
                    ))}
                </tbody>
            </table>
        );
        table = [];
    };

    body.split('\n').forEach((raw, index) => {
        const line = raw.trim();
        if (line.startsWith('|')) {
            table.push(line);
            return;
        }
        flush();
        if (line === '') return;
        const heading = line.match(/^(#{1,4})\s+(.*)$/);
        if (heading) blocks.push(<p key={index} className={`mt-[14px] font-bold ${heading[1].length === 1 ? 'text-[1.15em]' : ''}`}>{bold(heading[2])}</p>);
        else if (/^[-*]\s+/.test(line)) blocks.push(<p key={index} className="pl-[12px] -indent-[8px]">· {bold(line.replace(/^[-*]\s+/, ''))}</p>);
        else blocks.push(<p key={index} className="mt-[4px]">{bold(line)}</p>);
    });
    flush();

    return <div className="break-words">{blocks}</div>;
}
