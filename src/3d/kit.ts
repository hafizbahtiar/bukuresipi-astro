// The site's 3D kit: one set of soft clay-style objects in the brand's colours, all built here (nothing to download),
// plus the light and the small motion helpers shared by the opening (scene.ts) and the story (story.ts, worlds.ts).
import {
    AmbientLight, Box3, BoxGeometry, type BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, CylinderGeometry,
    DirectionalLight, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, type Material, MathUtils, Mesh, MeshBasicMaterial,
    MeshStandardMaterial, NeutralToneMapping, type Object3D, Path, PCFShadowMap, PlaneGeometry, PMREMGenerator, RepeatWrapping, type Scene, Shape,
    ShapeGeometry, SphereGeometry, SplineCurve, Sprite, SpriteMaterial, SRGBColorSpace, type Texture, TorusGeometry, TubeGeometry, Vector2, Vector3,
    WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export type V3 = [number, number, number]
const { clamp } = MathUtils

export const C = {
    pandan: '#2f6b3b', leaf: '#5d9a4c', deep: '#1e4626', mist: '#eaf1e4', ink: '#1c2a20', soft: '#536054', paper: '#fffdf7', cream: '#f7efdd',
    rule: '#cfe0f1', margin: '#c43d34', red: '#d8372c', kunyit: '#f2c94c', wood: '#d79a5b', pen: '#24334f', phone: '#18211b', blue: '#3a6fb0', orange: '#d9772f',
}

// --- Motion

/** Part of a 0-1 progress, as its own 0-1. */
export const seg = (p: number, from: number, to: number) => clamp((p - from) / (to - from), 0, 1)
export const smoother = (k: number) => k * k * k * (k * (k * 6 - 15) + 10)
/** Arrives a little too far, then settles. */
export const back = (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2

/** A critically damped spring: it keeps its speed when the goal moves, so scroll ticks blend instead of jerking. */
export class Spring {
    speed = 0
    constructor(public at = 0, private stiffness = 10) {}
    /** True while still moving. */
    step(goal: number, dt: number) {
        const w = this.stiffness, gap = this.at - goal, pull = (this.speed + w * gap) * dt, fade = Math.exp(-w * dt)
        this.at = goal + (gap + pull) * fade
        this.speed = (this.speed - w * pull) * fade
        if (Math.abs(this.at - goal) > 0.0004 || Math.abs(this.speed) > 0.002) return true
        this.at = goal
        this.speed = 0
        return false
    }
}

/** Something that hops and spins when tapped. Pose the group itself; the hop happens inside it. */
export class Toy extends Group {
    private hopped = 1
    private inner = new Group()
    constructor(...parts: Object3D[]) {
        super()
        this.inner.add(...parts)
        this.add(this.inner)
    }
    hop() { if (this.hopped >= 1) this.hopped = 0 }
    /** True while still moving. */
    step(dt: number, height = 0.35) {
        if (this.hopped >= 1) return false
        this.hopped = Math.min(this.hopped + dt / 0.75, 1)
        const k = this.hopped, squash = 0.16 * Math.sin(k * Math.PI * 3) * (1 - k)
        this.inner.position.y = Math.sin(Math.PI * k) * height
        this.inner.rotation.y = smoother(k) * Math.PI * 2
        this.inner.scale.set(1 - squash / 2, 1 + squash, 1 - squash / 2)
        return true
    }
}

/** A toy resting on a table. `at`: x,z (y is worked out so it touches `floor`). `rest`: how it lies. */
export function laid(thing: Object3D, size: number, at: [number, number], rest: V3, floor = 0) {
    thing.scale.multiplyScalar(size)
    thing.updateMatrixWorld(true)
    thing.position.sub(new Box3().setFromObject(thing).getCenter(new Vector3()))
    const lying = new Group()
    lying.add(thing)
    lying.rotation.set(...rest)
    const toy = new Toy(lying)
    toy.position.set(at[0], floor - new Box3().setFromObject(toy).min.y, at[1])
    return toy
}

// --- Light

/** Warm morning light from the upper left, with a soft room around it. */
export function studio(canvas: HTMLCanvasElement, scene: Scene, reach: number, shadows: number) {
    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    renderer.toneMapping = NeutralToneMapping
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFShadowMap
    const pmrem = new PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = 0.34
    pmrem.dispose()
    scene.add(new AmbientLight('#ffeedd', 0.2))
    const sun = new DirectionalLight('#fff0d6', 3.3)
    sun.position.set(-3.5, 6, 3)
    sun.castShadow = true
    sun.shadow.mapSize.setScalar(shadows)
    sun.shadow.radius = 9
    sun.shadow.normalBias = 0.025
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 16 })
    const rim = new DirectionalLight('#cfe6ff', 0.7)
    rim.position.set(4, 3, -4)
    scene.add(sun, rim)
    return renderer
}

