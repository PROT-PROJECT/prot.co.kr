const iconPaths = {
    home: ['M3.5 8.8 10 3.5l6.5 5.3v7.7h-4.2v-4.4H7.7v4.4H3.5Z'],
    users: ['M7.5 9.5a2.83 2.83 0 1 0 0-5.67 2.83 2.83 0 0 0 0 5.67Z', 'M2.5 16.67C3 13.83 5 12.5 7.5 12.5s4.5 1.33 5 4.17', 'M13.33 9.17a2.5 2.5 0 0 0 0-5', 'M15 16.67c-.17-1.92-1.17-3.17-2.75-3.75'],
    building: ['M4 16.5V5.6L10 3.5l6 2.1v10.9', 'M2.5 16.5h15', 'M8.2 16.5v-3.3h3.6v3.3', 'M7 7.6h.01M10 7.6h.01M13 7.6h.01M7 10.4h.01M10 10.4h.01M13 10.4h.01'],
    ticket: ['M3 6.5A1.5 1.5 0 0 1 4.5 5h11A1.5 1.5 0 0 1 17 6.5V8a2 2 0 0 0 0 4v1.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 13.5V12a2 2 0 0 0 0-4Z', 'M12 5.5v1.5M12 9.25v1.5M12 13v1.5'],
    calendar: ['M4.5 5h11a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z', 'M3.5 8.5h13M7 3.5v3M13 3.5v3'],
    dumbbell: ['M2.5 10h15M5.2 6.6v6.8M7.6 5v10M14.8 6.6v6.8M12.4 5v10'],
    profile: ['M4 4.5h12a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z', 'M7.5 9.9a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5Z', 'M5 13.4c.4-1.2 1.3-1.9 2.5-1.9s2.1.7 2.5 1.9M12 8h3M12 11h2'],
    chat: ['M4 4.5h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H9l-3.5 2.5v-2.5H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1Z'],
    shield: ['M10 2.75 4 5v4.5c0 3.6 2.55 6.55 6 7.75 3.45-1.2 6-4.15 6-7.75V5Z', 'M7.5 10l1.75 1.75L12.75 8.25'],
    logout: ['M8 4.5H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3', 'M12 7l3 3-3 3M15 10H8'],
    chevronDown: ['M5 7.5l5 5 5-5'],
    chevronUp: ['M5 12.5l5-5 5 5'],
};

export default function AdminNavIcon({name, className = 'size-[20px]'}) {
    return (
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round" className={`flex-none ${className}`}>
            {iconPaths[name].map(path => <path key={path} d={path}/>)}
        </svg>
    );
}
