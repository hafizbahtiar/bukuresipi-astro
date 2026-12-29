// The six small worlds of the story (story.ts), one per chapter with three steps each.
// Sample data is the videos' (scripts/video/<id>.html), which stand in for the worlds where there is no 3D.
import { type Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D, TorusGeometry } from 'three'
import type { Lang } from '../i18n'
import {
    back, ball, basket, box, C, chilli, clay, disc, dish, drawn, drumstick, face, garlic, glare, group, hand, jar, label, laksa, lime, mapPin, medal,
    nasiLemak, person, PHONE, phoneBody, place, pot, receipt, rounded, sans, seg, shallot, shop, smoother, solid, tick, tomato, Toy, tree, type V3,
} from './kit'

const { lerp } = MathUtils
const flat = -Math.PI / 2

/** `pose` places everything for the progress (0-1) of each of the three steps. `middle`: the height the view looks at. */
export interface World { root: Group; toys: Toy[]; middle: number; pose(a: number, b: number, c: number): void; tapped?(toy: Toy): void }

/** Pops in with a little bounce; hidden at 0. */
const pop = (o: Object3D, k: number, size = 1) => {
    o.visible = k > 0
    const s = Math.max(back(k), 0.001) * size, own = o.userData.size as [number, number] | undefined
    if (own) o.scale.set(own[0] * s, own[1] * s, 1)
    else o.scale.setScalar(s)
}
/** From one spot to another in a hop `high` units up. */
const leap = (o: Object3D, from: V3, to: V3, k: number, high: number) =>
    o.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k) + Math.sin(Math.PI * k) * high, lerp(from[2], to[2], k))

/** The rounded table each world stands on; its top is at y 0. */
const ground = (color: string, edge: string, w = 3.5, d = 2.9) => group(
    place(solid(rounded(w, d, 0.42), 0.1, clay(color, 0.9), 0.03), [0, -0.05, 0], [flat, 0, 0]),
    place(solid(rounded(w, d, 0.42), 0.16, clay(edge, 0.7), 0.03), [0, -0.18, 0], [flat, 0, 0]),
)

function home(lang: Lang): World {
    const root = ground('#fbe7b4', C.margin), en = lang === 'en'
    const wheel = group(place(disc(1.24, 0.08, clay('#dfa468', 0.6)), [0, 0.04, 0]), place(new Mesh(new TorusGeometry(1.24, 0.035, 12, 72), clay('#b87a45', 0.6)), [0, 0.05, 0], [flat, 0, 0]))
    // Two of these answer the search. `at`: place on the wheel, in turns. `end`: its place once sorted.
    const all = ([
        [laksa(), 0.56, 0.25, [-0.52, 0.05, 0.66], true],
        [shop('#f6c9b8', C.orange, 'LAKSA'), 0.92, 0.05, [1.14, 0.05, 0.5], true],
        [nasiLemak(), 0.6, 0.45, [-1.2, 0.05, 0.34], false],
        [dish(), 0.56, 0.65, [-0.74, 0.05, -0.42], false],
        [shop('#cfe3d2', C.pandan, 'NASI'), 0.92, 0.85, [0.62, 0.05, -0.36], false],
    ] as [Object3D, number, number, V3, boolean][]).map(([thing, size, at, end, found]) => ({ toy: new Toy(place(thing, [0, 0, 0], [0, 0, 0], size)), at, end, found }))
    const mats = [['#cfe3bd', -0.83, 0.18], ['#f6cdbb', 0.87, 0.08]].map(([color, x, z]) => place(disc(0.84, 0.05, clay(color as string, 0.85)), [x as number, 0.025, z as number]))
    const chips = [label(en ? 'Recipes' : 'Resipi', 0.24, C.pandan), label(en ? 'Restaurants' : 'Restoran', 0.24, C.margin)]
    // The search box types by itself.
    const WORD = 'Laksa'
    let typed = -1
    const words = drawn(720, 132, () => {}), ink = (words.image as HTMLCanvasElement).getContext('2d')!
    const type = (n: number) => {
        if (n === typed) return
        typed = n
        ink.fillStyle = '#fffdf7'
        ink.fillRect(0, 0, 720, 132)
        ink.strokeStyle = C.pandan
        ink.lineWidth = 11
        ink.beginPath(); ink.arc(70, 60, 25, 0, 7); ink.moveTo(89, 79); ink.lineTo(110, 100); ink.stroke()
        ink.fillStyle = C.ink
        sans(ink, 72)
        ink.fillText(WORD.slice(0, n), 146, 91)
        ink.fillStyle = C.margin
        ink.fillRect(154 + ink.measureText(WORD.slice(0, n)).width, 30, 7, 74)
        words.needsUpdate = true
    }
    const bar = new Toy(group(solid(rounded(2.16, 0.44, 0.21), 0.14, clay(C.pandan, 0.4), 0.04), place(face(rounded(2.02, 0.34, 0.16), 2.02, 0.37, new MeshBasicMaterial({ map: words, toneMapped: false })), [0, 0, 0.072])))
    root.add(wheel, ...mats, ...chips, bar, ...all.map(x => x.toy))
    return {
        root, toys: [...all.map(x => x.toy), bar], middle: 0.62,
        pose(a, b, c) {
            // 1: a round table turns in with recipes and shops on it. 2: the search picks two. 3: they sort into two groups.
            const spin = (1 - smoother(seg(a, 0, 0.95))) * 2.4 + smoother(seg(b, 0, 0.9)) * 0.5, sort = smoother(seg(c, 0.12, 0.62))
            wheel.scale.setScalar(Math.max(1 - sort, 0.001))
            wheel.visible = sort < 1
            wheel.rotation.y = -spin
            all.forEach(({ toy, at, end, found }, i) => {
                const turn = at * Math.PI * 2 + spin, pick = smoother(seg(b, 0.5, 0.8)), r = found ? lerp(0.82, 0.46, pick) : 0.82
                const angle = found ? lerp(turn, at < 0.2 ? 0 : Math.PI, pick) : turn
                const x = Math.cos(angle) * r, z = Math.sin(angle) * r + (found ? pick * 0.12 : 0)
                const go = smoother(seg(c, 0.1 + i * 0.06, 0.55 + i * 0.06))
                toy.position.set(lerp(x, end[0], go), lerp(0.08, end[1], go) + Math.sin(Math.PI * go) * 0.55 + (found ? Math.sin(Math.PI * seg(b, 0.5, 0.8)) * 0.4 : 0), lerp(z, end[2], go))
                pop(toy, seg(a, 0.12 + i * 0.13, 0.36 + i * 0.13), lerp(1, found ? 1.28 : 0.62, pick * (1 - go)))
            })
            const down = smoother(seg(b, 0, 0.26)), up = smoother(seg(c, 0, 0.3))
            bar.position.set(0, 1.62 + (1 - down) * 1.4 + up * 1.6, -0.5)
            bar.rotation.x = -0.3
            pop(bar, Math.min(seg(b, 0, 0.12), 1 - seg(c, 0.2, 0.3)))
            type(Math.round(seg(b, 0.24, 0.5) * WORD.length))
            mats.forEach((m, i) => { const k = seg(c, 0.2 + i * 0.12, 0.5 + i * 0.12); m.visible = k > 0; m.scale.setScalar(Math.max(smoother(k), 0.001)) })
            chips.forEach((chip, i) => { chip.position.set([-0.83, 0.87][i], 1.32, 0); pop(chip, seg(c, 0.66 + i * 0.12, 0.86 + i * 0.12)) })
        },
    }
}