export function castShadows(root: Object3D) {
    root.traverse(o => {
        if (!(o instanceof Mesh) || o.userData.flat) return
        o.castShadow = true
        o.receiveShadow = true
    })
}

// --- Making things

export const clay = (color: string, roughness = 0.55) => new MeshStandardMaterial({ color, roughness })
const skin = (map: Texture, roughness = 0.55) => new MeshStandardMaterial({ map, roughness })

export function place<T extends Object3D>(o: T, position: V3, rotation: V3 = [0, 0, 0], scale = 1) {
    o.position.set(...position)
    o.rotation.set(...rotation)
    o.scale.multiplyScalar(scale)
    return o
}

export function group(...parts: Object3D[]) {
    const g = new Group()
    g.add(...parts)
    return g
}

/** Rounded rectangle centred on 0,0; `left` and `right` are the corner radii of each side. */
export function rounded(w: number, h: number, left: number, right = left) {
    const s = new Shape(), x = w / 2, y = h / 2
    s.moveTo(-x + left, -y).lineTo(x - right, -y).quadraticCurveTo(x, -y, x, -y + right)
        .lineTo(x, y - right).quadraticCurveTo(x, y, x - right, y)
        .lineTo(-x + left, y).quadraticCurveTo(-x, y, -x, y - left)
        .lineTo(-x, -y + left).quadraticCurveTo(-x, -y, -x + left, -y)
    return s
}

/** A flat rounded face whose texture fills it edge to edge. */
export function face(shape: Shape, w: number, h: number, material: Material) {
    const g = new ShapeGeometry(shape, 12), p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
    const mesh = new Mesh(g, material)
    mesh.userData.flat = true
    return mesh
}

/** A shape with thickness and soft edges, centred on its own middle; `depth` includes the edges. */
export function solid(shape: Shape, depth: number, material: Material, edge = 0.02) {
    return new Mesh(new ExtrudeGeometry(shape, {
        depth: depth - edge * 2, bevelSize: edge, bevelThickness: edge, bevelOffset: -edge, bevelSegments: 4, curveSegments: 14,
    }).translate(0, 0, edge - depth / 2), material)
}

export function drawn(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    draw(canvas.getContext('2d')!)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    return texture
}

export const sans = (c: CanvasRenderingContext2D, size: number, weight = 700) => { c.font = `${weight} ${size}px "Familjen Grotesk", sans-serif` }
export const hand = (c: CanvasRenderingContext2D, size: number, weight = 700) => { c.font = `${weight} ${size}px Kalam, cursive` }
/** Every font the textures use; wait for it before drawing. */
export const fonts = () => Promise.all(['700 80px Kalam', '400 80px Kalam', '500 40px "Familjen Grotesk"', '700 40px "Familjen Grotesk"'].map(f => document.fonts.load(f)))

/** Turned on a wheel: a smooth profile of [radius, height]. `lobes` pushes it in and out around the middle. */
export function turned(profile: [number, number][], material: Material, lobes = 0, depth = 0, around = 48) {
    const points = new SplineCurve(profile.map(([x, y]) => new Vector2(x, y))).getPoints(36)
    for (const p of points) p.x = Math.max(p.x, 0)
    const g = new LatheGeometry(points, around)
    if (lobes) {
        const p = g.attributes.position, rows = points.length
        for (let i = 0; i < p.count; i++) {
            const turn = (Math.floor(i / rows) / around) * Math.PI * 2, k = 1 - depth * (1 - Math.abs(Math.cos((turn * lobes) / 2)))
            p.setX(i, p.getX(i) * k)
            p.setZ(i, p.getZ(i) * k)
        }
        g.computeVertexNormals()
        // The first and last column are the same place: one normal, no seam.
        const n = g.attributes.normal, a = new Vector3(), b = new Vector3()
        for (let j = 0; j < rows; j++) {
            const end = around * rows + j
            a.fromBufferAttribute(n, j).add(b.fromBufferAttribute(n, end)).normalize()
            n.setXYZ(j, a.x, a.y, a.z)
            n.setXYZ(end, a.x, a.y, a.z)
        }
    }
    return new Mesh(g, material)
}

