import { expect, test } from 'bun:test'
import sharp from 'sharp'
import { LANGS, t } from '../src/i18n'

test('the same screens are available in both languages', () => {
    const ids = (lang: typeof LANGS[number]) => t(lang).home.tour.map(screen => screen.id)
    expect(ids('ms')).toEqual(ids('en'))
    expect(new Set(ids('ms')).size).toBe(ids('ms').length)
})

for (const lang of LANGS) {
    test(`phone and tablet previews match the gallery layout in ${lang}`, async () => {
        for (const { id } of t(lang).home.tour) {
            for (const device of ['phone', 'tablet']) {
                const path = `${import.meta.dir}/../src/assets/screens/${id}-${device}-${lang}.webp`
                const { width, height, format } = await sharp(path).metadata()
                expect(format).toBe('webp')
                expect([width, height]).toEqual(device === 'phone' ? [780, 1688] : [1440, 900])
            }
        }
    })
}