function pantry(lang: Lang): World {
    const root = ground('#e3efd6', C.pandan), en = lang === 'en'
    const wood = clay('#dfa468', 0.65), dark = clay('#b87a45', 0.7)
    const W = 2.5, SHELF = [0.08, 0.86], TOP = 1.62
    const cupboard = group(
        place(box(W, TOP, 0.05, dark), [0, TOP / 2, -0.26]),
        ...[-1, 1].map(side => place(solid(rounded(0.6, TOP + 0.04, 0.03), 0.08, wood, 0.02), [side * (W / 2), TOP / 2, 0], [0, Math.PI / 2, 0])),
        ...[...SHELF, TOP].map(y => place(solid(rounded(W + 0.06, 0.6, 0.03), 0.07, wood, 0.02), [0, y - 0.035, 0], [flat, 0, 0])),
    )
    cupboard.position.z = -0.98
    const jars = ['#f0b429', '#c43d34', '#fff3d9', '#8a5a35'].map((fill, i) => place(jar(fill), [-0.9 + i * 0.42, SHELF[1], 0.02], [0, 0, 0], 1.15))
    cupboard.add(...jars, place(shallot(), [0.92, SHELF[1], 0.02], [0, 0.4, 0], 0.62), place(garlic(), [-0.86, TOP, 0.04], [0, 0, 0], 0.75), place(garlic(), [-0.5, TOP, 0.08], [0, 1, 0], 0.62))
    // What you type in: chicken, onions, tomatoes.
    const mine = [place(drumstick(), [0, 0, 0], [0, 0, 0], 0.88), place(shallot(), [0, 0, 0], [0, 0, 0], 0.88), place(tomato(), [0, 0, 0], [0, 0, 0], 0.92)].map(t => new Toy(t))
    const starts: V3[] = [[-0.95, 0, 0.95], [0, 0, 1.1], [0.95, 0, 0.95]], shelf: V3[] = [[-0.78, SHELF[0], -0.9], [0, SHELF[0], -0.9], [0.78, SHELF[0], -0.9]]
    const { body, lid } = pot(), cooker = new Toy(body, lid), HOB: V3 = [-0.8, 0, 0.62]
    cooker.position.set(...HOB)
    const cooked = new Toy(dish()), other = new Toy(laksa(true))
    const yes = label(en ? 'Cook now' : 'Boleh masak', 0.21, C.pandan), short = label(en ? '2 missing' : 'Kurang 2', 0.21, C.margin)
    // Missing: there in outline only.
    const air = new MeshStandardMaterial({ color: '#fff8ea', transparent: true, opacity: 0.72, roughness: 0.9, depthWrite: false })
    const ghosts = [place(chilli(0.12), [0, 0, 0], [0, 0.4, 0.3], 0.72), place(lime(), [0, -0.2, 0], [0, 0, 0], 0.62)].map(thing => {
        thing.traverse(o => { if (o instanceof Mesh) { o.material = air; o.userData.flat = true } })
        return new Toy(thing)
    })
    root.add(cupboard, ...mine, cooker, cooked, other, yes, short, ...ghosts)
    return {
        root, toys: [...mine, cooker, cooked, other, ...ghosts], middle: 0.62,
        pose(a, b, c) {
            const pour = [0, 1, 2].map(i => smoother(seg(b, 0.16 + i * 0.1, 0.42 + i * 0.1)))
            mine.forEach((toy, i) => {
                // 1: into the cupboard. 2: from there into the pot.
                const store = smoother(seg(a, 0.22 + i * 0.2, 0.55 + i * 0.2)), k = pour[i]
                leap(toy, starts[i], shelf[i], store, 0.55)
                if (k > 0) leap(toy, shelf[i], [HOB[0], 0.3, HOB[2]], k, 1.35)
                toy.rotation.set(0, store * Math.PI * 2, k * 2.2)
                pop(toy, seg(a, 0.04 + i * 0.08, 0.2 + i * 0.08), 1 - seg(k, 0.8, 1) * 0.55)
                if (k >= 1) toy.visible = false
            })
            const open = smoother(seg(b, 0.06, 0.2)) * (1 - smoother(seg(b, 0.6, 0.7))), away = seg(b, 0.84, 0.92), shake = seg(b, 0.68, 0.86)
            lid.position.set(open * -0.55, 0.51 + open * 0.55, 0)
            lid.rotation.z = open * 0.7
            cooker.rotation.z = Math.sin(shake * Math.PI * 6) * 0.05 * (1 - shake)
            pop(cooker, Math.min(seg(b, 0, 0.14), 1 - away))
            cooked.position.set(HOB[0], 0, HOB[2])
            cooked.rotation.y = (1 - smoother(seg(b, 0.86, 1))) * -2
            pop(cooked, seg(b, 0.86, 1))
            yes.position.set(HOB[0], 0.1, 1.3)
            pop(yes, seg(b, 0.93, 1))
            // 3: another recipe, two things short.
            const land = seg(c, 0.05, 0.35)
            other.position.set(0.8, (1 - smoother(land)) * 0.9, 0.62)
            pop(other, land)
            ghosts.forEach((g, i) => { const k = seg(c, 0.4 + i * 0.16, 0.62 + i * 0.16); g.position.set(0.4 + i * 0.56, 1.02 + (1 - smoother(k)) * 0.4, 0.3); pop(g, k, 1.25) })
            short.position.set(0.8, 0.1, 1.3)
            pop(short, seg(c, 0.78, 0.94))
        },
    }
}

