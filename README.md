# BuckleSpring Deno

[Deno](https://deno.com/) port of [BuckleSpring](https://github.com/zevv/bucklespring), mostly because i was unable to make original bucklespring work on immutable distro.

> [!CAUTION]
> This is effectively running a keylogger on your system. Be sure you understand the consequences.

## Usage

```sh
# cp keypress/release wav sounds
git clone https://github.com/zevv/bucklespring
cd bucklespring
cp -r ./wav /path/to/your/audio/files

deno run -A main.ts --device /dev/input/event2 --audio /path/to/your/audio/files
```

```sh
Usage: buckle-deno --device <device>

Description:

  Play sounds on keypress

Options:

  -h, --help                 - Show this help.                                         
  -d, --device   <device>    - Input device path, e.g /dev/input/*   (required)        
  -a, --audio    <audio>     - Path to audio files, {HEX}-{0,1}.wav  (Default: "wav")  
  -p, --play     <playback>  - Audio playback command                (Default: "aplay")
  -v, --verbose              - Enable verbose logging                (Default: false)  
  --release                  - Play sound on key release             (Default: true)   
  --no-release               - Do not play sound on key release
```

## License

[AGPL-3.0-only](./LICENSE)
