// The AI model file: use a copy that is already on this computer, or download it (about 1.1 GB).
// `npm install` runs this file, so the model is ready before the first start.
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const REPO = 'Qwen/Qwen2.5-1.5B-Instruct-GGUF'
const FILE = 'qwen2.5-1.5b-instruct-q4_k_m.gguf'
const DIR = fileURLToPath(new URL('./models/', import.meta.url))

export function findModel(env = process.env, home = homedir()) {
  if (env.MODEL_PATH) return env.MODEL_PATH
  // llama.cpp keeps its downloads here.
  const snapshots = join(home, '.cache/huggingface/hub', `models--${REPO.replace('/', '--')}`, 'snapshots')
  const cached = existsSync(snapshots) ? readdirSync(snapshots).map((s) => join(snapshots, s, FILE)) : []
  return [join(DIR, FILE), ...cached].find((path) => existsSync(path)) ?? null
}

export async function ensureModel() {
  const found = findModel()
  if (found) return found
  const { createModelDownloader } = await import('node-llama-cpp')
  // The downloader writes to a temporary file first, so a broken download is not mistaken for the model.
  const downloader = await createModelDownloader({ modelUri: `https://huggingface.co/${REPO}/resolve/main/${FILE}`, dirPath: DIR, fileName: FILE })
  return downloader.download()
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    console.log(`AI model: ${await ensureModel()}`)
  } catch (err) {
    // The app works without the AI picks, so a failed download must not fail the install.
    console.warn(`Could not download the AI model (${err.message}). Run "npm run model" to try again.`)
  }
}