/** A bent tube whose thickness follows `taper` (0-1 along it). */
export function bent(points: V3[], radius: number, material: Material, taper: (u: number) => number = () => 1, rings = 40, sides = 16) {
    const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)))
    const g: BufferGeometry = new TubeGeometry(curve, rings, radius, sides), p = g.attributes.position, centre = new Vector3(), v = new Vector3()
    for (let i = 0; i <= rings; i++) {
        curve.getPointAt(i / rings, centre)
        for (let j = 0; j <= sides; j++) {
            const k = i * (sides + 1) + j
            v.fromBufferAttribute(p, k).sub(centre).multiplyScalar(taper(i / rings)).add(centre)
            p.setXYZ(k, v.x, v.y, v.z)
        }
    }
    return new Mesh(g, material)
}

export const ball = (r: number, material: Material, scale: V3 = [1, 1, 1]) => {
    const m = new Mesh(new SphereGeometry(r, 32, 24), material)
    m.scale.set(...scale)
    return m
}
export const disc = (r: number, h: number, material: Material) => new Mesh(new CylinderGeometry(r, r, h, 40), material)

const woodGrain = (light: string, dark: string) => {
    const t = drawn(512, 256, c => {
        c.fillStyle = light
        c.fillRect(0, 0, 512, 256)
        c.strokeStyle = dark
        for (let i = 0; i < 15; i++) {
            c.globalAlpha = 0.12 + (i % 4) * 0.07
            c.lineWidth = 2 + (i % 3) * 2
            c.beginPath()
            for (let x = 0; x <= 512; x += 16) c.lineTo(x, 9 + i * 17 + Math.sin((x / 512) * Math.PI * 2 + i * 0.8) * (4 + (i % 5) * 2))
            c.stroke()
        }
    })
    t.wrapS = t.wrapT = RepeatWrapping
    return t
}

// --- Kitchen

export function shallot() {
    const stripes = drawn(512, 64, c => {
        c.fillStyle = '#a63a63'
        c.fillRect(0, 0, 512, 64)
        for (let x = 0, i = 0; x < 512; x += 16, i++) {
            c.fillStyle = i % 2 ? 'rgba(255,214,222,.3)' : 'rgba(92,20,56,.22)'
            c.fillRect(x, 0, 4 + (i % 3) * 2, 64)
        }
    })
    return group(
        turned([[0, 0], [0.1, 0.005], [0.21, 0.08], [0.25, 0.2], [0.2, 0.33], [0.09, 0.42], [0.04, 0.52], [0.022, 0.62], [0, 0.63]], skin(stripes, 0.32)),
        place(disc(0.05, 0.03, clay('#efe0c4', 0.9)), [0, 0.0, 0]),
    )
}

export const garlic = () => turned([[0, 0], [0.12, 0], [0.25, 0.07], [0.28, 0.17], [0.2, 0.28], [0.08, 0.35], [0.045, 0.46], [0.04, 0.55], [0, 0.55]], clay('#f8f0e3', 0.5), 7, 0.14, 84)

export function tomato() {
    const fruit = turned([[0, 0.02], [0.12, 0], [0.27, 0.09], [0.32, 0.23], [0.26, 0.38], [0.12, 0.44], [0, 0.4]], clay(C.red, 0.24), 5, 0.06, 80)
    const top = new Group(), green = clay(C.leaf, 0.6)
    for (let i = 0; i < 5; i++) {
        const leaf = place(ball(0.1, green, [1, 0.22, 0.42]), [0.09, 0, 0])
        const arm = group(leaf)
        arm.rotation.set(0, (i / 5) * Math.PI * 2, -0.12)
        top.add(arm)
    }
    top.add(bent([[0, 0, 0], [0.01, 0.06, 0], [0.04, 0.12, 0.01]], 0.022, green, undefined, 8, 10))
    top.position.y = 0.43
    return group(fruit, top)
}

const LIME: [number, number][] = [[0, 0], [0.05, 0.01], [0.17, 0.07], [0.245, 0.2], [0.25, 0.27]]
export function halfLime() {
    const cut = drawn(256, 256, c => {
        const ring = (r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.arc(128, 128, r, 0, 7); c.fill() }
        ring(180, '#5f9a33')
        ring(120, '#f1f4d6')
        c.fillStyle = '#b9d768'
        for (let i = 0; i < 9; i++) {
            const a = (i / 9) * Math.PI * 2, b = a + (Math.PI * 2) / 9 - 0.1
            c.beginPath()
            c.moveTo(128 + Math.cos((a + b) / 2) * 12, 128 + Math.sin((a + b) / 2) * 12)
            c.arc(128, 128, 104, a, b)
            c.fill()
        }
    })
    const slice = new Mesh(new CircleGeometry(0.25, 48), skin(cut, 0.3))
    return group(turned(LIME, clay('#6fae3a', 0.4)), place(slice, [0, 0.271, 0], [-Math.PI / 2, 0, 0]))
}
export const lime = () => turned([...LIME.slice(0, 4), [0.26, 0.3], [0.245, 0.4], [0.17, 0.53], [0.05, 0.59], [0, 0.6]], clay('#6fae3a', 0.38))

