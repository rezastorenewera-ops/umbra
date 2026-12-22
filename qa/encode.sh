#!/bin/bash
set -eu
mkdir -p dist
ffmpeg -loglevel error -y -framerate 24 -i frames/%04d.jpg -f f32le -ar 24000 -ac 1 -i frames/game.f32 -af 'volume=1.18,afade=t=in:d=0.12,afade=t=out:st=10.6:d=0.4,alimiter=limit=0.64:level=0' -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 128k -ar 48000 -movflags +faststart -shortest dist/UMBRA-Gameplay.mp4
