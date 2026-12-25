from PIL import Image
L='brand/logo/';D='crates/crust-desktop/icons/'
big=Image.open(L+'icon-1024.png').convert('RGBA');sm=Image.open(L+'icon-32.png').convert('RGBA')
R=lambda n:Image.open(L+f'icon-{n}.png').convert('RGBA') if n in(16,32,48) else big.resize((n,n),Image.LANCZOS)
for f,n in(('32x32.png',32),('128x128.png',128),('128x128@2x.png',256),('icon.png',1024)):R(n).save(D+f)
sizes=[16,24,32,48,64,128,256];R(256).save(D+'icon.ico',sizes=[(n,n) for n in sizes],append_images=[R(n) for n in sizes[:-1]])
# Mac icons keep a margin round the tile, as Apple's own do.
def mac(n):
  c=Image.new('RGBA',(n,n));k=round(n*.82);c.alpha_composite(big.resize((k,k),Image.LANCZOS),((n-k)//2,(n-k)//2));return c
mac(1024).save(D+'icon.icns',append_images=[mac(n) for n in(32,64,128,256,512)])
R(128).save('apps/admin/public/favicon.png')