export function chilli(bend = 0.12) {
    const green = clay(C.leaf, 0.5)
    return group(
        bent([[-0.34, 0, 0], [-0.1, 0.01, bend], [0.14, 0, bend * 0.8], [0.38, 0.02, -bend * 0.7]], 0.07, clay(C.red, 0.2), u => Math.min(1, 0.72 + u * 3) * Math.pow(Math.max(1 - u, 0), 0.5)),
        place(ball(0.058, green, [0.7, 1, 1]), [-0.345, 0, 0]),
        bent([[-0.35, 0, 0], [-0.43, 0.02, -0.03], [-0.49, 0.05, -0.09]], 0.019, green, undefined, 10, 10),
    )
}

export function drumstick() {
    const bone = clay('#fbf1dc', 0.5)
    return group(
        turned([[0, 0], [0.12, 0.02], [0.2, 0.13], [0.185, 0.27], [0.09, 0.42], [0.05, 0.5], [0, 0.51]], clay('#b9481f', 0.28)),
        place(new Mesh(new CapsuleGeometry(0.032, 0.18, 6, 14), bone), [0, 0.56, 0]),
        place(ball(0.05, bone), [-0.03, 0.68, 0]), place(ball(0.05, bone), [0.03, 0.68, 0]),
    )
}

/** A flowered bowl of `soup` with `food` on top. */
function bowl(soup: string, ...food: Object3D[]) {
    const pattern = drawn(1024, 128, c => {
        c.fillStyle = '#fffaf0'
        c.fillRect(0, 0, 1024, 128)
        for (let x = 64; x < 1024; x += 128) {
            c.fillStyle = C.leaf
            for (const side of [-1, 1]) { c.beginPath(); c.ellipse(x + side * 34, 62, 20, 9, side * 0.5, 0, 7); c.fill() }
            c.fillStyle = C.red
            for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; c.beginPath(); c.arc(x + Math.cos(a) * 12, 62 + Math.sin(a) * 12, 9, 0, 7); c.fill() }
            c.fillStyle = C.kunyit
            c.beginPath(); c.arc(x, 62, 7, 0, 7); c.fill()
        }
    })
    const white = clay('#fffaf0', 0.25)
    white.side = DoubleSide
    return group(
        turned([[0.24, 0], [0.26, 0.05], [0.42, 0.14], [0.55, 0.3], [0.6, 0.44]], skin(pattern, 0.25), 0, 0, 64),
        turned([[0.6, 0.44], [0.55, 0.43], [0.48, 0.3], [0.3, 0.16], [0, 0.12]], white, 0, 0, 64),
        place(new Mesh(new TorusGeometry(0.585, 0.025, 12, 64), clay(C.pandan, 0.3)), [0, 0.445, 0], [Math.PI / 2, 0, 0]),
        place(ball(0.53, clay(soup, 0.16), [1, 0.16, 1]), [0, 0.35, 0]),
        ...food,
    )
}
const herb = (x: number, z: number, turn: number) => place(ball(0.09, clay(C.leaf, 0.5), [1, 0.14, 0.5]), [x, 0.44, z], [0.1, turn, 0.1])
const halfEgg = () => group(ball(0.13, clay('#fffdf6', 0.35), [1, 0.5, 0.78]), place(ball(0.066, clay('#f3a51f', 0.35), [1, 0.45, 1]), [0, 0.047, 0]))

/** Ayam masak merah. */
export const dish = () => bowl('#c93a1c',
    place(drumstick(), [-0.14, 0.42, 0.1], [0.2, 0.4, -1.25], 0.86),
    place(drumstick(), [0.02, 0.45, -0.12], [-0.35, 0.3, 1.2], 0.86),
    herb(0.28, 0.2, 0.4), herb(0.2, 0.32, 1.4), herb(-0.3, -0.18, 2.2),
)

