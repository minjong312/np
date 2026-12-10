# 콘솔용 이미지: 실제 게임 화면으로 썸네일(1932×828)·스크린샷(1504×741)·등급분류용 원본 화면을 뽑음. 사용: python3 make-images.py <임시 폴더>
import sys,subprocess,os
T=os.path.abspath(sys.argv[1]); H=os.path.dirname(os.path.abspath(__file__)); src=open(H+'/../../index.html').read()
CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
# 게임 모듈 끝에 붙여 장면을 꾸밈 (컵 3잔, 추출 중)
SCENE='''
startGame('timed'); started=true; timeLeft=34; count=3;
[[3,15,.8,1,1,1],[2,15,.8,1,0,0],[1,15,.45,0,0,0]].forEach(([k,ice,water,shot,lid,sl])=>{const c=makeCup();Object.assign(c,{where:'c'+k,ice,water,shot:!!shot,lid:!!lid,sleeve:!!sl});c.pos.copy(slotPos('c'+k));refreshCup(c);});
'''
V={ # 이름: (너비, 높이, 저장값, 모듈 코드, CSS)
'thumbnail':(966,414,'cheese',SCENE+"mouse.x=650;mouse.y=290;updNdc();",
 "#count,#sign,#done,#drop,#pause,.tag{display:none!important}body::after{content:'주말 점심\\A 카페 알바 체험';white-space:pre;text-align:right;position:fixed;right:36px;top:34px;font:800 54px/1.2 -apple-system,'Apple SD Gothic Neo';color:#fff;paint-order:stroke;-webkit-text-stroke:12px #1a1714}"),
'screenshot-1-play':(752,371,'shiba',SCENE+"mouse.x=520;mouse.y=262;updNdc();",""),
'screenshot-2-home':(752,371,'retriever',"",""),
'screenshot-3-shop':(752,371,'human',"$('shopBtn').click();setTimeout(()=>document.querySelector('.item[data-k=cheese]').click(),200);",""),
'rating-play-1':(844,390,'human',SCENE+"mouse.x=520;mouse.y=262;updNdc();",""),
'rating-play-2':(844,390,'cheese',"$('shopBtn').click();document.querySelector('#ovShop [data-cat=gacha]').click();",""),
}
for k,(w,h,hand,js,css) in V.items():
    ls="localStorage.clear();const L={beans:620,owned:'[\"hand:shiba\",\"hand:retriever\",\"hand:cheese\"]',hand:'%s',best60:5,best3:38.4,bestLap:11.2};for(const k in L)localStorage['aaJangin.'+k]=L[k];window.fetch=()=>Promise.reject(1);"%hand
    if k=='screenshot-3-shop': ls=ls.replace(',\\"hand:cheese\\"','').replace(',"hand:cheese"','')
    html=src.replace('<head>','<head><script>'+ls+'</script><style>.a2hs{display:none!important}'+css+'</style>',1).replace('// 디버그용 (콘솔/테스트)','document.documentElement.classList.add("touch");resize();setTimeout(()=>{'+js+'},300);\n// 디버그용',1)
    f=f'{T}/img-{k}.html'; open(f,'w').write(html); out=f'{H}/images/{k}.png'
    subprocess.run([CH,'--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader',f'--user-data-dir={T}/imgp',f'--window-size={w},{h}','--force-device-scale-factor=2','--virtual-time-budget=5000',f'--screenshot={out}','file://'+f],capture_output=True)
    if k.startswith('screenshot'): subprocess.run(['sips','-c','741','1504',out],capture_output=True)
# 아이콘: icon.svg → 투명 정보 없는 600×600 PNG
f=f'{T}/icon.html'; open(f,'w').write('<body style="margin:0">'+open(H+'/icon.svg').read())
subprocess.run([CH,'--headless=new',f'--user-data-dir={T}/imgp','--window-size=600,600','--force-device-scale-factor=1',f'--screenshot={H}/icon-600.png','file://'+f],capture_output=True)
