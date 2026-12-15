#!/bin/sh
# Jalankan di komputer sendiri (bukan di sandbox) dalam 7 hari sejak dibuat:
#   sh download-assets.sh
mkdir -p assets && cd assets || exit 1
P="https://www.figma.com/api/mcp/asset/a76d7695-7d1e-4307-ad53-ca436405a115"
for f in b3582.png ea30b.png 92a4c.png e588a.png 65196.png aee4a.png 085f4.png d5696.png 9b718.png 72623.png f3463.png b5dc1.png 0b10c.png b3521.svg 1ee74.svg 65340.svg 59d78.svg 496eb.svg 90d6e.svg 20f13.svg 9bf27.svg 102df.svg 8245d.svg b9c61.svg dd873.svg d20e7.svg 9e743.svg 12b6e.svg 84b4e.svg; do
  curl -fsSL -o "$f" "$P/$f" && echo "ok  $f" || echo "GAGAL $f"
done