/** `plain`: before the chilli and the lime. */
export function laksa(plain = false) {
    const noodle = clay('#fbe9b8', 0.4)
    const strands = [[0, 0.02, 0.3], [0.05, -0.03, 0.23], [-0.06, 0.04, 0.2], [0.02, 0.06, 0.13], [-0.03, -0.05, 0.27]].map(([x, z, r], i) =>
        place(new Mesh(new TorusGeometry(r, 0.021, 8, 40), noodle), [x, 0.42 + i * 0.008, z], [Math.PI / 2 + (i - 2) * 0.05, 0, 0]))
    return bowl('#e2742a', ...strands,
        place(halfEgg(), [-0.2, 0.47, 0.12], [0.12, 0.5, 0.1]), place(halfEgg(), [-0.02, 0.48, 0.26], [0.2, -0.4, 0]),
        ...(plain ? [] : [place(halfLime(), [0.26, 0.4, 0.08], [0.3, 0, -0.2], 0.52), place(chilli(0.1), [0.08, 0.5, -0.2], [0, 0.5, 0], 0.55)]),
        herb(-0.22, -0.16, 0.8), herb(-0.1, -0.24, 2),
    )
}

export function nasiLemak() {
    const plate = clay('#fffaf0', 0.28)
    plate.side = DoubleSide
    const cucumber = (x: number, z: number) => group(place(disc(0.09, 0.03, clay('#4f9440', 0.4)), [x, 0.1, z], [0.25, 0, 0]), place(disc(0.076, 0.034, clay('#dcefb5', 0.4)), [x, 0.101, z], [0.25, 0, 0]))
    const nuts = [[-0.36, -0.05], [-0.3, -0.14], [-0.38, -0.18], [-0.27, -0.23], [-0.2, -0.29]].map(([x, z], i) => place(ball(0.032, clay('#c98a4b', 0.5), [1.25, 0.9, 0.9]), [x, 0.09, z], [0, i, 0]))
    return group(
        turned([[0, 0.02], [0.3, 0], [0.48, 0.03], [0.62, 0.1]], plate, 0, 0, 64),
        place(new Mesh(new TorusGeometry(0.615, 0.018, 10, 64), clay(C.blue, 0.3)), [0, 0.1, 0], [Math.PI / 2, 0, 0]),
        place(ball(0.44, clay('#3f8a45', 0.5), [1, 0.05, 0.86]), [0, 0.045, 0], [0, 0.4, 0]),
        place(ball(0.25, clay('#fffef8', 0.75), [1, 0.86, 1]), [0.02, 0.12, -0.06]),
        place(ball(0.15, clay('#b32a18', 0.2), [1, 0.5, 0.8]), [0.3, 0.1, 0.1]),
        place(halfEgg(), [-0.05, 0.13, 0.3], [0.35, 0.2, 0]), cucumber(-0.32, 0.14), cucumber(-0.24, 0.24), ...nuts,
    )
}

/** An enamel pot and its lid, so the lid can lift. */
export function pot() {
    const enamel = clay(C.margin, 0.22), inside = clay('#fffaf0', 0.3), steel = clay('#e9efe9', 0.2)
    enamel.side = inside.side = DoubleSide
    const body = group(
        turned([[0, 0], [0.4, 0], [0.47, 0.06], [0.49, 0.3], [0.49, 0.5]], enamel, 0, 0, 56),
        turned([[0.475, 0.5], [0.47, 0.3], [0.44, 0.08], [0, 0.05]], inside, 0, 0, 56),
        place(new Mesh(new TorusGeometry(0.485, 0.02, 10, 56), steel), [0, 0.5, 0], [Math.PI / 2, 0, 0]),
    )
    for (const side of [-1, 1]) body.add(place(new Mesh(new TorusGeometry(0.09, 0.026, 10, 24, Math.PI), clay(C.ink, 0.5)), [side * 0.48, 0.36, 0], [Math.PI / 2, 0, side * -Math.PI / 2]))
    const lid = group(turned([[0.49, 0], [0.46, 0.05], [0.28, 0.12], [0, 0.15]], enamel, 0, 0, 56), place(ball(0.06, clay(C.ink, 0.5)), [0, 0.2, 0]))
    return { body, lid }
}

export const jar = (fill: string) => group(
    turned([[0, 0], [0.13, 0], [0.15, 0.03], [0.15, 0.2], [0.115, 0.27]], clay(fill, 0.25), 0, 0, 36),
    place(disc(0.115, 0.07, clay('#8a5a35', 0.6)), [0, 0.3, 0]),
    place(disc(0.153, 0.09, clay('#fffaf0', 0.7)), [0, 0.13, 0]),
)

