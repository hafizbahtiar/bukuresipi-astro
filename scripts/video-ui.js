// Screen coordinates match the 376 × 836 viewport in both video timelines.
function videoUI(lang) {
    const tr = (ms, en) => lang === 'ms' ? ms : en
    const icon = path => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`
    const icons = [
        'M3 11 12 3l9 8h-2v10h-5v-7h-4v7H5V11Z',
        'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6 2V5',
        'M5 12h14M12 5v14',
        'M5 3h14v18l-3-2-4 2-4-2-3 2ZM9 8h6m-6 4h6m-6 4h4',
        'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM5 19q7-8 14 0M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    ]
    const nav = active => `<nav class="dock">${icons.map((path, i) => `<span class="${i === active ? 'active' : ''}">${icon(path)}</span>`).join('')}</nav>`
    const back = icon('M15 6l-6 6 6 6')
    const bookmark = icon('M6 3h12v18l-6-4-6 4Z')
    const tabs = (a, b) => `<div class="segments"><b>${a}</b><span>${b}</span></div>`
    return {
        tr, nav, tabs,
        header: title => `<div class="page-title">${back}${title}</div>`,
        recipe: `<div class="cover"><span>${back}</span><span>${bookmark}</span><span>⋮</span></div>
            <div class="privacy">${icon('M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3')}${tr('Hanya saya','Only me')}</div>
            ${tabs(tr('Bahan-bahan','Ingredients'), tr('Langkah-langkah','Steps'))}
            <div class="servings">${tr('Untuk 4 orang','Serves 4')}<b>⊖　⊕</b></div>`,
        map: (typing = false) => `<div class="map-tools"><span>${back}</span><div>${icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6')}
            ${typing ? '<span id="typed"></span>' : tr('Cari dalam peta','Search the map')}</div><span>${bookmark}</span></div>
            <div class="controls"><span>N</span><span>${icon('M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM12 2v4m0 12v4M2 12h4m12 0h4M12 11v2')}</span><span>3D</span><span>ⓘ</span></div>
            <div class="gps"></div>${nav(1)}`,
    }
}
