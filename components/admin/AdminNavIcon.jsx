const iconPaths = {
    home: ['M3.5 8.8 10 3.5l6.5 5.3v7.7h-4.2v-4.4H7.7v4.4H3.5Z'],
    chat: ['M4 4.5h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H9l-3.5 2.5v-2.5H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1Z', 'M6.5 7.75h7M6.5 10.25h4.5'],
    flag: ['M4.5 17.5v-14', 'M4.5 4h10.5l-2 3.5 2 3.5H4.5'],
    megaphone: ['M3.5 8.2v3.6l9.5 3.7V4.5Z', 'M13 7.5h1a2.5 2.5 0 0 1 0 5h-1', 'M5.5 12.6l1.2 3.9h2.2L8 13.5'],
    chart: ['M4 16.5v-6M8 16.5v-12M12 16.5V8.8M16 16.5V6.5'],
    user: ['M10 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', 'M4 16.5c.6-3 3-4.5 6-4.5s5.4 1.5 6 4.5'],
    database: ['M10 6.5c3.3 0 6-.9 6-2s-2.7-2-6-2-6 .9-6 2 2.7 2 6 2Z', 'M4 4.5v11c0 1.1 2.7 2 6 2s6-.9 6-2v-11', 'M4 10c0 1.1 2.7 2 6 2s6-.9 6-2'],
    lock: ['M5.5 9h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z', 'M7 9V6.5a3 3 0 0 1 6 0V9'],
    logout: ['M8 4.5H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3', 'M12 7l3 3-3 3M15 10H8'],
    chevronDown: ['M5 7.5l5 5 5-5'],
    chevronUp: ['M5 12.5l5-5 5 5'],
    chevronRight: ['M7.5 5l5 5-5 5'],
    chevronLeft: ['M12.5 5l-5 5 5 5'],
};

export default function AdminNavIcon({name, className = 'size-[20px]'}) {
    return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" className={`flex-none ${className}`}>
            {iconPaths[name].map(path => <path key={path} d={path}/>)}
        </svg>
    );
}
