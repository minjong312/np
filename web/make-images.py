# MS 스토어용 PC 화면 사진(1920×1080). 사용: python3 make-images.py <임시 폴더>
import sys,subprocess,os
T=os.path.abspath(sys.argv[1]); H=os.path.dirname(os.path.abspath(__file__)); src=open(H+'/../index.html').read()
CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
# 게임 모듈 끝에 붙여 장면을 꾸밈 (컵 3잔, 추출 중)
SCENE='''
startGame('timed'); started=true; timeLeft=34; count=3;
[[3,15,.8,1,1,1],[2,15,.8,1,0,0],[1,15,.45,0,0,0]].forEach(([k,ice,water,shot,lid,sl])=>{const c=makeCup();Object.assign(c,{where:'c'+k,ice,water,shot:!!shot,lid:!!lid,sleeve:!!sl});c.pos.copy(slotPos('c'+k));refreshCup(c);});
'''
V={
'ms-1-play':(1280,720,'shiba',SCENE+"mouse.x=880;mouse.y=500;updNdc();",""),
'ms-2-home':(1280,720,'retriever',"",""),
'ms-3-shop':(1280,720,'human',"$('shopBtn').click();setTimeout(()=>document.querySelector('.item[data-k=cheese]').click(),200);",""),
}
os.makedirs(H+'/images',exist_ok=True)
for k,(w,h,hand,js,css) in V.items():
    ls="localStorage.clear();const L={beans:620,owned:'[\"hand:shiba\",\"hand:retriever\",\"hand:cheese\"]',hand:'%s',best60:5,best3:38.4,bestLap:11.2};for(const k in L)localStorage['aaJangin.'+k]=L[k];window.fetch=()=>Promise.reject(1);"%hand
    if k=='ms-3-shop': ls=ls.replace(',\\"hand:cheese\\"','').replace(',"hand:cheese"','')
    html=src.replace('<head>','<head><script>'+ls+'</script><style>.a2hs{display:none!important}'+css+'</style>',1).replace('// 디버그용 (콘솔/테스트)','setTimeout(()=>{'+js+'},300);\n// 디버그용',1)
    f=f'{T}/img-{k}.html'; open(f,'w').write(html); out=f'{H}/images/{k}.png'
    subprocess.run([CH,'--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader',f'--user-data-dir={T}/imgp',f'--window-size={w},{h}','--force-device-scale-factor=1.5','--virtual-time-budget=5000',f'--screenshot={out}','file://'+f],capture_output=True)