export function spoon() {
    const wood = skin(woodGrain('#d79a5b', '#8f5424'), 0.6)
    const scoop = new Mesh(new SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), wood)
    scoop.scale.set(1, 0.5, 1.35)
    const hollow = place(new Mesh(new SphereGeometry(0.17, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), clay('#b5763c', 0.7)), [0, 0.001, 0])
    hollow.scale.set(1, 0.36, 1.37)
    hollow.material.side = DoubleSide
    const rim = place(new Mesh(new TorusGeometry(0.185, 0.02, 10, 48), wood), [0, 0, 0], [Math.PI / 2, 0, 0])
    rim.scale.set(1, 1.36, 1)
    return group(scoop, hollow, rim, bent([[0, -0.01, -0.24], [0, 0.03, -0.6], [0, 0.03, -1.05], [0, 0.04, -1.42]], 0.055, wood, u => 0.72 + 0.42 * u * u - 0.9 * Math.max(0, u - 0.94) * 8, 40, 16))
}

export function board() {
    const shape = rounded(1.95, 0.98, 0.16)
    shape.holes.push(new Path().absarc(0.82, 0, 0.075, 0, Math.PI * 2, true))
    const slab = solid(shape, 0.11, skin(woodGrain('#e3ae72', '#a4652f'), 0.6), 0.035)
    return group(place(slab, [0, 0.055, 0], [-Math.PI / 2, 0, 0]))
}

export function pencil() {
    const six = (r1: number, r2: number, h: number, m: Material, n = 6) => new Mesh(new CylinderGeometry(r1, r2, h, n), m)
    const paint = clay(C.kunyit, 0.35)
    paint.flatShading = true
    return group(
        six(0.045, 0.045, 0.95, paint),
        place(six(0.045, 0.012, 0.13, clay('#ecc99a', 0.8), 24), [0, -0.54, 0]),
        place(six(0.013, 0.001, 0.035, clay(C.ink), 16), [0, -0.62, 0]),
        place(six(0.047, 0.047, 0.07, clay('#b9c4bd', 0.25), 24), [0, 0.505, 0]),
        place(new Mesh(new CapsuleGeometry(0.043, 0.05, 6, 20), clay('#e88f8a', 0.8)), [0, 0.56, 0]),
    )
}

/** A map pin. `badge`: a colour and an initial in place of the white eye. */
export function mapPin(color = C.red, badge?: string) {
    const profile = [new Vector2(0, 0)]
    for (let a = -0.62; a <= Math.PI / 2 + 0.001; a += 0.08) profile.push(new Vector2(0.17 * Math.cos(a), 0.42 + 0.17 * Math.sin(a)))
    profile.push(new Vector2(0, 0.59))
    const pin = group(new Mesh(new LatheGeometry(profile, 44), clay(color, 0.22)))
    const eye = badge
        ? skin(drawn(128, 128, c => {
            c.fillStyle = '#fff'
            c.fillRect(0, 0, 128, 128)
            c.fillStyle = color
            sans(c, 96)
            c.textAlign = 'center'
            c.fillText(badge, 64, 98)
        }), 0.5)
        : clay('#fff', 0.5)
    const r = badge ? 0.115 : 0.072
    pin.add(place(disc(r, 0.34, clay('#fff', 0.5)), [0, 0.42, 0], [Math.PI / 2, 0, 0]))
    if (badge) pin.add(place(new Mesh(new CircleGeometry(r, 40), eye), [0, 0.42, 0.171]))
    return pin
}

/** A till receipt with a torn end, curling at both ends. The texture is 400 by 900. */
export function receipt(map: Texture) {
    const g = new PlaneGeometry(0.6, 1.35, 24, 40), p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
        const y = p.getY(i)
        p.setZ(i, 0.15 * Math.pow(Math.abs(y) / 0.675, 3))
        if (y < -0.67) p.setY(i, y - (i % 2 ? 0.03 : 0))
    }
    g.computeVertexNormals()
    return new Mesh(g, new MeshStandardMaterial({ map, roughness: 0.85, side: DoubleSide }))
}

export const PHONE = { w: 1.02, h: 2.12, screen: { w: 0.95, h: 0.95 * (1688 / 780) } }

/** The phone's shell without its screen, facing +z, 0.1 thick. */
export function phoneBody() {
    const frame = new MeshStandardMaterial({ color: '#2b3a30', roughness: 0.25, metalness: 0.75 })
    return group(
        solid(rounded(PHONE.w, PHONE.h, 0.15), 0.1, frame, 0.022),
        place(new Mesh(new CapsuleGeometry(0.014, 0.2, 4, 10), frame), [PHONE.w / 2 + 0.003, 0.32, 0]),
        place(new Mesh(new CapsuleGeometry(0.014, 0.34, 4, 10), frame), [PHONE.w / 2 + 0.003, 0.66, 0]),
        place(face(rounded(PHONE.w - 0.03, PHONE.h - 0.03, 0.135), 1, 1, new MeshBasicMaterial({ color: '#0c100d' })), [0, 0, 0.0505]),
    )
}

