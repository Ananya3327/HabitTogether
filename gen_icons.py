#!/usr/bin/env python3
"""Generate PWA icons"""
import struct, zlib, base64

def make_png(size, bg=(99,102,241), fg=(255,255,255)):
    """Create a simple PNG icon with a leaf emoji style design"""
    pixels = []
    cx, cy = size//2, size//2
    r = size * 0.38
    ir = size * 0.22

    for y in range(size):
        row = []
        for x in range(size):
            dx, dy = x - cx, y - cy
            dist = (dx*dx + dy*dy) ** 0.5
            # Outer circle
            if dist <= r:
                # Inner white circle
                if dist <= ir:
                    row.extend([255, 255, 255, 255])
                else:
                    row.extend([bg[0], bg[1], bg[2], 255])
            else:
                row.extend([0, 0, 0, 0])
        pixels.append(bytes(row))

    def chunk(name, data):
        c = name + data
        return struct.pack('>I', len(data)) + c + struct.pack('>I', zlib.crc32(c) & 0xffffffff)

    raw = b''
    for row in pixels:
        raw += b'\x00' + row

    png = b'\x89PNG\r\n\x1a\n'
    png += chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(raw))
    png += chunk(b'IEND', b'')
    return png

import os
os.makedirs('icons', exist_ok=True)

for sz in [192, 512]:
    with open(f'icons/icon-{sz}.png', 'wb') as f:
        f.write(make_png(sz))
    print(f'Created icon-{sz}.png')

print("Icons done!")
