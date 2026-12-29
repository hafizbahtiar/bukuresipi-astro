// The end of the page, back where it began: the phone turns into the exercise book again, the ingredients jump out of its
// recipe, the cover closes and the red thread ties it shut. The scroll turns phone to book; the rest plays by itself.
import {
    CatmullRomCurve3, Group, MathUtils, Mesh, MeshStandardMaterial, type Object3D, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, ShadowMaterial, TubeGeometry,
    Vector2, Vector3,
} from 'three'
import { appScreens, BOOK, type Notebook, openBook } from './book'
import {
    back, ball, bent, board, C, castShadows, chilli, clay, dish, drawn, face, fonts, garlic, group, halfLime, hand, laid, lime, place, rounded, seg, shallot,
    smoother, solid, spoon, Spring, studio, tomato, Toy, type V3,
} from './kit'

const { clamp, lerp, smoothstep } = MathUtils
const HEAD = 80 // the sticky header (5rem in Ending.astro)
const PLAY = 3.4 // seconds from the open recipe to the bow
const LIFT = 0.9 // the book waits this far above the table until its cover is round
const TOP = BOOK.top + 0.055 // the closed cover's face

/** The front cover, hinged at the spine: k 0 folded round behind the book, 1 closed. */
function frontCover() {
    const title = drawn(760, 420, c => {
        c.fillStyle = C.paper
        c.fillRect(0, 0, 760, 420)
        c.strokeStyle = C.margin
        c.lineWidth = 7
        c.strokeRect(24, 24, 712, 372)
        c.fillStyle = C.deep
        c.textAlign = 'center'
        hand(c, 132)
        c.fillText('Bukuresipi', 380, 212, 660)
        c.fillStyle = C.rule
        for (const y of [276, 338]) c.fillRect(90, y, 580, 6)
    })
    const lid = group(
        solid(rounded(BOOK.w + 0.1, BOOK.h + 0.1, 0.04, 0.14), 0.045, clay(C.pandan, 0.5), 0.018),
        place(face(rounded(1.06, 0.586, 0.05), 1.06, 0.586, new MeshStandardMaterial({ map: title, roughness: 0.85 })), [-0.16, 0.42, 0.025]),
    )
    const hinge = group(lid)
    hinge.position.set(-BOOK.w / 2, 0, TOP / 2)
    return {
        hinge,
        turn(k: number) {
            hinge.visible = k > 0.02
            hinge.rotation.y = k * Math.PI * 2
            lid.position.set(BOOK.w / 2, 0, (k - 0.5) * (TOP - 0.02))
        },
    }
}

/** Once round the book each way, and a bow where the two cross. */
function thread() {
    const red = clay(C.red, 0.4), X = 0.56, Y = -0.4, w = BOOK.w / 2 + 0.09, h = BOOK.h / 2 + 0.08, up = TOP + 0.02, low = -0.03
    /** Straight runs with tight corners. */
    const path = (points: V3[]) => {
        const all: Vector3[] = []
        points.forEach((p, i) => {
            const a = new Vector3(...p), b = points[i + 1] && new Vector3(...points[i + 1])
            all.push(a)
            if (b) for (const k of [0.04, 0.5, 0.96]) all.push(a.clone().lerp(b, k))
        })
        return new TubeGeometry(new CatmullRomCurve3(all, false, 'centripetal'), 260, 0.024, 8)
    }
    const tube = path([[X, Y, up], [X, h, up], [X, h, low], [X, -h, low], [X, -h, up], [X, Y, up], [w, Y, up], [w, Y, low], [-w - 0.03, Y, low], [-w - 0.03, Y, up], [X, Y, up]])
    const wrap = new Mesh(tube, red), bow = new Group()
    for (const side of [-1, 1]) {
        bow.add(
            bent([[0, 0, 0], [side * 0.16, 0.13, 0.05], [side * 0.36, 0.17, 0.05], [side * 0.4, 0.04, 0.04], [side * 0.2, 0, 0.05], [0, 0, 0.01]], 0.026, red, undefined, 48, 10),
            bent([[0, 0, 0], [side * 0.08, -0.14, 0.03], [side * 0.13, -0.28, 0.01], [side * 0.24, -0.4, 0.01]], 0.026, red, undefined, 28, 10),
        )
    }
    bow.add(ball(0.058, red, [1.1, 1, 0.8]))
    bow.position.set(X, Y, up + 0.015)
    return {
        parts: [wrap, bow],
        tie(k: number) {
            const run = smoother(seg(k, 0, 0.72)), knot = seg(k, 0.68, 1)
            wrap.visible = run > 0
            tube.setDrawRange(0, Math.round(run * 260) * 48) // 8 sides, 6 indices each
            bow.visible = knot > 0
            bow.scale.setScalar(Math.max(back(knot), 0.001))
        },
    }
}