/** Light sliding over glass: move `map.offset.x` with the turn of the phone. */
export function glare() {
    const map = drawn(256, 256, c => {
        const g = c.createLinearGradient(0, 40, 256, 216)
        g.addColorStop(0.36, 'rgba(255,255,255,0)')
        g.addColorStop(0.42, 'rgba(255,255,255,.2)')
        g.addColorStop(0.5, 'rgba(255,255,255,.07)')
        g.addColorStop(0.56, 'rgba(255,255,255,.17)')
        g.addColorStop(0.6, 'rgba(255,255,255,0)')
        c.fillStyle = g
        c.fillRect(0, 0, 256, 256)
    })
    const material = new MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })
    const { w, h } = PHONE.screen
    return Object.assign(face(rounded(w, h, 0.11), w, h, material), { renderOrder: 2 })
}

// --- Town and people

export function shop(wall: string, stripe: string, sign: string) {
    const name = drawn(256, 96, c => {
        c.fillStyle = '#fffaf0'
        c.fillRect(0, 0, 256, 96)
        c.fillStyle = stripe
        sans(c, 66)
        c.textAlign = 'center'
        c.fillText(sign, 128, 71, 236)
    })
    const awning = drawn(256, 32, c => {
        for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fffaf0' : stripe; c.fillRect(i * 32, 0, 32, 32) }
    })
    const cloth = new PlaneGeometry(0.62, 0.24, 1, 8), p = cloth.attributes.position
    for (let i = 0; i < p.count; i++) { const k = 0.5 - p.getY(i) / 0.24; p.setZ(i, k * 0.2); p.setY(i, -k * k * 0.12) }
    cloth.computeVertexNormals()
    const dark = clay('#4a3a2c', 0.8)
    return group(
        place(solid(rounded(0.6, 0.62, 0.03), 0.5, clay(wall), 0.02), [0, 0.31, 0]),
        place(solid(rounded(0.68, 0.09, 0.03), 0.58, clay(stripe), 0.02), [0, 0.655, 0]),
        place(solid(rounded(0.46, 0.2, 0.03), 0.05, clay('#fffaf0'), 0.012), [0, 0.79, 0.25]),
        place(face(rounded(0.42, 0.16, 0.02), 0.42, 0.16, new MeshStandardMaterial({ map: name, roughness: 0.7 })), [0, 0.79, 0.277]),
        place(new Mesh(cloth, new MeshStandardMaterial({ map: awning, roughness: 0.7, side: DoubleSide })), [0, 0.5, 0.25]),
        place(solid(rounded(0.16, 0.3, 0.02), 0.02, dark, 0.004), [-0.14, 0.17, 0.252]),
        place(solid(rounded(0.2, 0.16, 0.02), 0.02, clay('#bfe0ea', 0.2), 0.004), [0.13, 0.22, 0.252]),
    )
}

export function tree(size = 1) {
    const green = clay('#4d8f45', 0.75)
    return place(group(
        place(new Mesh(new CylinderGeometry(0.035, 0.05, 0.22, 12), clay('#8a5a35', 0.8)), [0, 0.11, 0]),
        place(ball(0.19, green, [1, 0.95, 1]), [0, 0.35, 0]), place(ball(0.13, green), [0.1, 0.5, 0.02]), place(ball(0.12, green), [-0.09, 0.47, 0.05]),
    ), [0, 0, 0], [0, 0, 0], size)
}

