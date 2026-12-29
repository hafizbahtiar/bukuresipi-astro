// The exercise book that turns into a phone: used by the opening (scene.ts) and, backwards, by the ending (ending.ts).
import {
    CapsuleGeometry, Color, Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, NoColorSpace, PlaneGeometry, SRGBColorSpace, type Texture,
    TextureLoader,
} from 'three'
import type { t } from '../i18n'
import { C, clay, drawn, face, glare, PHONE, phoneBody, place, rounded, seg, smoother, solid } from './kit'

export type Notebook = ReturnType<typeof t>['home']['notebook']

const url = import.meta.glob<string>('./*.webp', { query: '?url', import: 'default', eager: true })
const { clamp, lerp, smoothstep } = MathUtils

/** The phone's three screens, side by side. */
export const appScreens = (lang: string) => new TextureLoader().loadAsync(url[`./steps-${lang}.webp`])

export const BOOK = { w: 1.65, h: 2.2, top: 0.15 }

/** The same page the HTML book shows, from the same strings. */
const bookPage = (n: Notebook) => drawn(1200, 1600, c => {
    const hand = (size: number, weight = 400) => { c.font = `${weight} ${size}px Kalam, cursive` }
    const sans = (size: number, weight = 500) => { c.font = `${weight} ${size}px "Familjen Grotesk", sans-serif` }
    c.fillStyle = C.paper
    c.fillRect(0, 0, 1200, 1600)
    c.fillStyle = C.rule
    for (let y = 172; y < 1600; y += 100) c.fillRect(0, y, 1200, 4)
    c.fillStyle = C.margin
    c.fillRect(196, 0, 6, 1600)

    c.fillStyle = C.ink
    c.beginPath()
    c.roundRect(240, 70, 720, 78, 39)
    c.fill()
    c.fillStyle = C.kunyit
    c.beginPath()
    c.arc(284, 109, 13, 0, 7)
    c.fill()
    c.fillStyle = '#fff'
    sans(38)
    c.fillText('tiktok.com/@dapurkakna/video…', 314, 122)

    c.fillStyle = C.deep
    hand(116, 700)
    c.fillText(n.dish, 240, 262, 900)
    c.fillStyle = C.margin
    c.fillRect(240, 292, Math.min(c.measureText(n.dish).width, 900), 6)

    let y = 366
    for (const [qty, rest] of n.lines) {
        hand(78)
        c.fillStyle = C.pen
        c.fillText('- ', 240, y)
        const w = c.measureText(qty).width
        c.fillStyle = 'rgba(242,201,76,.75)'
        c.fillRect(282, y - 62, w + 16, 78)
        c.fillStyle = C.pen
        c.fillText(qty, 290, y)
        c.fillText(rest, 290 + w, y, 870 - w)
        y += 100
    }
    c.fillStyle = '#6d778c'
    hand(70)
    c.fillText('- ' + n.gap, 240, y, 910)

    c.fillStyle = '#dcead2'
    c.beginPath()
    c.roundRect(240, 800, 890, 400, 22)
    c.fill()
    c.fillStyle = C.ink
    sans(66, 700)
    c.fillText(n.place, 420, 900, 680)
    c.fillStyle = C.soft
    sans(44)
    c.fillText(n.area, 420, 966, 680)
    sans(50)
    const w = Math.min(c.measureText(n.halal).width, 670)
    c.fillStyle = 'rgba(242,201,76,.75)'
    c.fillRect(414, 1022, w + 12, 62)
    c.fillStyle = C.ink
    c.fillText(n.halal, 420, 1070, 670)
    c.fillStyle = C.soft
    sans(40)
    c.fillText(n.halalSource, 420, 1134, 680)
})

/** The open page: its loose corner curls up. Scale its z to 0 to lay it flat. */
function curledPage(material: MeshStandardMaterial) {
    const { w, h } = BOOK, corner = 0.1, g = new PlaneGeometry(w, h, 40, 52), p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
        const y = p.getY(i), over = Math.max(0, Math.abs(y) - (h / 2 - corner))
        // Round the two outer corners by pulling the rows in.
        const x = -w / 2 + (p.getX(i) + w / 2) * ((w - corner + Math.sqrt(Math.max(corner * corner - over * over, 0))) / w)
        p.setX(i, x)
        const lift = Math.max(0, x / w - y / h - 0.52)
        p.setZ(i, lift * lift * 1.5)
    }
    g.computeVertexNormals()
    return new Mesh(g, material)
}

