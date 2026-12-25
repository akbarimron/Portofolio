// Renders the opening film. tools/film/render.sh does all of it in one go; this is the part that draws.
// Needs a dev server at HOST, a Chromium and ffmpeg.
//   FRAMES=/some/dir CHROME=/path/to/chrome node tools/film/render.mjs strip sea 225 480 6
//   FRAMES=… CHROME=… FFMPEG=… node tools/film/render.mjs film out.mp4 0 1350 6
// `strip` stores the 3D passes as pictures, `film` draws the whole film with them and pipes it to ffmpeg.
// Playwright is not a dependency of the site: npm i --no-save playwright-core, or point PLAYWRIGHT to one.
// FRAMES also needs sp/0000.jpg to 0035.jpg, 36 frames of the SpeakPrep film that play on the wall, and
// clip-<name>/, the pieces of the video projects as pictures (tools/film/clips.sh).
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright-core')
const { FRAMES, CHROME, FFMPEG = 'ffmpeg', HOST = 'http://127.0.0.1:5199' } = process.env
const [job, name, ...rest] = process.argv.slice(2), [from, to, samples] = rest.map(Number)
const gl = job === 'strip' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--disable-gpu']

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', ...gl] })
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
page.on('pageerror', (e) => { console.error('page error:', e.message); process.exitCode = 1 })
await page.route('**/__frames/**', (r) => { const f = `${FRAMES}/${new URL(r.request().url()).pathname.slice(10)}`; return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }) })
await page.goto(`${HOST}/tools/film/${job === 'strip' ? name : 'index'}.html`)
await page.waitForFunction(() => window.ready, null, { timeout: 120000 })
await page.waitForTimeout(1500)

const started = Date.now()
const tell = (n) => { if ((n - from) % 60 === 59) console.log(`${n + 1 - from}/${to - from} frames, ${((Date.now() - started) / (n + 1 - from)).toFixed(0)} ms each`) }

if (job === 'strip') {
  fs.mkdirSync(`${FRAMES}/${name}`, { recursive: true })
  await page.evaluate((n) => window.strip(n, 1), from) // the first picture after loading is empty
  for (let n = from; n < to; n++) {
    fs.writeFileSync(`${FRAMES}/${name}/${String(n).padStart(4, '0')}.webp`, Buffer.from(await page.evaluate(([i, s]) => window.strip(i, s), [n, samples]), 'base64'))
    tell(n)
  }
} else {
  const ff = spawn(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', name], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let n = from; n < to; n++) {
    const ok = ff.stdin.write(Buffer.from(await page.evaluate(([i, s]) => window.shoot(i, s), [n, samples]), 'base64'))
    if (!ok) await once(ff.stdin, 'drain')
    tell(n)
  }
  ff.stdin.end(); await once(ff, 'close')
}
await browser.close()
