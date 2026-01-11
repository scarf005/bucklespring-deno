#!/usr/bin/env -S deno run -A

import { Command } from "jsr:@cliffy/command@^1.0.0-rc.8"
import $ from "jsr:@david/dax@^0.44"
import { resolve } from "jsr:@std/path@^1.1"

const EVENT_SIZE = 24
const EV_KEY = 1
const KeyState = {
  PRESSED: 1,
  RELEASED: 0,
} as const
type KeyState = typeof KeyState[keyof typeof KeyState]

/**
 * Convert decimal scancode to hex and matches file pattern.
 * 01-0.wav is press, 01-1.wav is release
 * @param code: The scancode (e.g., 1)
 * @param value: 1 for Press, 0 for Release
 */
const getWavFile = (code: number, value: number): string =>
  `${code.toString(16).padStart(2, "0")}-${value === 1 ? "0" : "1"}.wav`

const { options } = await new Command()
  .name("buckle-deno")
  .description("Play sounds on keypress")
  .option("-d, --device <device:string>", "Input device path, e.g /dev/input/*", { required: true })
  .option("-a, --audio <audio:string>", "Path to audio files, {HEX}-{0,1}.wav", { default: "wav" })
  .option("-p, --play <playback:string>", "Audio playback command", { default: "aplay" })
  .option("-v, --verbose", "Enable verbose logging", { default: false })
  .option("--release", "Play sound on key release", { default: true })
  .option("--no-release", "Do not play sound on key release")
  .parse(Deno.args)

const play = (filename: string) => $`aplay ${resolve(options.audio)}/${filename}`.quiet().spawn()

const file = await Deno.open(options.device).catch((e) => {
  console.error(`Failed to open device: ${e.message}`)
  console.error(" (Ensure you are running with 'sudo' or in 'input' group)")
  Deno.exit(1)
})

const buffer = new Uint8Array(EVENT_SIZE)
const view = new DataView(buffer.buffer)
const pressed = new Map<number, boolean>()

while (await file.read(buffer)) {
  const type = view.getUint16(16, true)
  const code = view.getUint16(18, true)
  const value = view.getInt32(20, true) as KeyState
  if (options.verbose) console.log(`Type: ${type}, Code: ${code}, Value: ${value}`)
  if (type !== EV_KEY) continue
  if (value === KeyState.PRESSED && !pressed.get(code)) {
    pressed.set(code, true)
    play(getWavFile(code, 1))
  } else if (value === KeyState.RELEASED && pressed.get(code)) {
    pressed.set(code, false)
    if (options.release) play(getWavFile(code, 0))
  }
}