/** A peg person. `scarf` wears a tudung, the others have hair. */
export function person(color: string, look: 'scarf' | 'short' | 'cap', size = 1) {
    const face = clay('#e3a878', 0.6), eye = clay('#2a1c14', 0.4), hair = clay('#2b1f1a', 0.6), cheek = clay('#e08a72', 0.7)
    const body = turned([[0, 0], [0.22, 0.0], [0.25, 0.06], [0.2, 0.3], [0.12, 0.5], [0, 0.55]], clay(color, 0.5))
    const g = group(body, place(ball(0.175, face), [0, 0.66, 0]))
    for (const x of [-0.06, 0.06]) {
        g.add(place(ball(0.018, eye), [x, 0.675, 0.166]))
        g.add(place(ball(0.026, cheek, [1, 0.6, 0.4]), [x * 1.75, 0.63, 0.14]))
    }
    g.add(place(new Mesh(new TorusGeometry(0.035, 0.007, 8, 16, Math.PI), eye), [0, 0.635, 0.168], [0, 0, Math.PI]))
    if (look === 'scarf') {
        // Tudung: the face looks out of a round hood, and the cloth falls over the shoulders.
        const cloth = clay('#fbeedb', 0.75)
        g.add(place(ball(0.2, cloth), [0, 0.675, -0.045]), turned([[0.2, 0.33], [0.24, 0.34], [0.215, 0.45], [0.14, 0.55], [0, 0.58]], cloth))
    } else {
        const top = new Mesh(new SphereGeometry(0.187, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.48), hair)
        g.add(place(top, [0, 0.675, -0.012], [-0.38, 0, 0]))
        if (look === 'cap') g.add(place(new Mesh(new CylinderGeometry(0.15, 0.165, 0.14, 32), clay('#1d2430', 0.7)), [0, 0.83, -0.02], [-0.1, 0, 0]))
    }
    return place(g, [0, 0, 0], [0, 0, 0], size)
}

// --- Bits for the story

export function medal(color: string, metal = 0.6) {
    const gold = new MeshStandardMaterial({ color, roughness: 0.22, metalness: metal })
    const star = new Shape()
    for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.062 : 0.13
        star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
    }
    const g = group(
        place(new Mesh(new CylinderGeometry(0.24, 0.24, 0.05, 48), gold), [0, 0, 0], [Math.PI / 2, 0, 0]),
        new Mesh(new TorusGeometry(0.235, 0.034, 14, 56), gold),
        place(solid(star, 0.06, clay('#fffaf0', 0.35), 0.012), [0, 0, 0.03]),
    )
    for (const side of [-1, 1]) g.add(place(solid(rounded(0.11, 0.26, 0.01), 0.025, clay(side < 0 ? C.pandan : C.margin), 0.006), [side * 0.08, 0.31, -0.02], [0, 0, side * -0.32]))
    return g
}

export function basket() {
    const weave = drawn(512, 128, c => {
        c.fillStyle = '#b87a3e'
        c.fillRect(0, 0, 512, 128)
        for (let y = 0; y < 8; y++) for (let x = 0; x < 32; x++) {
            c.fillStyle = (x + y) % 2 ? '#dba463' : '#c98f50'
            c.beginPath()
            c.roundRect(x * 16 + 1, y * 16 + 2, 14, 12, 5)
            c.fill()
        }
    })
    const straw = skin(weave, 0.8)
    straw.side = DoubleSide
    const rim = clay('#c98f50', 0.75)
    return group(
        turned([[0.001, 0.015], [0.36, 0.01], [0.42, 0.04], [0.48, 0.24], [0.54, 0.46]], straw, 0, 0, 56),
        place(new Mesh(new TorusGeometry(0.54, 0.035, 12, 56), rim), [0, 0.46, 0], [Math.PI / 2, 0, 0]),
        place(new Mesh(new TorusGeometry(0.53, 0.03, 12, 48, Math.PI), rim), [0, 0.46, 0]),
    )
}

export function tick(size = 1) {
    const s = new Shape().moveTo(-0.075, 0.005).lineTo(-0.045, 0.035).lineTo(-0.018, 0.008).lineTo(0.05, 0.075).lineTo(0.08, 0.045).lineTo(-0.018, -0.052)
    return place(group(
        place(disc(0.13, 0.05, clay('#3f8a4d', 0.35)), [0, 0, 0], [Math.PI / 2, 0, 0]),
        place(solid(s, 0.03, clay('#fff', 0.4), 0.006), [0, 0, 0.034]),
    ), [0, 0, 0], [0, 0, 0], size)
}

/** A rounded label that always faces the visitor. `height` is in world units. */
export function label(text: string, height: number, background = C.ink, color = '#fff') {
    const probe = document.createElement('canvas').getContext('2d')!
    sans(probe, 64)
    const w = Math.ceil(probe.measureText(text).width) + 64
    const map = drawn(w, 104, c => {
        c.fillStyle = background
        c.beginPath()
        c.roundRect(2, 2, w - 4, 100, 50)
        c.fill()
        c.fillStyle = color
        sans(c, 64)
        c.fillText(text, 32, 74)
    })
    const sprite = new Sprite(new SpriteMaterial({ map, toneMapped: false, depthTest: false }))
    sprite.renderOrder = 5
    sprite.userData.size = [(height * w) / 104, height]
    sprite.scale.set((height * w) / 104, height, 1)
    return sprite
}

export const box = (w: number, h: number, d: number, material: Material) => new Mesh(new BoxGeometry(w, h, d), material)
