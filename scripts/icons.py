"""Render the existing compass-rosette identity into platform PNG icons using stdlib."""
import math
import struct
import zlib

def png_icon(path, size, maskable=False):
    bg=(36,63,82)
    gold=(207,172,118)
    sand=(223,193,141)
    light=(250,242,217)
    outline=[(32,6),(40,14),(51,13),(50,24),(58,32),(50,40),(51,51),(40,50),(32,58),(24,50),(13,51),(14,40),(6,32),(14,24),(13,13),(24,14)]
    star=[(32,12),(36,27),(52,32),(36,36),(32,52),(28,36),(12,32),(28,28)]
    inner=[(32,19),(34.8,29.2),(45,32),(34.8,34.8),(32,45),(29.2,34.8),(19,32),(29.2,29.2)]
    def inside(x,y,poly):
        hit=False
        for (a,b),(c,d) in zip(poly,poly[1:]+poly[:1]):
            if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a:hit=not hit
        return hit
    def segment(x,y,a,b):
        dx=b[0]-a[0];dy=b[1]-a[1]
        t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)))
        return (x-a[0]-t*dx)**2+(y-a[1]-t*dy)**2
    edges=list(zip(outline,outline[1:]+outline[:1]))
    def pixel(x,y):
        if maskable:x=(x-32)/.72+32;y=(y-32)/.72+32
        r=math.hypot(x-32,y-32)
        if r<=3:return bg
        if inside(x,y,inner):return light
        if inside(x,y,star):return sand
        if abs(r-20)<.55 or any(segment(x,y,a,b)<.85**2 for a,b in edges):return gold
        return bg
    # Draw once at the requested size; the geometric mark has generous padding.
    rows=bytearray()
    for j in range(size):
        rows.append(0)
        for i in range(size):rows.extend(pixel((i+.5)*64/size,(j+.5)*64/size))
    def chunk(tag,data):
        return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data)&0xffffffff)
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(rows,9))+chunk(b'IEND',b''))