function town(): World {
    const root = ground('#97c27c', '#5f9450'), road = clay('#fbf3e0', 0.9)
    root.add(
        place(solid(rounded(3.44, 0.34, 0.05), 0.03, road, 0.01), [0, 0.005, 0.86], [flat, 0, 0]),
        place(solid(rounded(0.32, 2.84, 0.05), 0.032, road, 0.01), [-0.58, 0.005, 0], [flat, 0, 0]),
        place(solid(rounded(2.3, 0.26, 0.05), 0.031, road, 0.01), [0.55, 0.005, -0.5], [flat, 0, 0.0]),
    )
    for (const [x, z, s] of [[-1.5, 0.28, 1], [-1.42, -1.22, 1.1], [1.52, 0.2, 0.9], [0.1, -1.24, 0.9], [1.5, -1.25, 1.1], [-0.95, 1.25, 0.8], [1.2, 1.26, 0.9], [0.98, 0.5, 0.7]]) root.add(place(tree(s), [x, 0, z]))
    // Nearest first: the order the search lists them in.
    const spots: [number, number, string, string, string][] = [[0.28, 0.2, '#fbd9a0', C.margin, 'KERABU'], [-1.14, -0.42, '#cfe3d2', C.pandan, 'NASI'], [0.72, -0.98, '#f6c9b8', C.orange, 'LAKSA'], [-1.2, 1.18, '#d5e3f2', C.blue, 'KOPI']]
    const shops = spots.map(([x, z, wall, stripe, sign], i) => { const s = new Toy(shop(wall, stripe, sign)); place(s, [x, 0, z], [0, i === 1 ? 0.35 : 0, 0]); root.add(s); return s })
    const you = group(disc(0.13, 0.03, clay('#fff')), place(ball(0.09, clay('#2f86e0', 0.3), [1, 0.6, 1]), [0, 0.03, 0]))
    root.add(place(you, [0.78, 0.03, 0.86]))
    const far = ['0.8 km', '1.6 km', '2.3 km'].map(text => label(text, 0.2, '#fffdf7', C.ink))
    const pins = spots.map((_, i) => new Toy(mapPin(i ? C.pandan : C.red)))
    const ring = place(new Mesh(new TorusGeometry(0.3, 0.02, 10, 48), new MeshBasicMaterial({ color: C.margin, transparent: true })), [spots[0][0], 0.04, spots[0][1]], [flat, 0, 0])
    const wood = clay('#8a5a35', 0.5)
    const glass = disc(0.25, 0.02, new MeshStandardMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.4, roughness: 0.05 }))
    const lens = group(new Mesh(new TorusGeometry(0.27, 0.04, 14, 48), clay(C.kunyit, 0.3)), place(glass, [0, 0, 0], [Math.PI / 2, 0, 0]), place(disc(0.045, 0.42, wood), [0.33, -0.33, 0], [0, 0, Math.PI / 4]))
    root.add(ring, lens, ...far, ...pins)
    /** Pins the visitor put in or took out. */
    const mine = new Map<number, boolean>()
    let last = [0, 0, 0]
    return {
        root, toys: [...shops, ...pins], middle: 0.42,
        tapped(toy) {
            const i = shops.indexOf(toy)
            if (i >= 0 && last[1] >= 1) { mine.set(i, !(mine.get(i) ?? (i === 0 || last[2] >= 1))); pins[i].hop() }
        },
        pose(a, b, c) {
            if (a < last[0] || b < last[1]) mine.clear()
            last = [a, b, c]
            // 1: the glass sweeps the town; the nearest answer first.
            const sweep = smoother(seg(a, 0, 0.75)), away = smoother(seg(b, 0, 0.35))
            lens.position.set(lerp(lerp(-2, 0.42, sweep), 2.6, away), 1.25 + Math.sin(sweep * Math.PI * 2) * 0.16 + away * 0.8, lerp(1.1, 0.72, sweep))
            lens.rotation.set(-0.35, 0, Math.sin(sweep * Math.PI * 3) * 0.12)
            lens.visible = a > 0 && away < 1
            shops.forEach((s, i) => { const k = seg(a, 0.28 + i * 0.16, 0.5 + i * 0.16); s.position.y = i < 3 ? Math.sin(Math.PI * k) * 0.22 : 0 })
            far.forEach((s, i) => { s.position.set(spots[i][0], 1.12, spots[i][1] + 0.1); pop(s, seg(a, 0.4 + i * 0.16, 0.58 + i * 0.16) * (1 - seg(b, 0, 0.2))) })
            // 2: its pin drops on the roof. 3: the rest of your book.
            pins.forEach((p, i) => {
                const k = i ? seg(c, 0.12 + i * 0.2, 0.36 + i * 0.2) : seg(b, 0.3, 0.62), up = mine.get(i) ?? k > 0
                p.visible = up
                const fall = mine.has(i) ? 1 : k, hit = Math.sin(Math.PI * seg(fall, 0.72, 1)) * 0.22
                p.position.set(spots[i][0], 0.69 + (1 - Math.min(fall / 0.72, 1) ** 2) * 1.7, spots[i][1] - 0.04)
                p.scale.set(1 + hit, 1 - hit, 1 + hit).multiplyScalar(i ? 0.95 : 1.15)
            })
            const wave = seg(b, 0.55, 1)
            ring.scale.setScalar(1 + wave * 1.6)
            ring.material.opacity = wave > 0 ? 1 - wave : 0
        },
    }
}

