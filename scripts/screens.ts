// Run after store/screens.sh in the sibling Flutter checkout. Only the local
// sample fixtures are used. The website build needs no Flutter installation.
import { mkdirSync } from 'node:fs'
import sharp from 'sharp'
import { LANGS, t } from '../src/i18n'

const input = new URL('../../bukuresipi-flutter/store/screens/raw-generated/', import.meta.url)
const output = new URL('../src/assets/screens/', import.meta.url)
mkdirSync(output, { recursive: true })
for (const lang of LANGS) {
    for (const { id } of t(lang).home.tour) {
        for (const device of ['phone', 'tablet']) {
            const source = new URL(`${device}/${lang}/${id}.png`, input)
            const target = new URL(`${id}-${device}-${lang}.webp`, output)
            await sharp(decodeURIComponent(source.pathname))
                .resize(device === 'phone' ? 780 : 1440)
                .webp({ quality: 88, smartSubsample: true })
                .toFile(decodeURIComponent(target.pathname))
        }
    }
}
