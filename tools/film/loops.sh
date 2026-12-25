#!/bin/bash
# The silent loops that play in the works on the site: a few seconds of each video, 480p, without sound.
# Those named big-* are 720p: they fill the screen behind the letters on the front page (sections/Explore.jsx).
#   bash tools/film/loops.sh            all of them
#   bash tools/film/loops.sh tari       only this one
# Reads WORK/clips/<name>.mkv, writes public/images/clips/<name>.mp4 (the `clip` field in src/data/creative.js).
set -e
cd "$(dirname "$0")/../.."
WORK="${WORK:-$HOME/projects/Portofolio-film}"
. "$WORK/env.sh"
ONLY=$1

# [CRF=33] loop <name> <seconds to blend the end into the start, 0 = a plain cut> <crop filter or -> <from-to> [from-to ...]
loop() {
  local name=$1 blend=$2 crop=$3 w=854 h=480; shift 3
  local src=${name#big-}; [ "$src" = "$name" ] || { w=1280 h=720; }
  [ -z "$ONLY" ] || [ "$ONLY" = "$name" ] || return 0
  local f="" n=0 total=0 part from to
  [ "$crop" = - ] && crop="" || crop="$crop,"
  for part in "$@"; do
    from=${part%-*} to=${part#*-}
    f+="[0:v]trim=$from:$to,setpts=PTS-STARTPTS,${crop}scale=$w:$h:force_original_aspect_ratio=increase:flags=lanczos,crop=$w:$h,setsar=1[p$n];"
    total=$(awk "BEGIN{print $total+$to-$from}"); n=$((n + 1))
  done
  for ((i = 0; i < n; i++)); do f+="[p$i]"; done
  f+="concat=n=$n:v=1:a=0[all]"
  if [ "$blend" != 0 ]; then
    f+=";[all]split[a][b];[a]trim=0:$blend,setpts=PTS-STARTPTS[head];[b]trim=$blend,setpts=PTS-STARTPTS[body];[body][head]xfade=transition=fade:duration=$blend:offset=$(awk "BEGIN{print $total-2*$blend}")[out]"
  else f+=";[all]null[out]"; fi
  "$FFMPEG" -y -v error -i "$WORK/clips/$src.mkv" -filter_complex "$f" -map '[out]' -an -c:v libx264 -preset veryslow -crf "${CRF:-30}" -pix_fmt yuv420p -movflags +faststart "public/images/clips/$name.mp4"
  printf '%-24s %5s s %5s KB\n' "$name" "$total" "$(($(stat -c %s "public/images/clips/$name.mp4") / 1024))"
}

CRF=33 loop after-movie-orientasi 0   -                     4-9.6
loop teaser-orientasi      0   -                     1.2-3.2 6.7-9.6
CRF=33 loop genbi-night           0   -                     0-4.6
CRF=33 loop ibaf-expo             0   -                     2.3-4.5 6.7-9.8
CRF=33 loop tari                  0   -                     5.9-9.9
loop short-movie           0   crop=iw*0.78:ih*0.78   0-5.6
loop super-power           0   -                     1-5.2 9-10.1
loop 3d-asrama             0.4 -                     0.3-6
loop 3d-pantai             0.5 -                     1.5-9.2
loop 3d-rumah              0.6 -                     1.5-8
loop storytelling-3d       0   -                     1-4 7.8-9.9
loop mograph-aspirasi      0   -                     0.2-6.4
loop storytelling-2025     0.4 -                     5.7-10
loop reclaim-creators      0.4 -                     5.4-10
CRF=33 loop big-ibaf-expo         0   -                     2.3-4.5 8.1-9.8
CRF=34 loop big-tari              0   -                     5.9-9.2
loop big-storytelling-2025 0.4 -                     5.7-10
loop big-3d-rumah          0.6 -                     3-8.2