const BILL = [['2 Nasi campur', '19.00'], ['2 Teh o ais', '5.60'], ['1 Ayam goreng', '7.50']]
const bill = () => drawn(400, 900, c => {
    c.fillStyle = '#fffefb'
    c.fillRect(0, 0, 400, 900)
    c.fillStyle = '#2b2b2b'
    c.textAlign = 'center'
    sans(c, 34)
    c.fillText('RESTORAN', 200, 96)
    c.fillText('SELERA KAMPUNG', 200, 138)
    sans(c, 27, 500)
    c.fillText('08/11/2026   13:42', 200, 236)
    c.fillRect(30, 274, 340, 3)
    const row = (l: string, r: string, y: number) => { c.textAlign = 'left'; c.fillText(l, 30, y); c.textAlign = 'right'; c.fillText(r, 370, y) }
    BILL.forEach(([l, r], i) => row(l, r, 340 + i * 62))
    c.fillRect(30, 500, 340, 3)
    sans(c, 38)
    row('JUMLAH', '32.10', 570)
    c.textAlign = 'center'
    sans(c, 27, 500)
    c.fillText('TERIMA KASIH', 200, 690)
})

function spending(lang: Lang): World {
    const root = ground('#cfe0bd', C.pandan)
    const months = lang === 'en' ? ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'] : ['Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov']
    const share = [0.55, 0.7, 0.48, 0.82, 0.64, 0.9], RM = 486.4 / 0.9, TALL = 1.75
    const paper = bill(), slip = new Toy(place(receipt(paper), [0, 0, 0], [0, 0, 0], 1.3))
    // What we read, marked on the slip: shop, date, total. y in the slip's own units.
    const marks = [[0.5, 0.518, 0.13], [0.42, 0.335, 0.07], [0.54, -0.162, 0.085]].map(([w, at, h]) => {
        const strip = face(rounded(w * 1.3, h * 1.3, 0.02), 1, 1, new MeshBasicMaterial({ color: C.kunyit, transparent: true, opacity: 0.5, depthWrite: false }))
        const check = tick()
        strip.position.set(0, at * 1.3, 0.02 + 0.2 * Math.abs(at / 0.675) ** 3)
        strip.rotation.x = Math.sign(at) * Math.atan(1.46 * at * at) // along the paper's curl
        check.position.set(0.52, at * 1.3, 0.16)
        slip.children[0].add(strip, check)
        return { strip, check }
    })
    // The phone looks at the slip through its camera.
    const { w, h } = PHONE.screen
    const view = drawn(390, 844, c => {
        c.fillStyle = '#2a2621'
        c.fillRect(0, 0, 390, 844)
        c.drawImage(paper.image as HTMLCanvasElement, 0, 0, 400, 800, 85, 170, 220, 440)
        c.strokeStyle = C.kunyit
        c.lineWidth = 8
        for (const [x, y, dx, dy] of [[50, 130, 1, 1], [340, 130, -1, 1], [50, 650, 1, -1], [340, 650, -1, -1]]) { c.beginPath(); c.moveTo(x + dx * 46, y); c.lineTo(x, y); c.lineTo(x, y + dy * 46); c.stroke() }
        c.fillStyle = '#fff'
        c.beginPath(); c.arc(195, 752, 34, 0, 7); c.fill()
        c.lineWidth = 5
        c.strokeStyle = '#fff'
        c.beginPath(); c.arc(195, 752, 44, 0, 7); c.stroke()
    })
    const flash = new MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false })
    const phone = new Toy(place(group(phoneBody(), place(face(rounded(w, h, 0.11), w, h, new MeshBasicMaterial({ map: view, toneMapped: false })), [0, 0, 0.053]), place(glare(), [0, 0, 0.055]), place(face(rounded(w, h, 0.11), w, h, flash), [0, 0, 0.057])), [0, 0, 0], [0, 0, 0], 0.68))
    const bars = share.map((k, i) => {
        const over = k * RM > 400, bar = new Toy(place(solid(rounded(0.32, 0.32, 0.07), 1, clay(i === 5 ? C.pandan : '#9cc48a', 0.45), 0.02), [0, 0.5, 0], [flat, 0, 0]))
        const name = label(months[i], 0.17, '#fffaf0', C.ink), sum = label(`RM ${i === 5 ? '486.40' : Math.round(k * RM)}`, 0.2, over ? C.margin : C.deep)
        root.add(bar, name, sum)
        return { bar, name, sum, x: -1.2 + i * 0.48, k }
    })
    const line = group(place(disc(0.018, 3, clay('#eebc22', 0.4)), [0, 0, 0], [0, 0, Math.PI / 2]))
    const limit = label('RM 400', 0.18, C.kunyit, C.ink)
    root.add(slip, phone, line, limit)
    let asked = 5
    return {
        root, toys: [slip, phone, ...bars.map(b => b.bar)], middle: 0.78,
        tapped(toy) { const i = bars.findIndex(b => b.bar === toy); if (i >= 0) asked = i },
        pose(a, b, c) {
            if (c === 0) asked = 5
            // 1: the phone comes over the slip and takes one photo.
            const come = smoother(seg(a, 0, 0.55)), snap = seg(a, 0.66, 0.74), fade = seg(a, 0.74, 1), leave = smoother(seg(b, 0, 0.3))
            phone.position.set(lerp(lerp(2.6, 0.5, come), 2.9, leave), lerp(1.7, 1.12, come) + leave * 0.6, lerp(1.4, 0.35, come))
            phone.rotation.set(lerp(-0.1, -0.5, come), lerp(-0.8, -0.24, come), lerp(0.4, -0.06, come) - leave * 0.4)
            phone.scale.setScalar(1 - Math.sin(Math.PI * snap) * 0.06)
            phone.visible = a > 0 && leave < 1
            flash.opacity = snap * (1 - fade)
            // 2: the slip stands up; the shop, the date and the total are marked and ticked. 3: it drops into this month.
            const stand = smoother(seg(b, 0.12, 0.5)), sink = smoother(seg(c, 0, 0.36))
            slip.position.set(lerp(lerp(-0.42, -0.06, stand), bars[5].x, sink), lerp(0.03, 1.06, stand) + Math.sin(Math.PI * sink) * 0.5 - sink * 0.7, lerp(lerp(0.32, 0.25, stand), 0.2, sink))
            slip.rotation.set(lerp(flat, -0.16, stand), sink * Math.PI * 2, lerp(0.22, 0, stand))
            slip.scale.setScalar(Math.max(lerp(1, 1.12, stand) * (1 - sink), 0.001))
            slip.visible = sink < 1
            marks.forEach(({ strip, check }, i) => {
                const k = smoother(seg(b, 0.5 + i * 0.13, 0.62 + i * 0.13))
                strip.scale.x = Math.max(k, 0.001)
                strip.visible = k > 0
                pop(check, seg(b, 0.58 + i * 0.13, 0.7 + i * 0.13), 0.85)
            })
            bars.forEach(({ bar, name, sum, x, k }, i) => {
                const grow = seg(c, 0.2 + i * 0.07, 0.48 + i * 0.07), tall = Math.max(back(grow) * k * TALL, 0.001)
                bar.position.set(x, 0, 0.2)
                bar.scale.set(1, tall, 1)
                bar.visible = grow > 0
                name.position.set(x, 0.09, 0.62)
                pop(name, grow)
                sum.position.set(x, tall + 0.2, 0.25)
                pop(sum, i === asked ? seg(c, 0.8, 0.95) : 0)
            })
            const drawnLine = smoother(seg(c, 0.62, 0.85)), at = (400 / RM) * TALL
            line.position.set(-1.45 * (1 - drawnLine), at, 0.4)
            line.scale.x = Math.max(drawnLine, 0.001)
            line.visible = drawnLine > 0
            limit.position.set(-1.4, at + 0.16, 0.42)
            pop(limit, seg(c, 0.78, 0.95))
        },
    }
}