export function openBook(notebook: Notebook, screens: Texture) {
    const slab = new Group(), book = new Group()
    const coverMaterial = clay(C.pandan, 0.5), spineMaterial = clay(C.deep, 0.5), paperMaterial = clay('#efe6d0', 0.95)
    const pageMaterial = new MeshStandardMaterial({ map: bookPage(notebook), roughness: 0.9 })
    const page = curledPage(pageMaterial)
    page.position.z = BOOK.top + 0.001
    const ribbon = place(solid(rounded(0.09, 0.42, 0.01), 0.014, clay(C.margin), 0.004), [0.42, -BOOK.h / 2 - 0.12, 0.05])
    const spine = place(new Mesh(new CapsuleGeometry(0.075, BOOK.h - 0.1, 8, 24), spineMaterial), [-BOOK.w / 2 - 0.01, 0, 0.075])
    const thread = clay('#f4ead2', 0.7), stitches = new Group()
    for (let y = -0.95; y <= 0.96; y += 0.19) stitches.add(place(new Mesh(new CapsuleGeometry(0.011, 0.075, 4, 8), thread), [-BOOK.w / 2 + 0.085, y, BOOK.top + 0.004]))
    book.add(
        place(solid(rounded(BOOK.w + 0.1, BOOK.h + 0.1, 0.04, 0.14), 0.045, coverMaterial, 0.018), [0, 0, 0.022]),
        // Leaves: a few blocks, not quite aligned.
        ...[0, 1, 2].map(i => place(solid(rounded(BOOK.w - 0.008 * i, BOOK.h - 0.01 * i, 0.02, 0.1), 0.036, paperMaterial, 0.006), [-0.004 * i, 0, 0.063 + i * 0.034])),
        page, ribbon, spine, stitches,
    )

    const body = phoneBody()
    screens.colorSpace = SRGBColorSpace
    screens.anisotropy = 8
    screens.repeat.x = 1 / 3
    const { w: sw, h: sh } = PHONE.screen
    // Clear below, solid above, a soft edge between: sliding it wipes the screen down over the page.
    const wipe = drawn(4, 256, c => {
        const g = c.createLinearGradient(0, 0, 0, 256)
        g.addColorStop(0.47, '#fff')
        g.addColorStop(0.53, '#000')
        c.fillStyle = g
        c.fillRect(0, 0, 4, 256)
    })
    wipe.colorSpace = NoColorSpace
    wipe.repeat.y = 0.46
    const glass = face(rounded(sw, sh, 0.11), sw, sh, new MeshBasicMaterial({ map: screens, alphaMap: wipe, toneMapped: false, transparent: true }))
    const shine = glare(), shineMaterial = shine.material as MeshBasicMaterial
    slab.add(book, body, glass, shine)
    /** Book colours, each on its way to the phone's. */
    const tints = [coverMaterial, spineMaterial, paperMaterial, pageMaterial].map(m => ({ now: m.color, book: m.color.clone() }))
    const phoneColour = new Color(C.phone)

    /**
     * rise: 0 a book on the table, 1 a phone standing. It stands up, squeezes to the phone's width while its page becomes
     * the screen, then the phone's body thickens around it. step: 0-2, the app screen. lean: how far the phone is turned.
     */
    const pose = (rise: number, step: number, lean: number, around: number) => {
        const stand = smoother(seg(rise, 0.12, 0.84)), squeeze = smoother(seg(rise, 0.34, 0.86))
        const lit = smoothstep(rise, 0.42, 0.68), darken = smoothstep(rise, 0.58, 0.74), harden = smoothstep(rise, 0.68, 0.92)
        slab.position.y = lerp(BOOK.top / 2, 1.45, stand)
        slab.rotation.set(lerp(-Math.PI / 2, -0.04, stand), lerp(0, lean, stand), lerp(-0.016, 0, stand))
        const wide = lerp(BOOK.w / PHONE.w, 1, squeeze), tall = lerp(BOOK.h / PHONE.h, 1, squeeze)
        const thick = lerp(1, 0.3, harden), shell = lerp(0.3, 1, harden)
        // Ends just inside the phone, so the body covers it.
        book.scale.set(lerp(1, (PHONE.w * 0.93) / (BOOK.w + 0.16), squeeze), lerp(1, (PHONE.h * 0.97) / (BOOK.h + 0.1), squeeze), thick)
        book.position.z = (-BOOK.top / 2) * thick
        book.visible = harden < 1
        // Ribbon in, stitches in, page flat before the screen comes over it.
        page.scale.z = Math.max(1 - smoothstep(rise, 0.14, 0.4), 0.0001)
        ribbon.position.y = -BOOK.h / 2 - lerp(0.12, -0.3, smoothstep(rise, 0.2, 0.5))
        stitches.scale.z = 1 - lit
        stitches.visible = lit < 0.5
        body.scale.set(wide, tall, shell)
        body.visible = harden > 0
        glass.scale.set(wide, tall, 1)
        glass.position.z = Math.max((BOOK.top / 2) * thick, 0.0505 * shell) + 0.004
        glass.visible = lit > 0
        shine.position.z = glass.position.z + 0.002
        shine.visible = harden > 0
        shineMaterial.opacity = harden
        shineMaterial.map!.offset.x = clamp(slab.rotation.y * 0.9 + around, -0.6, 0.6)
        wipe.offset.y = lit * 0.54
        for (const c of tints) c.now.lerpColors(c.book, phoneColour, darken)
        screens.offset.x = step / 3
    }
    return { slab, book, page, ribbon, pose }
}
