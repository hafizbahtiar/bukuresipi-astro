// "Explore" as one story: six small worlds (worlds.ts) hang below each other on the red thread of the exercise book, and
// scrolling travels from one to the next. The scroll picks the step; each step then plays to its end, so nothing ever
// rests half-way. Draws only while something moves.
import {
    CatmullRomCurve3, Group, MathUtils, Mesh, type Object3D, PerspectiveCamera, Raycaster, Scene, TubeGeometry, Vector2, Vector3,
} from 'three'
import type { Lang } from '../i18n'
import { C, castShadows, clay, fonts, seg, smoother, Spring, studio, Toy } from './kit'
import { type World, WORLDS } from './worlds'

const { clamp, lerp } = MathUtils
const HEAD = 80 // the sticky header; the words stop under it (5rem in AppTour.astro)
const GAP = 7.5 // from one world down to the next
const PLAY = 1.7 // seconds a step takes
const RINGS = 160

/** From under one world, round, and in behind the next. */
const threadPath = () => new TubeGeometry(new CatmullRomCurve3([
    [0, -0.3, 0], [1.5, -0.24 * GAP, 0.9], [-1.5, -0.46 * GAP, 0.1], [0.9, -0.68 * GAP, -1.9], [0.2, -0.9 * GAP, -2.5], [0, -GAP - 0.3, -1.3],
].map(p => new Vector3(...p))), RINGS, 0.032, 10)

interface Chapter {
    el: HTMLElement; page: HTMLElement; room: HTMLElement; holder: Group; world?: World
    /** Progress of each step; the step the scroll is at (-1: not there yet). */
    done: number[]; step: number
    /** Where the world sits under the header. */
    x: number; y: number; unit: number
}