export async function openEnding(section: HTMLElement, notebook: Notebook, lang: string) {
    const canvas = section.querySelector('canvas')!, page = section.querySelector<HTMLElement>('.page')!, room = section.querySelector<HTMLElement>('.room')!
    const narrow = matchMedia('(max-width: 880px) and (orientation: portrait)')
    const scene = new Scene()
    const renderer = studio(canvas, scene, 3.4, narrow.matches ? 1024 : 2048)
    const camera = new PerspectiveCamera(28, 1, 0.1, 40)
    const [screens] = await Promise.all([appScreens(lang), fonts()])

    const shade = new ShadowMaterial({ color: '#5a3d00', opacity: 0.3 })
    const table = place(new Mesh(new PlaneGeometry(30, 30), shade), [0, 0, 0], [-Math.PI / 2, 0, 0])
    table.receiveShadow = true
    const bookPhone = openBook(notebook, screens), cover = frontCover(), tied = thread()
    bookPhone.book.add(cover.hinge, ...tied.parts)
    scene.add(table, bookPhone.slab)

    // The same things in the same places as at the top of the page.
    const toys = [
        laid(board(), 0.98, [-0.32, -1.72], [0, 0.07, 0]),
        laid(shallot(), 0.84, [-0.92, -1.72], [0, 0, 0.12], 0.11),
        laid(garlic(), 0.76, [-0.36, -1.66], [0, 0.4, -0.08], 0.11),
        laid(tomato(), 0.86, [0.28, -1.76], [0, 0.5, 0], 0.11),
        laid(dish(), 0.8, [1.5, -0.98], [0, 0.4, 0]),
        laid(spoon(), 0.86, [-1.27, -0.25], [0.02, 0.06, 0]),
        laid(lime(), 0.62, [1.42, 0.2], [1.4, 0, 0.7]),
        laid(halfLime(), 0.86, [1.3, 0.78], [0.25, 0.4, 0.12]),
        laid(chilli(0.13), 0.98, [-1.42, 1.02], [0, 1.2, 0]),
    ]
    const homes = toys.map(toy => toy.position.clone())
    scene.add(...toys)
    castShadows(scene)
    table.castShadow = false

    /** Springs. rise: 1 phone, 0 book. px: the pointer. */
    const rise = new Spring(1, 9), px = new Spring(0, 5), py = new Spring(0, 5), pointer = { x: 0, y: 0 }
    const target = new Vector3(), from = new Vector3()
    let shut = 0, width = 0, height = 0, x = 0, y = 0, wide = 1, high = 1, frame = 0, last = 0, visible = false

    const measure = () => {
        width = canvas.clientWidth
        height = canvas.clientHeight
        renderer.setPixelRatio(Math.min(devicePixelRatio, narrow.matches ? 1.5 : 2))
        renderer.setSize(width, height, false)
        camera.aspect = width / height
        const top = page.getBoundingClientRect().top, box = room.getBoundingClientRect(), right = narrow.matches ? box.right : width - 32
        x = (box.left + right) / 2
        y = (box.top + box.bottom) / 2 - top
        wide = right - box.left
        high = box.height
    }
    /** How far through the section: 0 as its words stop under the header, 1 as they leave. */
    const through = () => { const box = section.getBoundingClientRect(); return clamp((HEAD - box.top) / (box.height - page.offsetHeight), 0, 1) }

    const draw = () => {
        const k = rise.at, look = smoothstep(k, 0, 0.9), around = px.at * 0.09
        const turn = smoother(seg(shut, 0.4, 0.62)), land = smoother(seg(shut, 0.56, 0.7))
        // Step back and aside while the cover swings, so it stays clear of the words.
        const swing = smoother(seg(shut, 0.3, 0.44)) * (1 - smoother(seg(shut, 0.56, 0.7)))
        const unit = lerp(Math.min(wide / 4.35, high / 4.5), Math.min((high * 0.86) / 2.12, wide / 1.6), look) * (1 - 0.24 * swing), distance = 9
        camera.zoom = (unit * 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * distance) / height
        camera.setViewOffset(width, height, width / 2 - x, height / 2 - y, width, height)
        const elevation = lerp(1.02, 0.13, look) + py.at * 0.05
        target.set(-0.62 * swing, lerp(0, 1.45, look), lerp(-0.22, 0, look))
        camera.position.set(Math.sin(around) * Math.cos(elevation), Math.sin(elevation), Math.cos(around) * Math.cos(elevation)).multiplyScalar(distance).add(target)
        camera.lookAt(target)

        bookPhone.pose(k, 2, -0.3, around)
        const lift = LIFT * smoothstep(1 - k, 0.3, 0.85) * (1 - land)
        bookPhone.slab.position.y += lift
        bookPhone.page.scale.z *= 1 - smoothstep(turn, 0.5, 0.9) // the curled corner lies down under the cover
        cover.turn(turn)
        tied.tie(seg(shut, 0.7, 1))
        toys.forEach((toy, i) => {
            const go = seg(shut, i * 0.028, 0.26 + i * 0.028), ease = smoother(go), home = homes[i]
            toy.visible = go > 0
            from.set(home.x * 0.12, BOOK.top + LIFT, home.z * 0.12)
            toy.position.lerpVectors(from, home, ease)
            toy.position.y += Math.sin(Math.PI * ease) * 1.1
            toy.rotation.y = (1 - ease) * (i % 2 ? 3 : -3)
            toy.scale.setScalar(Math.max(Math.min(back(seg(go, 0, 0.7)), 1.1), 0.001))
        })
        shade.opacity = 0.3 * (1 - smoothstep(k, 0.02, 0.4))
        renderer.render(scene, camera)
    }

    const tick = (time: number) => {
        frame = 0
        if (!visible) return
        const dt = Math.min((time - last) / 1000, 0.05), t = through()
        last = time
        if (canvas.clientWidth !== width || canvas.clientHeight !== height) measure()
        const closing = t > 0.6
        // Back up: everything returns into the book before it turns into the phone again.
        let moving = rise.step(shut > 0.02 && !closing ? 0 : 1 - smoother(seg(t, 0.04, 0.56)), dt)
        const next = clamp(shut + (closing && rise.at < 0.03 ? dt / PLAY : closing ? 0 : (-dt / PLAY) * 3), 0, 1)
        moving = next !== shut || (closing && next < 1) || moving
        shut = next
        moving = px.step(pointer.x, dt) || moving
        moving = py.step(pointer.y, dt) || moving
        for (const toy of toys) moving = toy.step(dt, 0.5) || moving
        draw()
        if (moving) wake()
    }
    const wake = () => { frame ||= requestAnimationFrame(tick) }

    // Tap: whatever is under the finger hops.
    const ray = new Raycaster(), spot = new Vector2()
    const under = (e: PointerEvent | MouseEvent) => {
        const box = canvas.getBoundingClientRect()
        ray.setFromCamera(spot.set(((e.clientX - box.left) / width) * 2 - 1, 1 - ((e.clientY - box.top) / height) * 2), camera)
        let hit: Object3D | null = ray.intersectObjects(toys.filter(toy => toy.visible))[0]?.object ?? null
        while (hit && !(hit instanceof Toy)) hit = hit.parent
        return hit
    }
    canvas.addEventListener('click', e => { under(e)?.hop(); wake() })
    canvas.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return
        pointer.x = (e.clientX / innerWidth) * 2 - 1
        pointer.y = (e.clientY / innerHeight) * 2 - 1
        canvas.style.cursor = under(e) ? 'pointer' : ''
        wake()
    })

    // Draw both ends once, unseen, so nothing is prepared for the first time during the scroll.
    measure()
    await renderer.compileAsync(scene, camera)
    rise.at = 0
    shut = 1
    draw()
    if (through() <= 0.6) { rise.at = 1; shut = 0 }
    draw()
    addEventListener('scroll', wake, { passive: true })
    new ResizeObserver(() => { measure(); wake() }).observe(canvas)
    new IntersectionObserver(all => { visible = all.at(-1)!.isIntersecting; if (visible) wake() }).observe(canvas)
}
