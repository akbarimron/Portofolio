#!/bin/bash
# Renders the opening film and puts it where the site looks for it (public/intro/opening-45.webm and .mp4),
# together with the short loop for its card on the works page (public/images/clips/opening.mp4).
#   bash tools/film/render.sh          the whole film
#   bash tools/film/render.sh 25 32    a look at these seconds only, saved as WORK/potongan.mp4
# WORK holds what is not in this repository: clips/*.mkv, frames/{sea,wall,sp}/, audio/, and env.sh with the paths of the tools.
set -e
cd "$(dirname "$0")/../.."
WORK="${WORK:-$HOME/projects/Portofolio-film}"
. "$WORK/env.sh"
export FRAMES="$WORK/frames" HOST=http://127.0.0.1:5298
FROM=${1:-0} TO=${2:-45} SAMPLES=${SAMPLES:-6}
say() { printf '\n%s  %s\n' "$(date +%H:%M:%S)" "$1"; }

say "Suara"
song=("$WORK"/audio/*.mp3)
MUSIC="${song[0]}" SFX="$WORK/audio/sfx" SEA="$WORK/audio/sea" node tools/film/mix.mjs "$WORK/mix.wav" > /dev/null

if [ ! -d "$FRAMES/clip-tari" ]; then say "Pecah cuplikan video jadi gambar"; bash tools/film/clips.sh "$WORK/clips"; fi

say "Gambar film, detik $FROM sampai $TO"
node_modules/.bin/vite --config tools/film/vite.config.js --port 5298 > "$WORK/vite.log" 2>&1 &
server=$!
trap 'kill $server 2>/dev/null' EXIT
until curl -sf -o /dev/null "$HOST/tools/film/index.html"; do kill -0 $server || { cat "$WORK/vite.log"; exit 1; }; sleep 1; done
node tools/film/render.mjs film "$WORK/film.mp4" $((FROM * 30)) $((TO * 30)) "$SAMPLES"

# the JPEG frames come out one step too dark in the bright tones; this puts the cream back to #fbf9f5
FIX="lutyuv=y='min(val+1,235)':v='min(val+1,240)'"
IN=(-y -v error -i "$WORK/film.mp4" -ss "$FROM" -i "$WORK/mix.wav" -map 0:v -map 1:a -t $((TO - FROM)))
TAG=(-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709)
hd() { nice "$FFMPEG" "${IN[@]}" -vf "$FIX" -c:v libx264 -preset medium -crf 18 "${TAG[@]}" -c:a aac -b:a 256k -movflags +faststart "$1"; }

if [ "$FROM-$TO" != "0-45" ]; then hd "$WORK/potongan.mp4"; say "Selesai: $WORK/potongan.mp4"; exit; fi

say "Versi web"
mkdir -p "$WORK/web"
nice "$FFMPEG" "${IN[@]}" -vf "$FIX,scale=1280:-2:flags=lanczos" -c:v libx264 -preset slow -crf 26 -maxrate 1500k -bufsize 3000k "${TAG[@]}" -c:a aac -b:a 128k -movflags +faststart "$WORK/web/opening-45.mp4"
nice "$FFMPEG" "${IN[@]}" -vf "$FIX,scale=1280:-2:flags=lanczos" -c:v libvpx-vp9 -b:v 1100k -crf 36 -row-mt 1 -tile-columns 2 -threads 4 -deadline good -cpu-used 3 "${TAG[@]}" -c:a libopus -b:a 96k "$WORK/web/opening-45.webm"
cp "$WORK/web/opening-45.mp4" "$WORK/web/opening-45.webm" public/intro/
nice "$FFMPEG" -y -v error -ss 26 -t 5 -i "$WORK/film.mp4" -vf "$FIX,scale=854:480:flags=lanczos" -an -c:v libx264 -preset veryslow -crf 32 "${TAG[@]}" -movflags +faststart public/images/clips/opening.mp4
say "Versi HD"
hd "$WORK/Opening Hibareit 45 detik 1080p.mp4"
say "Selesai"
ls -lh public/intro/opening-45.mp4 public/intro/opening-45.webm "$WORK/Opening Hibareit 45 detik 1080p.mp4"
