export function icon(name, cls = '') {
  const paths = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    chart: '<path d="M4 3v17h17M8 15v-4m5 4V7m5 8v-5"/>',
    settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    book: '<path d="M12 5c-3-2-7-2-9-1v15c2-1 6-1 9 1 3-2 7-2 9-1V4c-2-1-6-1-9 1Zm0 0v15"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    bulb: '<path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0l-1 3H9z"/>',
    leaf: '<path d="M20 3C8 2 2 8 5 15s16 5 15-12ZM5 21 15 9"/>',
    flame: '<path d="M13 3c1 6 5 7 5 12a6 6 0 0 1-12 0c0-3 2-6 4-8 0 3 1 4 1 4s3-3 2-8Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    refresh: '<path d="M20 7V3l-4 4a8 8 0 1 0 3 10M20 3h-5"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
    math: '<path d="M4 7h7M7.5 3.5v7M15 7h6M4 17l7-7M4 10l7 7M16 15h5m-5 4h5"/>',
    science: '<path d="M9 3h6m-5 0v7L4 19a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M7 15h10"/>',
    english: '<path d="m3 20 6-16 6 16M5 15h8m4-3c6-3 7 7 1 7s-1-6 4-3"/>',
    tagalog: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
    bible: '<path d="M5 3h14v18H5a2 2 0 0 1 0-4h14M5 3a2 2 0 0 0-2 2v14m9-13v7m-3-4h6"/>',
    python: '<path d="m8 5-6 7 6 7m8-14 6 7-6 7M14 3l-4 18"/>',
    'early-childhood': '<path d="M12 20V10m0 5C5 15 4 9 5 5c6 0 7 4 7 7m0 0c0-6 4-9 8-9 1 6-2 11-8 11M7 21h10"/>',
  };
  paths.coding=paths.python;
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.book}</svg>`;
}

export function subjectArt(subject) {
  const drawings = {
    math: '<rect x="3" y="10" width="33" height="38" rx="6" fill="#EFE0C3"/><rect x="23" y="1" width="34" height="38" rx="6" fill="#E1C18C"/><path d="M32 20h16m-8-8v16M13 27h13M13 34h13" stroke="#84613D" stroke-width="2" stroke-linecap="round"/><circle cx="49" cy="46" r="3" fill="#C69755"/>',
    science: '<path d="M14 43C-3 22 17 8 36 9c-1 25-7 37-22 34" fill="#C8DBC9"/><path d="m11 47 20-29" stroke="#628267" stroke-width="2"/><circle cx="43" cy="24" r="6" fill="#A7C5B5"/><ellipse cx="43" cy="24" rx="18" ry="8" transform="rotate(-50 43 24)" stroke="#638E7C" stroke-width="1.5"/><ellipse cx="43" cy="24" rx="18" ry="8" transform="rotate(50 43 24)" stroke="#638E7C" stroke-width="1.5"/>',
    english: '<path d="M4 8c10-3 19-2 25 3 7-5 15-6 26-3v37c-11-3-20-2-26 3-7-5-15-6-25-3Z" fill="#E4DCEE"/><path d="M29 12v33m-17-29h9m-9 6h9m17-6h9m-9 6h9" stroke="#9C86AE" stroke-width="1.5"/><text x="15" y="39" fill="#78618D" font-family="Georgia,serif" font-size="15">Aa</text>',
    tagalog: '<circle cx="44" cy="14" r="9" fill="#E7C76A"/><path d="M3 43c10-5 15-17 23-17 7 0 14 12 30 17v6H3Z" fill="#A7C7BA"/><path d="M3 44c10 6 20-4 29 1 9 6 18-3 25-1" stroke="#688FA9" stroke-width="2"/><path d="M19 32V15m0 1c-6-8-11-3-11-3m11 3c5-8 11-4 11-4m-11 3c-8-3-12 3-12 3m12-3c6-2 10 3 10 3" stroke="#618D74" stroke-width="2" stroke-linecap="round"/>',
  };
  drawings.bible = '<rect x="10" y="3" width="38" height="45" rx="4" fill="#DDCFB9"/><path d="M17 3v45m11-36h13m-7-5v15M22 34h19m-19 5h19" stroke="#A18459" stroke-width="1.5"/><path d="M45 41H13a4 4 0 0 0 0 8h35" stroke="#A18459" stroke-width="1.5"/><path d="M38 42v12l-4-3-4 3V42" fill="#A67263"/>';
  drawings.python = '<rect x="3" y="7" width="55" height="37" rx="5" fill="#D8E4EC"/><path d="M3 16h55M13 11h1m4 0h1m4 0h1" stroke="#83A0B4" stroke-width="1.5"/><path d="m20 24-7 6 7 6m20-12 7 6-7 6m-7-14-5 16" stroke="#577D98" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 49h20m-15-5v5m10-5v5" stroke="#83A0B4" stroke-width="2"/>';
  drawings.coding=drawings.python;
  drawings['early-childhood'] = '<path d="M31 48V24" stroke="#64836B" stroke-width="3"/><path d="M31 35C10 35 10 18 13 10c15 0 21 9 18 25" fill="#BDD1AE"/><path d="M31 28C30 12 42 4 54 6c2 17-9 24-23 22" fill="#93B8A4"/><path d="M18 49h26" stroke="#B39268" stroke-width="3" stroke-linecap="round"/>';
  return `<svg class="subject-art" viewBox="0 0 62 54" fill="none" aria-hidden="true">${drawings[subject] || drawings.english}</svg>`;
}

export function bunting() {
  return '<div class="bunting" aria-hidden="true">' + '<span></span>'.repeat(20) + '</div>';
}
