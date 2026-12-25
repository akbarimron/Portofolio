#!/bin/bash
# Turns the pieces of video that the film plays into numbered pictures, 30 for every second.
#   FRAMES=/some/dir FFMPEG=ffmpeg bash tools/film/clips.sh /folder/with/pieces
# The pieces are about ten seconds long and come from the videos on the Karya page (src/data/creative.js):
#   tari 38.4s, ibaf-expo 14s, genbi-night 7.6s, super-power 18.6s, teaser-orientasi 37.6s, 3d-rumah 40.4s,
#   3d-asrama 52.2s, storytelling-2025 197.5s, reclaim-creators 142s (where each piece starts in its video)
set -e
for n in tari ibaf-expo genbi-night super-power teaser-orientasi 3d-rumah 3d-asrama storytelling-2025 reclaim-creators; do
  mkdir -p "$FRAMES/clip-$n"
  "${FFMPEG:-ffmpeg}" -v error -y -i "$1/$n.mkv" -an -vf "fps=30,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,unsharp=5:5:0.4" -q:v 3 -start_number 0 "$FRAMES/clip-$n/%04d.jpg"
done
