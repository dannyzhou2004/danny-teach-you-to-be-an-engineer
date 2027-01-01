/* 计算相位时保留角度的正负，晚到的时间只对当前单一正弦有意义。 */
const BodePhase=(()=>{
  const cases=[{tau:.1,g:2,n:1},{tau:1,g:.5,n:1},{tau:10,g:1,n:2}];
  const f=(v,d=2)=>String(+v.toFixed(d));
  function exact({tau,g,n},w){
    const phi=-n*Math.atan(w*tau);
    return {degrees:phi*180/Math.PI,magnitude:g/Math.hypot(1,w*tau)**n,delay:-phi/w};
  }
  function grade(p,s){
    const center=-Math.log10(p.tau);
    if(Math.abs(s.a-center+1)>1e-8)return 1;
    if(Math.abs(s.b-center-1)>1e-8)return 2;
    if(s.phi!==-90*p.n)return 3;
    return 0;
  }
  function init(ui){
    let i=0,passed=false,frame,drag;
    const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
    const s=U.controls(ui.ctls,ui.id,[
      {k:'a',label:'开始下弯 / (rad/s)',min:-2,max:0,step:.1,v:-1.5,fmt:k=>f(10**k,3)},
      {k:'b',label:'转为水平 / (rad/s)',min:0,max:2,step:.1,v:1.5,fmt:k=>f(10**k,2)},
      {k:'phi',label:'末段相角 / °',min:-180,max:-15,step:5,v:-60}
    ],reset);
    const probe=U.controls(ui.cursor,ui.id,[{k:'read',label:'读频率 / (rad/s)',min:-2,max:2,step:.01,v:0,fmt:k=>f(10**k,4)}],read);
    ui.note.setAttribute('role','status');
    const view=U.canvas(ui.plot,295,({ctx,w,h})=>{
      const F=frame=U.frame(ctx,{x:46,y:26,w:w-68,h:h-74},{xr:[.01,100],yr:[-195,15],xlog:true,yticks:[-180,-135,-90,-45,0]});
      U.text(ctx,$t('相角 / °'),46,10,U.C.mut,'left',12);
      U.text(ctx,$t('角频率 / (rad/s)'),w-20,h-10,U.C.mut,'right',12);
      F.clip();
      U.path(ctx,F,[[.01,0],[10**s.a,0],[10**s.b,s.phi],[100,s.phi]],U.C.gold,2.4,passed?[6,4]:[]);
      if(passed){
        const pts=Array.from({length:301},(_,k)=>{const w=10**(k/75-2);return [w,exact(cases[i],w).degrees];});
        U.path(ctx,F,pts,U.C.blue,2.5);
        const w=10**probe.read,v=exact(cases[i],w);
        U.path(ctx,F,[[w,-195],[w,15]],U.C.mut,1,[3,3]);
        U.dot(ctx,F,w,v.degrees,U.C.blue,5);
      }
      F.unclip();
      U.dot(ctx,F,10**s.a,0,U.C.gold,7);
      U.dot(ctx,F,10**s.b,s.phi,U.C.red,7);
    });
    const cv=view.cv;
    cv.setAttribute('aria-label',$t('相频折线。金点调起点，红点调终点，均可用下方滑块调整。'));
    cv.style.touchAction='pinch-zoom';
    function xy(e){
      const b=cv.getBoundingClientRect();
      return [(e.clientX-b.left)*view.w/b.width,(e.clientY-b.top)*view.h/b.height];
    }
    cv.addEventListener('pointerdown',e=>{
      if(!frame||drag||e.button!==0)return;
      const [x,y]=xy(e),distance=(a,b)=>Math.hypot(x-frame.X(10**a),y-frame.Y(b));
      const d0=distance(s.a,0),d1=distance(s.b,s.phi);
      if(Math.min(d0,d1)>26)return;
      drag={id:e.pointerId,start:d0<d1};cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove',e=>{
      if(e.pointerId!==drag?.id)return;
      const [x,y]=xy(e),box=frame.box;
      const l=Math.round((-2+4*(x-box.x)/box.w)*10)/10;
      const phi=Math.round((15-210*(y-box.y)/box.h)/5)*5;
      s.set(drag.start?{a:clamp(l,-2,0)}:{b:clamp(l,0,2),phi:clamp(phi,-180,-15)});
    });
    cv.addEventListener('lostpointercapture',()=>{drag=null;});
    function read(){
      if(!passed)return;
      const w=10**probe.read,q=exact(cases[i],w);
      const approx=s.phi*clamp((probe.read-s.a)/(s.b-s.a),0,1);
      U.stats(ui.stats,[{l:'折线估计',v:f(approx)+'°'},{l:'精确相角',v:f(q.degrees)+'°'},
        {l:'实际倍率',v:q.magnitude<.001?q.magnitude.toExponential(2):f(q.magnitude,4)},{l:'这个正弦晚到',v:f(q.delay,4)+' s'}]);
      view.redraw();
    }
    function reset(){
      passed=false;ui.cursor.hidden=ui.stats.hidden=true;
      ui.stats.replaceChildren();ui.note.textContent='';view.redraw();
    }
    function task(){
      const p=cases[i],power=p.n===2?'²':'';
      ui.row.textContent=$t`G(s) = ${p.g}/(1 + ${p.tau}s)${power}。先估算转折频率，再画相频折线。`;
      s.set({a:-1.5,b:1.5,phi:-60});
    }
    function button(label,fn){
      const b=document.createElement('button');b.type='button';b.textContent=$t(label);
      b.addEventListener('click',fn);ui.chips.appendChild(b);
    }
    button('核对相角',()=>{
      const p=cases[i],reason=grade(p,s);
      if(reason){
        ui.note.textContent=$t(['','先求 1/τ。相角折线从这个角频率的十分之一开始下降。','起点对了。要跨两个十倍频程，终点在转折角频率的十倍处。','频率范围对了。每个一阶惯性最终贡献 −90°。数清分母里有几份。'][reason]);
        return;
      }
      passed=true;ui.cursor.hidden=ui.stats.hidden=false;
      probe.set({read:-Math.log10(p.tau)});
      ui.note.textContent=$t`折线正确。蓝线给出精确相角，竖线先停在 ${f(1/p.tau)} rad/s。拖动读频率的滑块，比较折线两端的误差。`;
    });
    button('换一道相频题',()=>{i=(i+1)%cases.length;task();});
    task();
  }
  const block={id:'phase-bode',title:'补上波特图的另一半 · 自己画相角',only:'hard',
    ui:'row / plot / ctls / chips / note / cursor / stats',
    how:'先横拖金点，标出相角开始下降的位置。再拖红点，确定末段开始的位置与角度。也可以调滑块。这里用常见的两段水平线与一段斜线近似，每个一阶惯性在转折角频率处贡献 −45°。',
    after:'对 G(s)=K/(1+τs)ⁿ，K 为正，相角是 −n arctan(ωτ)。常用折线从 0.1/τ 到 10/τ 匀速下降，横轴每一格代表频率乘十。把相角换回弧度，再用相角的相反数除以 ω，得到这条稳态正弦晚到的时间。同一对象换个频率，这个时间通常也会变。',
    try:[['第一组把读数放在 10 rad/s，再试 1 rad/s。','前者相角 −45°，晚约 0.0785 s。后者折线估计为 0°，精确值约 −5.71°。']],
    why3:['相角近似与精确值','只知道放大倍数还不能把输出波形放回时间轴。','先画相角的变化趋势，再从精确相角换算单频的峰值间隔。',['合唱时同样响亮也可能慢半拍。','从频率响应判断闭环工作频段的相位落后。']],
    init};
  return {block,cases,exact,grade};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=BodePhase;