function family(lang: Lang): World {
    const root = ground('#f3d9a4', '#c98f50', 2.9, 2.6)
    // A woven mat, like the ones at every kenduri.
    const mat = drawn(512, 400, c => {
        const tones = ['#c8453c', '#f7ecd2', '#2f6b3b', '#f2c94c']
        for (let y = 0; y < 20; y++) for (let x = 0; x < 26; x++) { c.fillStyle = tones[(Math.abs(x - 12) + Math.abs(y - 10)) % 8 < 4 ? 1 : (Math.abs(x - 12) + y) % 3 === 0 ? 3 : (x + y) % 2 ? 0 : 2]; c.fillRect(x * 20, y * 20, 19, 19) }
        c.strokeStyle = '#a8352d'
        c.lineWidth = 22
        c.strokeRect(0, 0, 512, 400)
    })
    root.add(place(face(rounded(2.5, 1.95, 0.08), 2.5, 1.95, new MeshStandardMaterial({ map: mat, roughness: 0.9 })), [0, 0.012, 0], [flat, 0, 0]))
    root.children.at(-1)!.receiveShadow = true
    const who: [string, string, Parameters<typeof person>[1], V3, V3, number][] = [
        ['H', C.pandan, 'cap', [-0.82, 0.01, 0.1], [-0.82, 0.01, 0.1], 1.08],
        ['A', '#c46a2f', 'scarf', [1.92, -0.14, -0.6], [0.05, 0.01, -0.62], 1.08],
        ['A', C.blue, 'short', [1.9, -0.14, 0.72], [0.86, 0.01, 0.12], 0.84],
    ]
    const people = who.map(([, color, look, , , size]) => new Toy(person(color, look, size)))
    const stands = [1, 2].map(i => place(disc(0.42, 0.12, clay('#fffaf0', 0.8)), [who[i][3][0], -0.2, who[i][3][2]]))
    const envelope = () => {
        const v = new MeshStandardMaterial({ color: '#e9dcc0', roughness: 0.8 })
        const mail = group(solid(rounded(0.4, 0.27, 0.03), 0.04, clay('#fffdf7', 0.7), 0.01), place(solid(rounded(0.21, 0.21, 0.02), 0.012, v, 0.004), [0, 0.07, 0.018], [0, 0, Math.PI / 4]), place(ball(0.04, clay(C.margin, 0.4), [1, 1, 0.5]), [0, -0.05, 0.03]))
        return mail
    }
    const mails = [envelope(), envelope()]
    // The shared book: opens on a small map.
    const mapSide = (seed: number) => drawn(300, 380, c => {
        c.fillStyle = '#dcecc9'
        c.fillRect(0, 0, 300, 380)
        c.strokeStyle = '#fffdf7'
        c.lineWidth = 26
        for (const [x1, y1, x2, y2] of seed ? [[0, 120, 300, 190], [170, 0, 110, 380]] : [[0, 210, 300, 120], [90, 0, 170, 380]]) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke() }
        c.fillStyle = '#a9d5e8'
        c.beginPath(); c.ellipse(seed ? 250 : 40, 320, 70, 44, 0.3, 0, 7); c.fill()
    })
    const half = (side: number) => {
        const page = face(rounded(0.62, 0.8, 0.03), 0.62, 0.8, new MeshStandardMaterial({ map: mapSide(side > 0 ? 1 : 0), roughness: 0.9 }))
        const leaf = group(place(solid(rounded(0.68, 0.86, 0.04), 0.03, clay(C.pandan), 0.008), [side * 0.34, 0, 0]), place(solid(rounded(0.63, 0.81, 0.03), 0.05, clay('#fffaf0', 0.9), 0.008), [side * 0.33, 0, 0.035]), place(page, [side * 0.33, 0, 0.062]))
        return leaf
    }
    const left = half(-1), right = half(1), book = new Toy(place(group(left, right), [0, 0, 0], [flat, 0, 0]))
    book.position.set(0, 0.04, 0.5)
    const pins = who.map(([letter, color]) => new Toy(mapPin(color, letter)))
    const spots: V3[] = [[-0.42, 0.1, 0.62], [0.12, 0.1, 0.32], [0.44, 0.1, 0.66]]
    // "Only me": this one stays yours.
    const lock = new Toy(group(solid(rounded(0.26, 0.21, 0.04), 0.1, clay(C.kunyit, 0.3), 0.02), place(new Mesh(new TorusGeometry(0.08, 0.022, 12, 32, Math.PI), clay('#9aa79d', 0.25)), [0, 0.1, 0]), place(ball(0.026, clay(C.ink)), [0, 0, 0.05])))
    const only = label(lang === 'en' ? 'Only me' : 'Hanya saya', 0.17, '#fffdf7', C.ink)
    root.add(...stands, ...people, ...mails, book, ...pins, lock, only)
    return {
        root, toys: [...people, book, ...pins, lock], middle: 0.36,
        pose(a, b, c) {
            // 1: you send the link. 2: they come over. 3: everyone's places in one book.
            people.forEach((p, i) => {
                const k = i ? smoother(seg(b, 0.08 + i * 0.22, 0.42 + i * 0.22)) : 0, [, , , from, to] = who[i]
                leap(p, from, to, k, 1)
                p.position.y += i ? 0 : Math.sin(Math.PI * seg(a, 0.02, 0.22)) * 0.2
                if (i) p.position.y += Math.sin(Math.PI * seg(a, 0.72 + i * 0.08, 0.92 + i * 0.08)) * 0.22
                p.rotation.y = i ? lerp(-0.75, i === 1 ? 0.05 : -0.45, k) : 0.5
            })
            stands.forEach((s, i) => { const k = 1 - smoother(seg(b, 0.45 + i * 0.22, 0.65 + i * 0.22)); s.scale.setScalar(Math.max(k, 0.001)); s.visible = k > 0 })
            mails.forEach((m, i) => {
                const k = smoother(seg(a, 0.2 + i * 0.12, 0.7 + i * 0.12)), to = who[i + 1][3]
                leap(m, [-0.55, 0.7, 0.35], [to[0] - 0.12, 0.22, to[2] + 0.4], k, 0.9)
                m.rotation.set(-0.2, -0.35 + k * Math.PI * 2, Math.sin(k * Math.PI * 2) * 0.25)
                pop(m, seg(a, 0.12 + i * 0.12, 0.26 + i * 0.12) * (1 - seg(b, 0, 0.12)))
            })
            const open = smoother(seg(c, 0, 0.35)), hinge = lerp(Math.PI * 0.985, 0, open)
            right.rotation.y = -0.02
            left.rotation.y = hinge
            left.position.z = (1 - open) * 0.135
            // Room for the two who are still on their way.
            root.position.x = lerp(-0.42, 0, smoother(seg(b, 0.2, 0.8)))
            book.position.x = lerp(-0.33, 0, open)
            pins.forEach((p, i) => { p.position.set(...spots[i]); const k = seg(c, 0.36 + i * 0.13, 0.56 + i * 0.13); p.position.y += (1 - smoother(k)) * 0.8; pop(p, k, 0.8) })
            lock.position.set(-1.12, 0.62 + Math.sin(Math.PI * seg(c, 0.78, 1)) * 0.12, 0.98)
            only.position.set(-1.12, 0.32, 1.02)
            pop(lock, seg(c, 0.76, 0.92), 1.1)
            pop(only, seg(c, 0.82, 0.96))
        },
    }
}