export async function openStory(story: HTMLElement, lang: Lang) {
    const canvas = story.querySelector('canvas')!, small = matchMedia('(max-width: 880px) and (orientation: portrait)')
    await fonts()
    const scene = new Scene()
    const renderer = studio(canvas, scene, 3, small.matches ? 1024 : 2048)
    const camera = new PerspectiveCamera(24, 1, 0.1, 60)
    const chapters: Chapter[] = [...story.querySelectorAll<HTMLElement>('.chapter')].map(el => {
        const holder = new Group()
        scene.add(holder)
        return { el, page: el.querySelector<HTMLElement>('.page')!, room: el.querySelector<HTMLElement>('.room')!, holder, done: [0, 0, 0], step: -1, x: 0, y: 0, unit: 1 }
    })
    // The thread that leaves the world above, and the one that leads to the next.
    const red = clay(C.margin, 0.45), threads = [0, 1].map(() => new Mesh(threadPath(), red))
    scene.add(...threads)

    const pos = new Spring(0, 7), turn = new Spring(0, 4), pull = new Spring(0, 6), sway = new Spring(0, 5)
    let dragged = 0, pointer = 0, visible = false, frame = 0, last = 0, width = 0, height = 0, first = true

    const build = (c: Chapter) => {
        if (!c.world) {
            c.world = WORLDS[c.el.id](lang)
            castShadows(c.world.root)
            c.holder.add(c.world.root)
        }
        return c.world
    }

    /** The page says where each world goes: beside the words, or between them in one column. */
    const measure = () => {
        width = canvas.clientWidth
        height = canvas.clientHeight
        renderer.setPixelRatio(Math.min(devicePixelRatio, small.matches ? 1.5 : 2))
        renderer.setSize(width, height, false)
        camera.aspect = width / height
        for (const c of chapters) {
            const page = c.page.getBoundingClientRect(), room = c.room.getBoundingClientRect(), right = small.matches ? room.right : width - 40
            c.x = (room.left + right) / 2
            c.y = HEAD + (room.top + room.bottom) / 2 - page.top
            c.unit = Math.min((right - room.left) / 4.15, room.height / 3.5)
        }
    }

    /** Reads the scroll: where we are between the worlds, and each chapter's step. */
    const goals = () => {
        let at = 0, lean = 0
        chapters.forEach((c, i) => {
            const box = c.el.getBoundingClientRect(), page = c.page.offsetHeight
            const enter = clamp((innerHeight - box.top) / (innerHeight - HEAD), 0, 1), through = clamp((HEAD - box.top) / (box.height - page), 0, 1)
            if (i) at += smoother(enter)
            if (enter > 0.5) lean = through
            c.step = enter < 0.55 ? -1 : through < 0.27 ? 0 : through < 0.62 ? 1 : 2
            c.el.dataset.step = String(Math.max(c.step, 0))
            c.el.style.setProperty('--p', through.toFixed(3))
        })
        story.dataset.at = String(Math.round(at))
        return { at, turn: lerp(0.26, -0.26, lean) }
    }

    /** Moves a chapter's steps towards the one asked for. Forward: one after the other. Back: the last one first. */
    const play = (c: Chapter, dt: number) => {
        const { done, step } = c
        let moving = false
        for (let i = 0; i < 3; i++) if (i <= step && done[i] < 1 && (i === 0 || done[i - 1] >= 1)) { done[i] = Math.min(1, done[i] + (dt / PLAY) * (i < step ? 3.5 : 1)); moving = true }
        for (let i = 2; i >= 0; i--) if (i > step && done[i] > 0 && (i === 2 || done[i + 1] <= 0)) { done[i] = Math.max(0, done[i] - (dt / PLAY) * 3.5); moving = true }
        return moving
    }

    const draw = () => {
        const at = pos.at, i = clamp(Math.floor(at), 0, chapters.length - 1), a = chapters[i], b = chapters[i + 1] ?? a, k = at - i
        chapters.forEach((c, j) => {
            const away = j - at
            c.holder.visible = Math.abs(away) < 0.999
            if (!c.holder.visible) return
            const world = build(c)
            c.holder.position.y = -away * GAP
            c.holder.rotation.y = away * 1.1
            world.pose(c.done[0], c.done[1], c.done[2])
        })
        // Pulled through: the front reaches the new world as the end leaves the old one; at rest there is none.
        threads.forEach((thread, j) => {
            const n = i - 1 + j, f = at - n
            const head = smoother(seg(f, 0.12, 0.8)), tail = smoother(seg(f, 0.3, 1))
            const from = Math.round(tail * RINGS) * 60 // 10 sides, 6 indices each
            thread.visible = n >= 0 && n < chapters.length - 1 && head > tail
            thread.geometry.setDrawRange(from, Math.round(head * RINGS) * 60 - from)
            thread.position.y = (at - n) * GAP
        })
        const middle = lerp(build(a).middle, b.world?.middle ?? a.world!.middle, k)
        const yaw = turn.at + pull.at + sway.at * 0.1, high = 0.5, distance = 14
        const unit = lerp(a.unit, b.unit, k) * (1 - 0.13 * Math.min(Math.abs(pull.at), 1)) // a step back while turned, for the corners
        camera.zoom = (unit * 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * distance) / height
        camera.setViewOffset(width, height, width / 2 - lerp(a.x, b.x, k), height / 2 - lerp(a.y, b.y, k), width, height)
        camera.position.set(Math.sin(yaw) * Math.cos(high), Math.sin(high), Math.cos(yaw) * Math.cos(high)).multiplyScalar(distance)
        camera.position.y += middle
        camera.lookAt(0, middle, 0)
        renderer.render(scene, camera)
    }

    const tick = (time: number) => {
        frame = 0
        if (!visible) return
        const dt = Math.min((time - last) / 1000, 0.05)
        last = time
        if (canvas.clientWidth !== width || canvas.clientHeight !== height) measure()
        const goal = goals()
        if (first || Math.abs(goal.at - pos.at) > 1.5) { pos.at = goal.at; pos.speed = 0; first = false } // a jump by link, not a journey
        let moving = pos.step(goal.at, dt)
        moving = turn.step(goal.turn, dt) || moving
        moving = pull.step(dragged, dt) || moving
        moving = sway.step(pointer, dt) || moving
        chapters.forEach((c, i) => {
            if (Math.abs(i - pos.at) >= 1) c.done = c.done.map((_, j) => (j <= c.step ? 1 : 0)) // out of sight
            else {
                moving = play(c, dt) || moving
                for (const toy of c.world?.toys ?? []) moving = toy.step(dt) || moving
            }
        })
        draw()
        if (moving) wake()
    }
    const wake = () => { frame ||= requestAnimationFrame(tick) }

    // Tap a thing: it hops. Drag: the world turns, and swings back when let go.
    const ray = new Raycaster(), spot = new Vector2()
    const current = () => chapters[Math.round(pos.at)].world
    const under = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect()
        ray.setFromCamera(spot.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera)
        let hit: Object3D | null = ray.intersectObjects(current()?.toys ?? []).find(h => h.object.visible)?.object ?? null
        while (hit && !(hit instanceof Toy)) hit = hit.parent
        return hit?.visible ? hit : null
    }
    let from: number | null = null
    canvas.addEventListener('pointerdown', e => { from = e.clientX; canvas.setPointerCapture(e.pointerId) })
    canvas.addEventListener('pointermove', e => {
        if (from !== null) dragged = clamp((from - e.clientX) / Math.min(width, 700), -0.8, 0.8) * 2
        else if (e.pointerType === 'mouse') {
            pointer = -(e.clientX / width - 0.5) * 2
            canvas.style.cursor = under(e) ? 'pointer' : 'grab'
        }
        wake()
    })
    const release = (e: PointerEvent) => {
        if (from !== null && e.type === 'pointerup' && Math.abs(e.clientX - from) < 6) {
            const toy = under(e)
            if (toy) { toy.hop(); current()?.tapped?.(toy) }
        }
        from = null
        dragged = 0
        wake()
    }
    canvas.addEventListener('pointerup', release)
    canvas.addEventListener('pointercancel', release)

    measure()
    pos.at = goals().at
    draw()
    let scrolled = 0
    addEventListener('scroll', () => { scrolled = performance.now(); wake() }, { passive: true })
    new ResizeObserver(() => { measure(); wake() }).observe(canvas)
    new IntersectionObserver(all => { visible = all.at(-1)!.isIntersecting; if (visible) wake() }).observe(canvas)

    // Build every world while nothing else is going on (no scroll either), so arriving at one never stutters.
    void (async () => {
        for (const c of chapters) {
            while (!visible && performance.now() - scrolled < 400) await new Promise(next => setTimeout(next, 150))
            await new Promise<void>(next => 'requestIdleCallback' in window ? requestIdleCallback(() => next(), { timeout: 4000 }) : setTimeout(next, 300))
            const { root } = build(c)
            await renderer.compileAsync(root, camera, scene)
            // One unseen draw with all of it in view (shadows and textures are only prepared by drawing), then the real one.
            for (const other of chapters) other.holder.visible = other === c
            c.holder.position.y = 0
            root.traverse(o => { o.visible = true })
            renderer.render(scene, camera)
            draw()
        }
    })().catch(error => console.error('3D story:', error))
}
