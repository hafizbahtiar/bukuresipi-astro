// The landing's opening in real-time 3D. The exercise book lies on a table in the hero, with things that hop when tapped;
// as the page scrolls everything around it leaves and the book stands up and compresses into a phone, which then shows
// one app screen per "How it works" step. Draws only while something is moving.
import {
    MathUtils, Mesh, type Object3D, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, ShadowMaterial, Vector2, Vector3,
} from 'three'
import { appScreens, BOOK, type Notebook, openBook } from './book'
import {
    back, board, castShadows, chilli, dish, drawn, fonts, garlic, halfLime, laid, lime, mapPin, pencil, PHONE, receipt, seg, shallot, smoother, spoon,
    Spring, studio, tomato, Toy, type V3,
} from './kit'

const { clamp, lerp, smoothstep } = MathUtils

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

/** Something that rests on the table and leaves the picture (`to`) as the page scrolls, `late` (0-1 of the scroll) after the first. */
interface Drifter { toy: Toy; from: Vector3; over: Vector3; to: Vector3; rest: V3; turn: V3; late: number }

export async function open3d(canvas: HTMLCanvasElement, hero: HTMLElement, steps: HTMLElement, notebook: Notebook, lang: string) {
    const phoneSized = matchMedia('(max-width: 880px)').matches
    const scene = new Scene()
    const renderer = studio(canvas, scene, 3.4, phoneSized ? 1024 : 2048)
    const camera = new PerspectiveCamera(28, 1, 0.1, 40)
    const [screens] = await Promise.all([appScreens(lang), fonts()])

    // --- Table: only its shadows are drawn, so the page's own paper is the table top.
    const SHADE = 0.34
    const shade = new ShadowMaterial({ color: '#3a2c14', opacity: SHADE })
    const table = new Mesh(new PlaneGeometry(30, 30), shade)
    table.rotation.x = -Math.PI / 2
    table.receiveShadow = true
    scene.add(table)

    const bookPhone = openBook(notebook, screens)
    scene.add(bookPhone.slab)

    // --- Things on the table
    const drifters: Drifter[] = []
    /** As `laid`; `to`: where it leaves the picture. `turn`: how far it turns on the way. */
    const put = (thing: Object3D, size: number, at: [number, number], rest: V3, to: V3, turn: V3, late: number, floor = 0) => {
        const toy = laid(thing, size, at, rest, floor), from = toy.position.clone(), goal = new Vector3(...to)
        drifters.push({ toy, from, over: from.clone().lerp(goal, 0.3).setY(from.y + 1.1), to: goal, rest: [0, 0, 0], turn, late })
        scene.add(toy)
    }
    const flat = -Math.PI / 2
    // Left side leaves upwards (sideways in one column, where the words are above), right side to the right:
    // nothing crosses the words or the phone's screen.
    if (!phoneSized) {
        put(board(), 0.98, [-0.32, -1.72], [0, 0.07, 0], [-0.5, 5.8, -2.6], [0.5, 0.3, 0.2], 0.1)
        put(tomato(), 0.86, [0.28, -1.76], [0, 0.5, 0], [0.9, 5.6, -1.4], [0.6, 1.8, -0.5], 0.03, 0.11)
        put(dish(), 0.8, [1.42, -0.98], [0, 0.4, 0], [5.4, 1.8, -0.6], [0.3, 1.2, -0.5], 0.06)
        put(lime(), 0.62, [-1.5, 0.78], [1.4, 0, 0.7], [0.1, 5.6, -0.4], [1.4, 0.9, 1.2], 0.02)
    }
    const top = phoneSized ? 0 : 0.11
    put(shallot(), 0.84, [phoneSized ? 0.05 : -0.92, phoneSized ? -1.52 : -1.72], [0, 0, 0.12], [phoneSized ? 0.9 : -0.3, 5.4, -0.8], [0.5, 2.2, 0.4], 0, top)
    put(garlic(), 0.76, [phoneSized ? 0.55 : -0.36, phoneSized ? -1.45 : -1.66], [0, 0.4, -0.08], [0.5, 5.6, -0.9], [0.7, 1.1, 0.8], 0.05, top)
    put(spoon(), 0.86, [-1.22, -0.25], [0.02, 0.06, 0], phoneSized ? [-4.5, 0.6, 0.2] : [-0.3, 8, -0.6], [1.2, 0.3, 0.3], 0.08)
    put(halfLime(), 0.86, [-1.12, 1.06], [0.25, 0.4, 0.12], phoneSized ? [-4.5, 0.6, 1.4] : [-0.45, 5, 0], [1.4, 0.9, 1.2], 0.02)
    put(receipt(receiptPaper(notebook)), 0.96, [1.3, 0.5], [flat, 0, -0.17], [4.8, 1.8, 1], [0.8, -0.6, 0.5], 0.03)
    put(chilli(0.13), 0.98, [1.02, 1.46], [0, 0.3, 0], [4.6, 0.4, 2], [1.1, 1.7, 0.9], 0)
    // The pencil lies across the empty end of the page.
    put(pencil(), 0.98, [0.16, 0.73], [0, 0, Math.PI / 2 + 0.0001], [4.6, 2.4, 0.6], [0.4, 1.6, 0.6], 0.09, BOOK.top + 0.005)
    drifters.at(-1)!.toy.children[0].children[0].rotation.set(0, 0.32, Math.PI / 2, 'YXZ')

    // The pin stands on the saved place, leaves with the rest, and comes back for "Saved".
    const pin = new Toy(mapPin())
    scene.add(pin)
    castShadows(scene)
    bookPhone.page.castShadow = true

    // --- Scroll
    const pinned = steps.querySelector('.wrap')!, title = steps.querySelector('h2')!, list = steps.querySelector('ol')!
    const HEAD = 80 // the sticky header; the steps stop under it (5rem in Scene3D.astro)
    const target = new Vector3(), a = new Vector3(), b = new Vector3()
    let width = 0, height = 0
    /** Springs. rise: 0 hero, 1 phone up. step: 0-2. px, py: the pointer. */
    const now = { rise: new Spring(0, 9), step: new Spring(0, 7), px: new Spring(0, 5), py: new Spring(0, 5) }
    const pointer = { x: 0, y: 0 }
    /** Seconds since the things on the table started to drop in. */
    let arrived = 9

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
        const rise = now.rise.at, step = now.step.at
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

        const elevation = lerp(1.02, 0.13, look) + now.py.at * 0.05
        const around = now.px.at * 0.09
        target.set(0, lerp(0, 1.45, look), 0)
        camera.position.set(Math.sin(around) * Math.cos(elevation), Math.sin(elevation), Math.cos(around) * Math.cos(elevation)).multiplyScalar(distance).add(target)
        camera.lookAt(target)

        // It leans a little differently at each step.
        bookPhone.pose(rise, step, (narrow ? -0.12 : -0.34) + Math.sin(step * Math.PI) * 0.42 + step * 0.1, around)

        drifters.forEach((d, i) => {
            const k = smoother(seg(rise, 0.01 + d.late, 0.5 + d.late)), land = seg(arrived, i * 0.07, i * 0.07 + 0.55)
            d.toy.visible = k < 1 && land > 0
            // A curve that lifts off the table first, then goes its own way.
            a.lerpVectors(d.from, d.over, k)
            d.toy.position.copy(a.lerp(b.lerpVectors(d.over, d.to, k), k))
            d.toy.position.y += (1 - smoother(land)) * 0.7
            d.toy.rotation.set(d.turn[0] * k, d.turn[1] * k, d.turn[2] * k)
            d.toy.scale.setScalar(Math.max(back(land), 0.01))
        })
        const lift = smoother(seg(rise, 0.02, 0.55)), arrive = smoothstep(step, 1.1, 2)
        pin.position.set(lerp(-0.37, lerp(1.3, narrow ? 0.62 : 0.84, arrive), lift), BOOK.top + lerp(0, lerp(4.8, narrow ? 0.5 : 1.3, arrive), lift), lerp(0.42, 0.4, lift))
        pin.rotation.set(lerp(-0.75, 0, lift), lerp(0, arrive * Math.PI * 2 - 0.3, lift), 0)
        pin.scale.setScalar(lerp(0.62, narrow ? 0.7 : 0.95, lift))
        shade.opacity = lerp(SHADE, 0, smoothstep(rise, 0.02, 0.24)) // shadows go with the things that cast them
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
        let moving = arrived < 2
        arrived += dt
        for (const key of ['rise', 'step', 'px', 'py'] as const) moving = now[key].step(goal[key], dt) || moving
        for (const { toy } of drifters) moving = toy.step(dt, 0.5) || moving
        moving = pin.step(dt, 0.3) || moving
        resize()
        draw()
        if (moving) wake()
    }
    const wake = () => { frame ||= requestAnimationFrame(tick) }

    // Draw the end once, unseen, so the phone's shaders and screens are ready before the first scroll.
    resize()
    now.rise.at = 1
    await renderer.compileAsync(scene, camera)
    draw()
    const first = goals()
    now.rise.at = first.rise
    now.step.at = first.step
    if (first.rise < 0.1) arrived = -0.15
    draw()
    wake()
    addEventListener('scroll', wake, { passive: true })
    new ResizeObserver(wake).observe(canvas)
    new IntersectionObserver(all => { visible = all.at(-1)!.isIntersecting; if (visible) wake() }).observe(canvas)

    // --- Tap: whatever is under the finger hops. The canvas lets every click through, so listen on the page.
    const ray = new Raycaster(), spot = new Vector2(), toys = [...drifters.map(d => d.toy), pin]
    const under = (e: MouseEvent) => {
        if (now.rise.at > 0.3 || (e.target as Element).closest('a, button, header')) return
        const box = canvas.getBoundingClientRect()
        ray.setFromCamera(spot.set(((e.clientX - box.left) / width) * 2 - 1, 1 - ((e.clientY - box.top) / height) * 2), camera)
        let hit: Object3D | null = ray.intersectObjects(toys)[0]?.object ?? null
        while (hit && !(hit instanceof Toy)) hit = hit.parent
        return hit ?? undefined
    }
    window.addEventListener('click', e => { under(e)?.hop(); wake() })
    if (matchMedia('(hover: hover)').matches) {
        window.addEventListener('pointermove', e => {
            pointer.x = (e.clientX / innerWidth) * 2 - 1
            pointer.y = (e.clientY / innerHeight) * 2 - 1
            document.documentElement.classList.toggle('can-tap', !!under(e))
            wake()
        }, { passive: true })
    }
}
