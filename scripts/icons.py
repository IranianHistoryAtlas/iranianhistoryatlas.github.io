"""Render the approved logo's SVG geometry into PNG with the standard library."""
import math,re,struct,zlib
from pathlib import Path
from xml.etree import ElementTree as ET
def png_icon(path,size,maskable=False):
    svg=ET.fromstring((Path(__file__).resolve().parents[1]/'pwa/icon.svg').read_text())
    n=size*2
    scale=n/512*(.93 if maskable else 1)
    offset=(n-512*scale)/2
    paper=bytes.fromhex('faf5e8')
    pixels=bytearray(paper)*(n*n)
    def rgb(value):return bytes.fromhex(value.lstrip('#'))
    def pt(x,y):return (x*scale+offset,y*scale+offset)
    def circle(cx,cy,r,col):
        for y in range(max(0,int(cy-r)),min(n,math.ceil(cy+r))):
            span=r*r-(y+.5-cy)**2
            if span<0:continue
            w=math.sqrt(span);a=max(0,math.ceil(cx-w-.5));b=min(n,math.ceil(cx+w-.5))
            if b>a:pixels[3*(y*n+a):3*(y*n+b)]=col*(b-a)
    def segment(a,b,width,col):
        ax,ay=a;bx,by=b;dx=bx-ax;dy=by-ay;rr=width/2
        for y in range(max(0,int(min(ay,by)-rr)),min(n,math.ceil(max(ay,by)+rr))):
            for x in range(max(0,int(min(ax,bx)-rr)),min(n,math.ceil(max(ax,bx)+rr))):
                t=max(0,min(1,((x+.5-ax)*dx+(y+.5-ay)*dy)/(dx*dx+dy*dy))) if dx or dy else 0
                if (x+.5-ax-t*dx)**2+(y+.5-ay-t*dy)**2<=rr*rr:
                    i=3*(y*n+x);pixels[i:i+3]=col
    for el in svg:
        tag=el.tag.split('}')[-1]
        if tag=='rect':continue
        col=rgb(el.attrib['fill'])
        if tag=='circle':
            cx,cy=pt(float(el.attrib['cx']),float(el.attrib['cy']))
            circle(cx,cy,float(el.attrib['r'])*scale,col);continue
        if tag!='path':raise ValueError('Unsupported logo element: '+tag)
        rings=[]
        for ring in el.attrib['d'].split('Z'):
            if not ring.strip():continue
            nums=[float(x) for x in re.findall(r'-?\d+(?:\.\d+)?',ring)]
            rings.append([pt(x,y) for x,y in zip(nums[::2],nums[1::2])])
        edges=[(a,b) for ring in rings for a,b in zip(ring,ring[1:]+ring[:1])]
        for y in range(max(0,int(min(a[1] for a,b in edges))),min(n,math.ceil(max(a[1] for a,b in edges)))):
            yy=y+.5
            hits=sorted(a[0]+(b[0]-a[0])*(yy-a[1])/(b[1]-a[1]) for a,b in edges if (a[1]>yy)!=(b[1]>yy))
            for left,right in zip(hits[::2],hits[1::2]):
                x=max(0,math.ceil(left-.5));z=min(n,math.ceil(right-.5))
                if z>x:pixels[3*(y*n+x):3*(y*n+z)]=col*(z-x)
        if 'stroke' in el.attrib:
            for a,b in edges:segment(a,b,float(el.attrib['stroke-width'])*scale,rgb(el.attrib['stroke']))
    rows=bytearray()
    for y in range(size):
        rows.append(0)
        for x in range(size):
            i=(2*y*n+2*x)*3
            rows.extend((pixels[i+k]+pixels[i+3+k]+pixels[i+3*n+k]+pixels[i+3*n+3+k]+2)//4 for k in range(3))
    def chunk(tag,data):return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data)&0xffffffff)
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(rows,9))+chunk(b'IEND',b''))