const LIST = {
    en: ['2 whole chickens', '15 dried chillies', '3 tbsp tomato sauce', '5 shallots'],
    ms: ['2 ekor ayam', '15 tangkai cili kering', '3 sudu besar sos tomato', '5 ulas bawang merah'],
}
function shopping(lang: Lang): World {
    const root = ground('#fffaf0', C.kunyit)
    // The list: a clipboard at the back, one row per thing.
    const pad = group(
        solid(rounded(1.62, 1.86, 0.1), 0.07, clay('#b87a45', 0.6), 0.02), place(solid(rounded(1.44, 1.62, 0.04), 0.03, clay('#fffefa', 0.9), 0.006), [0, -0.05, 0.05]),
        place(solid(rounded(0.5, 0.14, 0.05), 0.09, clay('#9aa79d', 0.25), 0.02), [0, 0.86, 0.06]),
    )
    const rows = LIST[lang].map((text, i) => {
        const map = drawn(700, 110, c => {
            c.fillStyle = C.pen
            hand(c, 62, 400)
            c.fillText(text, 122, 76, 560)
            c.strokeStyle = '#9fb3a2'
            c.lineWidth = 6
            c.beginPath(); c.roundRect(28, 24, 60, 60, 14); c.stroke()
            c.fillStyle = C.rule
            c.fillRect(0, 104, 700, 5)
        })
        const row = place(face(rounded(1.36, 0.214, 0.001), 1.36, 0.214, new MeshBasicMaterial({ map, transparent: true, depthWrite: false })), [0, 0.5 - i * 0.34, 0.068])
        const check = place(tick(0.72), [-0.567, 0.5 - i * 0.34 + 0.002, 0.1])
        const strike = place(box(1, 0.016, 0.006, clay(C.margin)), [0.1, 0.5 - i * 0.34 - 0.012, 0.075])
        const line = group(row, check, strike)
        pad.add(line)
        return { line, check, strike, row }
    })
    const all = group(place(tick(3.4), [0, 0, 0]))
    all.position.set(0, -0.02, 0.1)
    pad.add(all)
    root.add(pad)
    const things = [place(drumstick(), [0, 0, 0], [0, 0, 0], 0.95), place(chilli(0.14), [0, 0.08, 0], [0, 0.5, 0]), place(tomato(), [0, 0, 0], [0, 0, 0], 0.85), place(shallot(), [0, 0, 0], [0, 0, 0], 0.85)].map(t => new Toy(t))
    const starts: V3[] = [[-1.32, 0, 0.62], [-0.72, 0, 1.06], [-0.62, 0, 0.42], [-0.12, 0, 0.92]]
    const inside: V3[] = [[1.0, 0.3, 0.42], [1.22, 0.4, 0.66], [0.86, 0.26, 0.74], [1.18, 0.28, 0.4]]
    const carrier = new Toy(basket())
    carrier.position.set(1.04, 0, 0.56)
    root.add(carrier, ...things)
    // Bronze to Diamond, one stair each.
    const tiers: [string, number][] = [['#c07a3e', 0.55], ['#c9d0d4', 0.65], ['#f3bd35', 0.55], ['#9fc3c9', 0.6], ['#8fdcff', 0.25]]
    const medals = tiers.map(([color, metal], i) => ({ medal: new Toy(place(medal(color, metal), [0, 0, 0], [0, 0, 0], 1.02)), stair: place(solid(rounded(0.58, 0.7, 0.06), 1, clay(i % 2 ? '#dcebcf' : '#c4dfb3', 0.7), 0.02), [0, 0, 0], [flat, 0, 0]), x: -1.24 + i * 0.62, h: 0.18 + i * 0.2 }))
    for (const { medal, stair } of medals) root.add(medal, stair)
    return {
        root, toys: [...things, carrier, ...medals.map(m => m.medal)], middle: 0.74,
        pose(a, b, c) {
            const gone = smoother(seg(c, 0, 0.3))
            // The clipboard lies back, and slides out behind the table for the badges.
            pad.position.set(-0.32, 1.02 - gone * 0.2, -0.86 - gone * 0.6)
            pad.rotation.set(-0.24, 0, 0)
            pad.scale.setScalar(Math.max(1 - gone, 0.001))
            pad.visible = gone < 1
            things.forEach((t, i) => {
                // 1: each thing hops onto the list. 2: tick, and into the basket.
                const add = seg(a, 0.06 + i * 0.2, 0.3 + i * 0.2), buy = smoother(seg(b, 0.06 + i * 0.17, 0.3 + i * 0.17)), out = smoother(seg(c, 0.02, 0.28))
                leap(t, starts[i], inside[i], buy, 1.1)
                t.position.y += Math.sin(Math.PI * add) * 0.42
                t.rotation.set(0, buy * Math.PI * 2, buy * [0.7, 1.1, 0.2, -0.4][i])
                t.position.x += out * 3
                t.visible = a > 0 && out < 1
                pop(t, Math.min(1, seg(a, i * 0.05, i * 0.05 + 0.12)))
                const { line, check, strike, row } = rows[i], clear = smoother(seg(b, 0.86, 1))
                line.position.x = (1 - smoother(seg(a, 0.16 + i * 0.2, 0.34 + i * 0.2))) * -0.25 + clear * 0.5
                ;(row.material as MeshBasicMaterial).opacity = seg(a, 0.16 + i * 0.2, 0.34 + i * 0.2) * (1 - clear)
                pop(check, seg(b, 0.02 + i * 0.17, 0.14 + i * 0.17) * (1 - clear))
                const cut = smoother(seg(b, 0.1 + i * 0.17, 0.22 + i * 0.17)) * (1 - clear)
                strike.scale.x = Math.max(cut * 0.98, 0.001)
                strike.position.x = -0.39 + cut * 0.49
                strike.visible = cut > 0
            })
            pop(all, seg(b, 0.92, 1), 0.9)
            carrier.position.x = 1.04 + gone * 3
            carrier.visible = gone < 1
            carrier.scale.setScalar(1 + Math.sin(Math.PI * seg(b, 0.28, 0.4)) * 0.05 + Math.sin(Math.PI * seg(b, 0.62, 0.74)) * 0.05)
            // 3: up the stairs, Bronze to Diamond.
            medals.forEach(({ medal, stair, x, h }, i) => {
                const rise = smoother(seg(c, 0.2 + i * 0.08, 0.42 + i * 0.08)), k = seg(c, 0.4 + i * 0.1, 0.6 + i * 0.1)
                stair.scale.z = Math.max(h * rise, 0.001)
                stair.position.set(x, (h * rise) / 2, 0.15)
                stair.visible = rise > 0
                medal.position.set(x, h + 0.3 + (1 - smoother(k)) * 0.7, 0.15)
                medal.rotation.y = (1 - smoother(k)) * Math.PI * 2
                pop(medal, k)
            })
        },
    }
}

/** By chapter id (AppTour.astro). */
export const WORLDS: Record<string, (lang: Lang) => World> = { '01-home': home, '04-pantry': pantry, map: town, receipts: spending, family, shopping }
