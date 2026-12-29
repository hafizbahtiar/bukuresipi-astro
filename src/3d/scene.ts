// Prototype: the landing's opening in real-time 3D. The exercise book lies on a table in the hero; as the page scrolls
// everything around it leaves and the book stands up and compresses into a phone, which then shows one app screen per
// "How it works" step. Draws only while something is moving.
// Models: Poly Haven (CC0). Book, phone, chillies, pin and receipt are built here.
import {
    AmbientLight, Box3, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight,
    DoubleSide, ExtrudeGeometry, Group, LatheGeometry, type Material, MathUtils, Mesh, MeshBasicMaterial,
    MeshStandardMaterial, NeutralToneMapping, NoColorSpace, type Object3D, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene,
    ShadowMaterial, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, TextureLoader, TubeGeometry, Vector2, Vector3,
    WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { t } from '../i18n'

type Notebook = ReturnType<typeof t>['home']['notebook']
type V3 = [number, number, number]

const url = import.meta.glob<string>('./*.{glb,webp}', { query: '?url', import: 'default', eager: true })
const { clamp, lerp, smoothstep, damp } = MathUtils
const C = { pandan: '#2f6b3b', deep: '#1e4626', mist: '#eaf1e4', ink: '#1c2a20', soft: '#536054', paper: '#fffdf7', rule: '#cfe0f1', margin: '#c43d34', kunyit: '#f2c94c', pen: '#24334f', phone: '#18211b' }

const BOOK = { w: 1.65, h: 2.2, top: 0.12 }
const PHONE = { w: 1.02, h: 2.12 }

/** Rounded rectangle centred on 0,0; `left` and `right` are the corner radii of each side. */
function rounded(w: number, h: number, left: number, right = left) {
    const s = new Shape(), x = w / 2, y = h / 2
    s.moveTo(-x + left, -y).lineTo(x - right, -y).quadraticCurveTo(x, -y, x, -y + right)
        .lineTo(x, y - right).quadraticCurveTo(x, y, x - right, y)
        .lineTo(-x + left, y).quadraticCurveTo(-x, y, -x, y - left)
        .lineTo(-x, -y + left).quadraticCurveTo(-x, -y, -x + left, -y)
    return s
}

/** A flat rounded face whose texture fills it edge to edge. */
function face(shape: Shape, w: number, h: number, material: Material) {
    const g = new ShapeGeometry(shape, 12), p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
    return new Mesh(g, material)
}

function drawn(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    draw(canvas.getContext('2d')!)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    return texture
}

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
    c.fillStyle = C.pandan
    c.fillRect(0, 0, 54, 1600)
    c.fillStyle = 'rgba(255,255,255,.6)'
    for (let y = 30; y < 1600; y += 62) c.fillRect(24, y, 7, 32)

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

    c.fillStyle = C.mist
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

const receiptPaper = (n: Notebook) => drawn(400, 900, c => {
    c.fillStyle = '#fbfbf8'
    c.fillRect(0, 0, 400, 900)
    c.fillStyle = '#333'
    c.textAlign = 'center'
    c.font = '700 40px "Familjen Grotesk", sans-serif'
    c.fillText(n.place, 200, 90, 360)
    c.font = '500 34px "Familjen Grotesk", sans-serif'
    const rows = [['Nasi lemak', '6.50'], ['Mee goreng', '7.00'], ['Teh ais', '2.50'], ['Teh ais', '2.50']]
    rows.push(['RM', '18.50'])
    rows.forEach(([name, price], i) => {
        const y = 210 + i * 74 + (i === 4 ? 50 : 0)
        if (i === 4) c.fillRect(30, y - 70, 340, 3)
        c.textAlign = 'left'
        c.fillText(name, 30, y)
        c.textAlign = 'right'
        c.fillText(price, 370, y)
    })
    for (let x = 60, i = 0; x < 340; i++) {
        const w = 3 + ((i * 7) % 5) * 2
        c.fillRect(x, 690, w, 110)
        x += w + 4 + ((i * 3) % 3) * 2
    }
})

/** A dried chilli: a bent tube that tapers to a point, wrinkled, with a stalk. */
function chilli(bend: number) {
    const curve = new CatmullRomCurve3([new Vector3(-0.32, 0, 0), new Vector3(-0.1, 0.01, bend), new Vector3(0.12, 0, bend * 0.8), new Vector3(0.34, 0.02, -bend * 0.6)])
    const rings = 40, sides = 12
    const g = new TubeGeometry(curve, rings, 0.055, sides), p = g.attributes.position
    const centre = new Vector3(), v = new Vector3()
    for (let i = 0; i <= rings; i++) {
        const u = i / rings
        const taper = Math.min(1, u * 9 + 0.35) * Math.pow(1 - u, 0.55)
        curve.getPointAt(u, centre)
        for (let j = 0; j <= sides; j++) {
            const k = i * (sides + 1) + j
            const wrinkle = 1 + 0.13 * Math.sin((j % sides) * 1.57 + u * 9) + 0.07 * Math.sin(u * 47 + (j % sides))
            v.fromBufferAttribute(p, k).sub(centre).multiplyScalar(taper * wrinkle).add(centre)
            p.setXYZ(k, v.x, v.y, v.z)
        }
    }
    g.computeVertexNormals()
    const group = new Group()
    group.add(new Mesh(g, new MeshStandardMaterial({ color: '#8f1710', roughness: 0.34 })))
    const stalk = new TubeGeometry(new CatmullRomCurve3([new Vector3(-0.31, 0, 0), new Vector3(-0.4, 0.02, -0.02), new Vector3(-0.47, 0.03, -0.07)]), 8, 0.012, 6)
    group.add(new Mesh(stalk, new MeshStandardMaterial({ color: '#8a7a45', roughness: 0.8 })))
    return group
}

function mapPin() {
    const profile = [new Vector2(0, 0)]
    for (let a = -0.62; a <= Math.PI / 2 + 0.001; a += 0.1) profile.push(new Vector2(0.17 * Math.cos(a), 0.42 + 0.17 * Math.sin(a)))
    profile.push(new Vector2(0, 0.59))
    const pin = new Group()
    pin.add(new Mesh(new LatheGeometry(profile, 40), new MeshStandardMaterial({ color: '#d23c35', roughness: 0.3 })))
    const eye = new Mesh(new CylinderGeometry(0.07, 0.07, 0.35, 32), new MeshStandardMaterial({ color: '#fff', roughness: 0.5 }))
    eye.rotation.x = Math.PI / 2
    eye.position.y = 0.42
    pin.add(eye)
    return pin
}

/** Something that rests on the table and leaves the picture (`to`) as the page scrolls. Positions are centres. */
interface Drifter { obj: Object3D; from: Vector3; to: Vector3; rest: V3; turn: V3 }

export async function open3d(canvas: HTMLCanvasElement, hero: HTMLElement, steps: HTMLElement, notebook: Notebook, lang: string) {
    const phoneSized = matchMedia('(max-width: 880px)').matches
    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    renderer.toneMapping = NeutralToneMapping
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFShadowMap

    const scene = new Scene()
    const pmrem = new PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = 0.6
    pmrem.dispose()
    scene.add(new AmbientLight('#fff4e0', 0.9))
    // Morning light from the upper left, warm.
    const sun = new DirectionalLight('#fff1d8', 2.6)
    sun.position.set(-3.5, 6, 2.5)
    sun.castShadow = true
    sun.shadow.mapSize.setScalar(phoneSized ? 1024 : 2048)
    sun.shadow.radius = 5
    sun.shadow.normalBias = 0.02
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 14 })
    scene.add(sun)

    const camera = new PerspectiveCamera(28, 1, 0.1, 40)
    const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const model = async (name: string) => (await gltf.loadAsync(url[`./${name}.glb`])).scene

    // Phones skip the two big props: less to download and draw.
    const [ginger, lime, onion, spoon, bowl, board, screens] = await Promise.all([
        model('food_ginger_01'), model('food_lime_01'), model('yellow_onion'), model('wooden_spoon'),
        phoneSized ? null : model('wooden_bowl_02'), phoneSized ? null : model('wooden_cutting_board'),
        new TextureLoader().loadAsync(url[`./steps-${lang}.webp`]),
        document.fonts.load('700 80px Kalam'), document.fonts.load('400 80px Kalam'),
        document.fonts.load('500 40px "Familjen Grotesk"'), document.fonts.load('700 40px "Familjen Grotesk"'),
    ])

    // --- Table: only its shadows are drawn, so the page's own paper is the table top.
    const shade = new ShadowMaterial({ color: '#2a2412', opacity: 0.3 })
    const table = new Mesh(new PlaneGeometry(30, 30), shade)
    table.rotation.x = -Math.PI / 2
    table.receiveShadow = true
    scene.add(table)

    // --- The book, and the phone it turns into: both centred in `slab`, one outline between them (see draw).
    const slab = new Group(), book = new Group()
    const coverMaterial = new MeshStandardMaterial({ color: C.pandan, roughness: 0.7 })
    const paperMaterial = new MeshStandardMaterial({ color: '#efe9d9', roughness: 0.95 })
    const pageMaterial = new MeshStandardMaterial({ map: bookPage(notebook), roughness: 0.92 })
    const cover = new Mesh(new ExtrudeGeometry(rounded(BOOK.w + 0.05, BOOK.h + 0.05, 0.03, 0.12), { depth: 0.02, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }), coverMaterial)
    const pages = new Mesh(new ExtrudeGeometry(rounded(BOOK.w, BOOK.h, 0.02, 0.1), { depth: BOOK.top - 0.045, bevelEnabled: false }), paperMaterial)
    pages.position.z = 0.035
    const page = face(rounded(BOOK.w, BOOK.h, 0.02, 0.1), BOOK.w, BOOK.h, pageMaterial)
    page.position.z = BOOK.top
    book.add(cover, pages, page)

    const body = new Mesh(
        new ExtrudeGeometry(rounded(PHONE.w - 0.04, PHONE.h - 0.04, 0.13), { depth: 0.06, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 16 }).translate(0, 0, -0.03),
        new MeshStandardMaterial({ color: C.phone, roughness: 0.35, metalness: 0.5 }),
    )
    screens.colorSpace = SRGBColorSpace
    screens.anisotropy = 8
    screens.repeat.x = 1 / 3
    const sw = PHONE.w - 0.07, sh = sw * (1688 / 780)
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
    const glassMaterial = new MeshBasicMaterial({ map: screens, alphaMap: wipe, toneMapped: false, transparent: true })
    const glass = face(rounded(sw, sh, 0.11), sw, sh, glassMaterial)
    slab.add(book, body, glass)
    scene.add(slab)
    /** Book colours, each on its way to the phone's. */
    const tints = [coverMaterial, paperMaterial, pageMaterial].map(m => ({ now: m.color, book: m.color.clone() }))
    const phoneColour = new Color(C.phone)

    // --- Things on the table
    const drifters: Drifter[] = []
    /** `size`: scale. `at`: x,z on the table (y is worked out so it rests on `floor`). */
    const put = (source: Object3D | null, size: number, at: [number, number], rest: V3, to: V3, turn: V3, floor = 0) => {
        if (!source) return
        const inner = source.clone(), obj = new Group()
        inner.scale.multiplyScalar(size)
        inner.updateMatrixWorld(true)
        inner.position.sub(new Box3().setFromObject(inner).getCenter(new Vector3()))
        obj.add(inner)
        obj.rotation.set(...rest)
        const box = new Box3().setFromObject(obj)
        drifters.push({ obj, from: new Vector3(at[0], floor - box.min.y, at[1]), to: new Vector3(...to), rest, turn })
        scene.add(obj)
    }
    const long = chilli(0.09), curled = chilli(0.17)
    const receipt = new Group()
    {
        const g = new PlaneGeometry(0.6, 1.35, 1, 32), p = g.attributes.position
        for (let i = 0; i < p.count; i++) p.setZ(i, 0.16 * Math.pow(Math.abs(p.getY(i)) / 0.675, 3))
        g.computeVertexNormals()
        receipt.add(new Mesh(g, new MeshStandardMaterial({ map: receiptPaper(notebook), roughness: 0.9, side: DoubleSide })))
    }
    const flat = -Math.PI / 2
    // Left side leaves upwards (sideways in one column, where the words are above), right side to the right:
    // nothing crosses the words or the phone's screen.
    put(board, 4.1, [-0.3, -1.66], [0, 0.1, 0], [-0.5, 5.6, -2.6], [0.5, 0.3, 0.2])
    put(onion, 5.8, [phoneSized ? 0.1 : -0.62, -1.6], [0, 0.4, 0.1], [phoneSized ? 0.9 : 0.2, 5.2, -0.8], [0.5, 2.2, 0.4], phoneSized ? 0 : 0.17)
    put(ginger, 1.3, [phoneSized ? 0.6 : 0.1, -1.58], [flat, 0, 0.9], [0.7, 5.4, -0.9], [0.7, 1.1, 0.8], phoneSized ? 0 : 0.17)
    put(spoon, 4.8, [-1.17, -0.15], [0, 0.06, 0], phoneSized ? [-4.5, 0.6, 0.2] : [-0.3, 8, -0.6], [1.2, 0.3, 0.3])
    put(lime, 6, [-1.12, 1], [0.2, 0, 1.3], phoneSized ? [-4.5, 0.6, 1.4] : [-0.45, 4.8, 0], [1.4, 0.9, 1.2])
    put(bowl, 6.4, [1.32, -0.95], [0, 0, 0], [5, 1.4, -0.6], [0.4, 0.6, -0.7])
    put(receipt, 1, [1.24, 0.6], [flat, 0, -0.2], [4.6, 1.8, 1], [0.8, -0.6, 0.5])
    put(long, 1, [0.4, 1.48], [0, 0.25, 0], [4.4, 0.4, 2], [1.1, 1.7, 0.9])
    if (!phoneSized) {
        const inBowl: V3[] = [[0.2, 0.4, 0.25], [-0.15, 1.7, 0.2], [0.1, 2.8, -0.2], [0.25, -0.7, 0.3]]
        inBowl.forEach((rest, i) => put(i % 2 ? long : curled, 0.9, [1.3 + (i % 2) * 0.06, -0.99 + i * 0.03], rest, [5 + i * 0.1, 1.8, -0.6], [0.4, 0.6, 0.4], 0.3 + i * 0.05))
    }
    // The pin stands on the saved place, leaves with the rest, and comes back for "Saved".
    const pin = mapPin()
    scene.add(pin)

    scene.traverse(o => {
        if (!(o instanceof Mesh) || o === table || o === glass) return
        o.castShadow = o !== page
        o.receiveShadow = true
    })

    // --- Scroll
    const pinned = steps.querySelector('.wrap')!, title = steps.querySelector('h2')!, list = steps.querySelector('ol')!
    const HEAD = 80 // the sticky header; the steps stop under it (5rem in Scene3D.astro)
    const target = new Vector3()
    let width = 0, height = 0
    /** Current (eased) values. rise: 0 hero, 1 phone up. step: 0-2. */
    const now = { rise: 0, step: 0, px: 0, py: 0 }
    const pointer = { x: 0, y: 0 }

    const resize = () => {
        const { clientWidth, clientHeight } = canvas
        if (clientWidth === width && clientHeight === height) return
        width = clientWidth
        height = clientHeight
        renderer.setPixelRatio(Math.min(devicePixelRatio, phoneSized ? 1.5 : 2))
        renderer.setSize(width, height, false)
        camera.aspect = width / height
    }

    const goals = () => {
        const band = steps.getBoundingClientRect()
        const through = (HEAD - band.top) / (band.height - pinned.clientHeight)
        // Whole steps, so the phone never rests halfway between two screens.
        return { rise: clamp(scrollY / (band.top + scrollY - HEAD), 0, 1), step: clamp(Math.floor(through * 3), 0, 2) }
    }

    const draw = () => {
        const { rise, step } = now
        const look = smoothstep(rise, 0, 0.9)

        // The page says where the scene sits: over the book in the hero, then beside the steps.
        const box = canvas.getBoundingClientRect(), from = hero.getBoundingClientRect(), words = list.getBoundingClientRect(), frame = pinned.getBoundingClientRect()
        const narrow = width <= 880
        // One column: the phone stands between the heading and the words. Two: beside them.
        const top = narrow ? title.getBoundingClientRect().bottom - frame.top : 0
        const bottom = narrow ? words.top - frame.top : frame.height
        const x = lerp(from.left + from.width / 2, narrow ? width / 2 : (words.right + width - words.left) / 2, look)
        // It scrolls with the hero until it reaches its place, then waits there: never up under the header.
        const place = HEAD + (top + bottom) / 2
        const y = Math.max(lerp(from.top + from.height / 2 - box.top, place, look), place)
        const unit = lerp(from.width / (narrow ? 2.5 : 2.45), ((bottom - top) * (narrow ? 0.9 : 0.84)) / PHONE.h, look)
        const distance = 9
        camera.zoom = (unit * 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * distance) / height
        camera.setViewOffset(width, height, width / 2 - x, height / 2 - y, width, height)

        const elevation = lerp(1.02, 0.13, look) + now.py * 0.05
        const around = now.px * 0.09
        target.set(0, lerp(0, 1.45, look), 0)
        camera.position.set(Math.sin(around) * Math.cos(elevation), Math.sin(elevation), Math.cos(around) * Math.cos(elevation)).multiplyScalar(distance).add(target)
        camera.lookAt(target)

        // The book stands up, squeezes to the phone's width while its page becomes the screen, then the phone's body
        // thickens around it. After that it leans a little differently at each step.
        const stand = smoothstep(rise, 0.16, 0.82), squeeze = smoothstep(rise, 0.36, 0.86)
        const lit = smoothstep(rise, 0.42, 0.68), darken = smoothstep(rise, 0.58, 0.74), harden = smoothstep(rise, 0.68, 0.92)
        const lean = (narrow ? -0.1 : -0.32) + Math.sin(step * Math.PI) * 0.3 + step * 0.08
        slab.position.y = lerp(BOOK.top / 2, 1.45, stand)
        slab.rotation.set(lerp(-Math.PI / 2, -0.04, stand), lerp(0, lean, stand), lerp(-0.016, 0, stand))
        const wide = lerp(BOOK.w / PHONE.w, 1, squeeze), tall = lerp(BOOK.h / PHONE.h, 1, squeeze)
        const thick = lerp(1, 0.4, harden), shell = lerp(0.3, 1, harden)
        // Ends just inside the phone, so the body covers it.
        book.scale.set(lerp(1, (PHONE.w * 0.97) / (BOOK.w + 0.07), squeeze), lerp(1, (PHONE.h * 0.98) / (BOOK.h + 0.07), squeeze), thick)
        book.position.z = (-BOOK.top / 2) * thick
        book.visible = harden < 1
        body.scale.set(wide, tall, shell)
        body.visible = harden > 0
        glass.scale.set(wide, tall, 1)
        glass.position.z = Math.max((BOOK.top / 2) * thick, 0.05 * shell) + 0.0015
        glass.visible = lit > 0
        wipe.offset.y = lit * 0.54
        for (const c of tints) c.now.lerpColors(c.book, phoneColour, darken)
        screens.offset.x = step / 3

        for (const d of drifters) {
            const k = smoothstep(rise, 0.02, 0.6)
            d.obj.visible = k < 1
            d.obj.position.lerpVectors(d.from, d.to, k)
            d.obj.rotation.set(d.rest[0] + d.turn[0] * k, d.rest[1] + d.turn[1] * k, d.rest[2] + d.turn[2] * k)
        }
        const lift = smoothstep(rise, 0.04, 0.6), arrive = smoothstep(step, 1.1, 2)
        pin.position.set(lerp(-0.37, lerp(1.3, narrow ? 0.62 : 0.84, arrive), lift), BOOK.top + lerp(0, lerp(4.8, narrow ? 0.5 : 1.3, arrive), lift), lerp(0.42, 0.4, lift))
        pin.rotation.set(lerp(-0.75, 0, lift), lerp(0, arrive * Math.PI * 2 - 0.3, lift), 0)
        pin.scale.setScalar(lerp(0.62, narrow ? 0.7 : 0.95, lift))
        shade.opacity = lerp(0.3, 0, smoothstep(rise, 0.02, 0.24)) // shadows go with the things that cast them
        renderer.render(scene, camera)
    }

    let frame = 0, last = 0, visible = true
    const tick = (time: number) => {
        frame = 0
        if (!visible) return
        const dt = Math.min((time - last) / 1000, 0.05)
        last = time
        const goal = { ...goals(), px: pointer.x, py: pointer.y }
        steps.dataset.step = String(goal.step)
        steps.toggleAttribute('data-up', goal.rise > 0.97)
        let moving = false
        for (const key of ['rise', 'step', 'px', 'py'] as const) {
            now[key] = damp(now[key], goal[key], key === 'px' || key === 'py' ? 4 : 9, dt)
            if (Math.abs(now[key] - goal[key]) < 0.0004) now[key] = goal[key]
            else moving = true
        }
        resize()
        draw()
        if (moving) wake()
    }
    const wake = () => { frame ||= requestAnimationFrame(tick) }

    // Draw the end once, unseen, so the phone's shaders and screens are ready before the first scroll.
    resize()
    now.rise = 1
    await renderer.compileAsync(scene, camera)
    draw()
    Object.assign(now, goals())
    draw()
    wake()
    addEventListener('scroll', wake, { passive: true })
    new ResizeObserver(wake).observe(canvas)
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake() }).observe(canvas)
    if (matchMedia('(hover: hover)').matches) {
        addEventListener('pointermove', e => {
            pointer.x = (e.clientX / innerWidth) * 2 - 1
            pointer.y = (e.clientY / innerHeight) * 2 - 1
            wake()
        }, { passive: true })
    }
}
