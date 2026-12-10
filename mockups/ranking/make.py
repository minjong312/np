# 랭킹보드 시안: 실제 index.html 사본에 시안 화면만 얹어 PNG로 저장 (이름·기록은 예시). 사용: python3 make.py <임시 폴더>
import sys,subprocess,os
T=sys.argv[1]; src=open('../../index.html').read()
CSS='''<style>
body:has(#rk) #ovStart{display:none}
#rk{position:fixed;inset:0;z-index:9;background:rgba(20,16,12,.86);color:#fff;display:flex;flex-direction:column;align-items:center;padding:12px 14px 10px;box-sizing:border-box}
#rk .top{width:100%;display:flex;align-items:center;justify-content:center;position:relative;height:44px;flex-shrink:0}
#rk .backBtn{position:absolute;left:0;top:0;width:44px;height:44px}
#rk .seg{display:flex;gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,255,.1)}
#rk .seg b{padding:9px 20px;border-radius:999px;font-size:14px;color:rgba(255,255,255,.6)} #rk .seg b.on{background:#fff;color:#1a1714}
.ls{width:540px;margin-top:10px;flex:1;min-height:0;overflow:hidden;-webkit-mask-image:linear-gradient(#000 88%,transparent)}
.r{display:flex;align-items:center;height:36px;padding:0 16px;font-size:14px;font-variant-numeric:tabular-nums}
.r+.r{box-shadow:0 -1px 0 rgba(255,255,255,.08)} .r i{font-style:normal;width:44px;font-weight:700;color:rgba(255,255,255,.55)} .r span{flex:1} .r em{font-style:normal;font-weight:700}
.r.t i,.r.t em{color:#ffd27a} .me{width:540px;box-sizing:border-box;background:#ffd27a;color:#1a1714;height:42px;border-radius:999px;margin-top:8px;flex-shrink:0;font-weight:700} .me i{color:#1a1714!important}
.two{display:flex;gap:26px;width:780px;flex:1;min-height:0;margin-top:8px}.two .ls,.two .me{width:100%}.two .rt{flex:1;display:flex;flex-direction:column;min-height:0}
.pod{width:350px;display:flex;align-items:flex-end;justify-content:center;gap:8px}.p{width:108px;text-align:center;font-size:13px;display:flex;flex-direction:column;align-items:center}
.p svg{display:block;margin-bottom:-3px}.p .bx{width:100%;background:#2e2925;border-radius:12px 12px 0 0;padding-top:8px;box-sizing:border-box}.p .bx b{display:block;font-size:17px;color:#ffd27a;font-variant-numeric:tabular-nums}.p .n{font-size:20px;font-weight:800;color:rgba(255,255,255,.5);margin-top:2px}
</style>'''
N=['라떼곰','얼음왕','샷추가요','동네사장님','찹츄아빠','카페인중독','물80퍼','홀더요정','새벽네시','뚜껑장인']
D={'1분 도전':(['9잔','8잔','8잔','7잔','7잔','6잔','6잔','6잔','5잔','5잔'],'128위','3잔'),
'3잔 도전':(['0:24.1','0:25.8','0:27.3','0:29.0','0:30.6','0:31.2','0:33.9','0:35.5','0:36.1','0:38.4'],'74위','0:52.7'),
'연습':(['12시간 40분','9시간 5분','7시간 52분','6시간 11분','5시간 30분','4시간 48분','3시간 20분','2시간 57분','2시간 14분','1시간 39분'],'211위','18분')}
top=lambda t:'<div class="top"><button class="backBtn"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="seg">'+''.join(f'<b class="{"on" if k==t else ""}">{k}</b>' for k in D)+'</div></div>'
row=lambda i,n,s,c='':f'<div class="r {c}"><i>{i}</i><span>{n}</span><em>{s}</em></div>'
def A(t):
    s,r,m=D[t]; return top(t)+'<div class="ls">'+''.join(row(i+1,N[i],v,'t' if i<3 else '') for i,v in enumerate(s))+'</div>'+row(r,'나',m,'me')
def paw(f,l,sock,st,h):
    x=f'<svg width="62" height="{h}" viewBox="0 0 62 {h}"><path d="M14 {h+9} V42 C5 36 4 20 12 15 C14 5 25 4 28 9 C31 4 42 4 46 10 C57 13 58 34 49 42 V{h+9}Z" fill="{f}" stroke="{l}" stroke-width="4"/>'
    if sock: x+='<path d="M8.5 34 C5 25 8 17 13.500 16 C15 7 25 6 28 12 C32 6 41 6 44.500 12 C54 15 55 27 51.500 34Z" fill="#fff6ea"/>'
    if st: x+=f'<path d="M34 42h14M36 50h11" stroke="{st}" stroke-width="4" stroke-linecap="round"/>'
    return x+f'<path d="M23 11v9M38 11v9" stroke="{l}" stroke-width="3.500" stroke-linecap="round"/></svg>'
def Bv(t):
    s,r,m=D[t]; P=[(1,78,paw('#e8913f','#b0601d',1,0,66)),(0,104,paw('#f2d39b','#c99a55',0,0,86)),(2,62,paw('#f3a95a','#c3772c',0,'#d27d2e',62))]
    pod=''.join(f'<div class="p">{g}<div class="bx" style="height:{h+26}px">{N[i]}<b>{s[i]}</b>'+(f'<div class="n">{i+1}</div>' if h else '')+'</div></div>' for i,h,g in P)
    return top(t)+f'<div class="two"><div class="pod">{pod}</div><div class="rt"><div class="ls">'+''.join(row(i+1,N[i],s[i]) for i in range(3,10))+'</div>'+row(r,'나',m,'me')+'</div></div>'
V={'0-home':None,'A-1min':A('1분 도전'),'A-3cups':A('3잔 도전'),'A-practice':A('연습'),'B-1min':Bv('1분 도전'),'B-practice':Bv('연습')}
for k,h in V.items():
    x=f'<div id="rk">{h}</div>' if h else ''
    js='' if h else "<script>const q=document.querySelector('#ovStart .soundSw');q.insertAdjacentHTML('afterend','<button class=\"btn btn-secondary\" style=\"flex-direction:row;gap:8px\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><rect x=\"2\" y=\"11\" width=\"6\" height=\"10\" rx=\"1.500\"/><rect x=\"9\" y=\"4\" width=\"6\" height=\"17\" rx=\"1.500\"/><rect x=\"16\" y=\"14\" width=\"6\" height=\"7\" rx=\"1.500\"/></svg>랭킹보드</button>')</script>"
    f=f'{T}/rk-{k}.html'; open(f,'w').write(src.replace('</head>',CSS+'</head>',1).replace('</body>',x+js+'</body>'))
    subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader',f'--user-data-dir={T}/rkprofile','--window-size=844,390','--force-device-scale-factor=2','--virtual-time-budget=4000',f'--screenshot={os.getcwd()}/{k}.png','file://'+f],capture_output=True)
