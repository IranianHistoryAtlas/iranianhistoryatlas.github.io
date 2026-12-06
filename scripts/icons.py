"""Rasterize the atlas's map-and-timeline mark with standard-library Python.
Geometry is taken from the public-domain Natural Earth Iran polygon in geo/earth.json,
using a locally scaled equirectangular projection. Bands are abstract time layers.
"""
import math
import struct
import zlib

MAP=[[19.18,37.25],[17.8,35.71],[17.78,34.14],[16.98,34.14],[17.39,32.02],[16.11,29.78],[13.05,28.17],[11.33,25.38],[11.9,23.09],[13.16,22.07],[12.97,20.36],[11.34,19.47],[9.72,15.97],[8.36,13.62],[8.85,12.71],[8.07,9.34],[9.78,8.5],[10.17,9.61],[11.43,10.97],[13.14,11.36],[14.04,11.27],[16.98,9.1],[17.91,8.88],[18.65,9.75],[17.79,11.2],[19.34,12.74],[19.97,12.59],[20.75,14.76],[23.12,15.37],[24.85,16.84],[28.39,17.35],[32.28,16.57],[32.52,15.89],[34.71,15.32],[36.48,13.64],[38.15,13.72],[39.24,13.18],[41.01,13.45],[43.77,14.94],[45.76,15.26],[48.61,17.86],[50.46,17.96],[50.68,20.44],[49.67,24.1],[48.98,26.24],[50.07,26.67],[49,28.28],[49.82,30.62],[50.01,32.49],[51.9,32.98],[52.1,34.88],[49.84,37.54],[51.08,39.09],[52.08,40.86],[54.46,42.15],[54.53,44.74],[55.72,45.22],[55.93,46.57],[52.33,48.09],[51.4,51.5],[46.71,50.61],[43.99,49.94],[41.18,49.55],[40.12,45.95],[38.92,45.43],[37.01,45.96],[34.5,47.38],[31.45,46.41],[28.94,44.15],[26.54,43.31],[24.87,40.52],[23.03,36.6],[21.69,37.08],[20.11,36.11],[19.18,37.25]]
BANDS=[{"color":"#e6c898","points":[[5,26],[14,21],[23,19],[32,22],[41,25],[50,22],[59,20],[59,55],[5,55]]},{"color":"#a4ab91","points":[[5,34],[14,29],[23,27],[32,31],[41,26],[50,26],[59,30],[59,55],[5,55]]},{"color":"#9dbbc3","points":[[5,40],[14,36],[23,39],[32,41],[41,36],[50,37],[59,43],[59,55],[5,55]]}]
PAPER=(250,245,232)
INK=(36,63,82)
LAND=(243,231,208)

def png_icon(path,size,maskable=False):
    # Draw at double resolution and average for antialiasing.
    n=size*2
    scale=n/64*(.76 if maskable else 1)
    offset=(n-64*scale)/2
    pixels=bytearray(PAPER)*(n*n)
    def color(value):
        return tuple(bytes.fromhex(value.lstrip('#')))
    def polygon(points,fill,mask=None):
        p=[(x*scale+offset,y*scale+offset) for x,y in points]
        edges=list(zip(p,p[1:]+p[:1]))
        for y in range(max(0,int(min(v[1] for v in p))),min(n,math.ceil(max(v[1] for v in p)))):
            yy=y+.5
            hits=sorted(a+(c-a)*(yy-b)/(d-b) for (a,b),(c,d) in edges if (b>yy)!=(d>yy))
            for a,b in zip(hits[::2],hits[1::2]):
                for x in range(max(0,math.ceil(a-.5)),min(n,math.ceil(b-.5))):
                    idx=y*n+x
                    if mask is None or mask[idx]:pixels[idx*3:idx*3+3]=bytes(fill)
    def line(a,b,width,fill):
        ax,ay=[v*scale+offset for v in a];bx,by=[v*scale+offset for v in b]
        dx,dy=bx-ax,by-ay;rr=width*scale/2
        for y in range(max(0,int(min(ay,by)-rr)),min(n,math.ceil(max(ay,by)+rr))):
            for x in range(max(0,int(min(ax,bx)-rr)),min(n,math.ceil(max(ax,bx)+rr))):
                t=max(0,min(1,((x+.5-ax)*dx+(y+.5-ay)*dy)/(dx*dx+dy*dy))) if dx or dy else 0
                if (x+.5-ax-t*dx)**2+(y+.5-ay-t*dy)**2<=rr*rr:
                    i=(y*n+x)*3;pixels[i:i+3]=bytes(fill)
    polygon(MAP,LAND)
    mask=bytearray(pixels[i:i+3]==bytes(LAND) for i in range(0,len(pixels),3))
    for band in BANDS:polygon(band['points'],color(band['color']),mask)
    for a,b in zip(MAP,MAP[1:]+MAP[:1]):line(a,b,1.8,INK)
    line((7,34),(55,34),4.7,PAPER)
    line((7,34),(55,34),2.4,INK)
    for x in (10,20,30,40,50):
        line((x,34),(x,34),6.2,INK)
        line((x,34),(x,34),3.2,PAPER)
    polygon([(54,30.8),(59,34),(54,37.2)],INK)
    rows=bytearray()
    for y in range(size):
        rows.append(0)
        for x in range(size):
            i=(2*y*n+2*x)*3
            rows.extend((pixels[i+k]+pixels[i+3+k]+pixels[i+3*n+k]+pixels[i+3*n+3+k]+2)//4 for k in range(3))
    def chunk(tag,data):
        return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data)&0xffffffff)
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(rows,9))+chunk(b'IEND',b''))
