/* 三次观察同一段 1 V 短脉冲。时间用 s，转速用 rad/s，频率用 Hz。 */
const PulseLab=(()=>{
  const f=(v,d=4)=>String(+v.toFixed(d));
  const trace=(points,color='blue',dash)=>({points,color,dash});
  const sample=(end,fn,n=300)=>Array.from({length:n+1},(_,i)=>[i*end/n,fn(i*end/n)]);
  const dot=(x,y,color='gold')=>({x,y,color});
  const stat=(l,x)=>({l,v:f(x)});
  const settings=[
    {label:'短按 0.2 s',h:.2,d:0,v:0},{label:'长按 0.5 s',h:.5,d:0,v:0},
    {label:'短按 · 推迟 0.1 s',h:.2,d:.1,v:0},{label:'短按 · 带初速 0.5',h:.2,d:0,v:.5}
  ];
  const stations=[['ch4','pulse-l','第 4 章 · 算连续速度'],['ch10','pulse-f','第 10 章 · 看输入频谱'],['ch16','pulse-z','第 16 章 · 按拍读速度']];
  const links={};
  function link(ui,j,choose){
    const [chapter]=stations[j],root=ui.el.closest('[data-view]');
    let code=0;
    const items=(j===0?[0,1,3,2]:[0,1,2,3]).map(k=>({k:String(k),label:settings[k].label}));
    const change=k=>{code=+k;choose(settings[code]);};
    const set=U.chips(ui.chips,items,change,'0');
    function jump(){
      ui.el.tabIndex=-1;ui.el.focus({preventScroll:true});ui.el.scrollIntoView({block:'start'});
    }
    links[chapter]=k=>{set(String(k));change(k);jump();};
    function button(container,text,fn){
      const b=container.appendChild(document.createElement('button'));
      b.type='button';b.textContent=$t(text);b.addEventListener('click',fn);
    }
    const bar=document.createElement('div');bar.className='ctl-actions pulse-links';
    const intro=document.createElement('span');intro.textContent=$t('把当前设置带去');bar.appendChild(intro);
    for(const [target,,name] of stations)if(target!==chapter)button(bar,name,()=>{
      addEventListener('hashchange',()=>requestAnimationFrame(()=>{
        if(location.hash==='#'+target)links[target]?.(code);
      }),{once:true});
      location.hash=target;
    });
    ui.row.after(bar);
    const anchor=root.querySelector('.keys')||root.querySelector('.lede');
    if(anchor){
      const row=document.createElement('div');row.className='ctl-actions pulse-jump hard';     // 三组短电压实验都只在硬核里，章首的按钮跟着收
      anchor.after(row);
      button(row,$t`短电压实验 · ${$t(stations[j][2])}`,jump);
    }
  }
  const box=(d,h,end)=>trace([[0,0],[d,0],[d,1],[d+h,1],[d+h,0],[end,0]],'mut',[4,3]);
  const step=t=>t<=0?0:-Math.expm1(-2*t);
  function split(t,h,v0,d=0){
    const free=v0*Math.exp(-2*t),on=step(t-d),off=step(t-(d+h));
    return {free,on,off,y:free+on-off};
  }
  function spectrum(freq,h,d){
    const x=Math.PI*freq*h,a=x===0?h:h*Math.sin(x)/x,angle=-2*Math.PI*freq*(d+h/2);
    return {re:a*Math.cos(angle),im:a*Math.sin(angle),mag:Math.abs(a)};
  }
  function samples(n,wait,T,v0=0){
    const a=Math.exp(-2*T);
    let y=v0;
    return Array.from({length:11},(_,k)=>{
      const u=+(k>=wait&&k<wait+n),v=y,t=k*T;
      y=a*v+(1-a)*u;
      return {k,t,u,v,next:y,check:v0*Math.exp(-2*t)+step((k-wait)*T)-step((k-wait-n)*T)};
    });
  }
  const laplace={
    id:'pulse-l',only:'hard',title:'同一段短电压 ① · 松开按钮，转速会立刻归零吗？',
    ui:'chips / ctls / plot + plot2 / stats / row',
    how:['给 0.5v′+v=u 加 1 V，按住 h 秒。把电压写成两个单位阶跃之差。第一项现在接通，第二项从 h 秒开始扣掉。先看灰虚线电压和蓝线速度，再看两条阶跃响应如何相减。时间滑块控制金点。',
      '给电机通一小会儿电。把金点拖到松手的一刻，再向右走一点。第一张图里灰虚线是电压，蓝线是转速。第二张图里蓝线是一直按住的效果，红线是松手后要扣掉的那一份。'],
    after:['从零秒按下时，单边变换给出 (s+2)V=2(1−e^{−hs})/s+v₀。记 g(t) 为从零开始的单位阶跃响应，负时间取零。则 v=v₀e^{−2t}+g(t)−g(t−h)。撤销只移动被减去的那一项。若整个按钮动作推迟 d 秒，两个阶跃都要平移，初速项保持原样。第 10 章会拆这段电压的频率，第 16 章会按拍读转速。',
      '松手时电压一下子回到零，速度还连着上一刻。松手后每过半秒，转速约剩原来的 37%。第 10 章看这段电压里有什么节奏，第 16 章用电脑一拍一拍读它。'],
    why3:['延迟阶跃','开关能瞬间动作，转速需要时间改变。','把一次短按拆成一次接通和一次延迟撤销，另算原来就在转的那一份。',['松开车上的加速踏板，车还会向前走。','核对驱动器关断后一段时间的速度读数。']],
    try:[['选短按，比较 0.2 s 和 0.7 s 的速度。','分别约为 0.3297 和 0.1213 rad/s。再选带初速，先看零秒的读数。']],
    init(ui){
      let h=.2,v0=0,d=0;
      const s=U.controls(ui.ctls,ui.id,[{k:'t',label:'读表时刻 / s',min:0,max:1.5,step:.01,v:.2}],draw);
      const at=t=>split(t,h,v0,d);
      const speed=Ctl.plot(ui.plot,()=>({xr:[0,1.5],yr:[-.06,1.12],xlabel:'',ylabel:'电压 / V · 转速 / (rad/s)　横轴 t / s',
        traces:[box(d,h,1.5),trace(sample(1.5,t=>at(t).y))],marks:[dot(s.t,at(s.t).y)]}));
      const parts=Ctl.plot(ui.plot2,()=>({xr:[0,1.5],yr:[-.06,1.12],ylabel:'接通与撤销各自的响应 / (rad/s)',
        traces:[trace(sample(1.5,t=>at(t).on)),trace(sample(1.5,t=>at(t).off),'red')],
        marks:[dot(s.t,at(s.t).on,'blue'),dot(s.t,at(s.t).off,'red')]}));
      function draw(){
        const q=at(s.t);
        speed.redraw();parts.redraw();
        U.stats(ui.stats,[stat('原有转速留下的',q.free),stat('接通带来的',q.on),stat('撤销要扣的',q.off),stat('实际转速 / (rad/s)',q.y)]);
        ui.row.textContent=$t`${f(s.t,2)} s 时，${f(q.free,3)} + ${f(q.on,3)} − ${f(q.off,3)} ≈ ${f(q.y,3)} rad/s。`+
          (s.t<d?$t('尚未按下，接通和撤销两项均为零。'):s.t<d+h-1e-10?$t('还没松手，第三项为零。'):Math.abs(s.t-d-h)<1e-10?$t('正好松手。此刻电压降到零，撤销那一份刚从零开始。'):$t('已经松手。接通和撤销两项越来越接近，原有的转速也在衰减。'));
      }
      link(ui,0,q=>{h=q.h;v0=q.v;d=q.d;draw();});
      draw();
    }
  };
  const fourier={
    id:'pulse-f',only:'hard',title:'同一段短电压 ② · 只按一次，能测到哪些节奏？',
    ui:'chips / ctls / plot + plot2 / stats / row',
    how:['把第 4 章的单次脉冲投到 cos(2πft) 和 −sin(2πft) 上。这次在整条时间轴上积分，得到连续频谱 U(f)。左图只在有电压时累计蓝、红两条线各自的有符号面积，右图画两数合成的模。f 用 Hz，ω=2πf。',
      '这次只按一下。第一张图的灰虚线是电压，蓝线和红线是两把相差四分之一圈的尺子乘上电压。分别数各条线在零线上下的面积，上面算正，下面算负。第二张图的金点显示两个读数合起来有多大。'],
    after:['脉冲从 d 开始、宽 h，有 U(f)=h·sin(πfh)/(πfh)·e^{−j2πf(d+h/2)}，f=0 取极限 h。它的单位是 V·s。这里算单次输入的连续频谱。周期级数才取离散谐波并按周期归一化。系统的频率响应 G(jω) 还要另算。',
      '按得久，慢节奏的累计值更大，第一个完全抵掉的频率也更低。整段推迟，两个面积会变，合起来的长度不变。这里量的是输入，电机能跟上多少还得看它自己的反应。'],
    why3:['单次脉冲的傅里叶变换','孤立的一次动作没有必须重复的周期。','逐个频率累加正交分量，用长度表示大小，方向保留早晚。',['敲一下桌子也能同时听到不同的音高。','区分输入脉冲本身缺少某个频率和被测对象在该频率衰减。']],
    try:[['短按时试 5 Hz，再选长按试 2 Hz。最后回到 1 Hz，比较短按与推迟。','前两次在通电期间正好走完一圈，两项同时抵消。推迟 0.1 s 会转过 −36°，长度不变。']],
    init(ui){
      let h=.2,d=0,v0=0;
      const s=U.controls(ui.ctls,ui.id,[{k:'freq',label:'试探频率 f / Hz',min:0,max:10,step:.1,v:1}],draw);
      function part(fn,color){
        const pts=sample(h,t=>fn(2*Math.PI*s.freq*(t+d)),200).map(([t,y])=>[t+d,y]);
        return trace([[0,0],[d,0],...pts,[d+h,0],[.6,0]],color);
      }
      const time=Ctl.plot(ui.plot,()=>({xr:[0,.6],yr:[-1.15,1.16],ylabel:'蓝 · 余弦投影　红 · 负正弦投影',
        traces:[box(d,h,.6),part(Math.cos,'blue'),part(x=>-Math.sin(x),'red')]}));
      const freq=Ctl.plot(ui.plot2,()=>({xr:[0,10],yr:[-.025,.55],xlabel:'',ylabel:'|U(f)| / (V·s)　横轴 f / Hz',
        traces:[trace(sample(10,x=>spectrum(x,h,d).mag))],marks:[dot(s.freq,spectrum(s.freq,h,d).mag)]}));
      function draw(){
        const q=spectrum(s.freq,h,d),zero=q.mag<1e-10;
        time.redraw();freq.redraw();
        U.stats(ui.stats,[stat('实部 · 蓝色面积',q.re),stat('虚部 · 红色面积',q.im),stat('合成长度 / (V·s)',q.mag),
          {l:'相角',v:zero?$t('无定义'):f(Math.atan2(q.im,q.re)*180/Math.PI,1)+'°'}]);
        ui.row.textContent=(v0?$t('初速会改变电机响应，输入电压的频谱和普通短按相同。'):'')+$t`通电 ${h} s，试探线转过 ${f(s.freq*h,2)} 圈。`+(s.freq===0?$t('零频率时蓝线恒为 1，读到的就是脉冲面积。'):
          zero?$t('完整的圈数让正负面积抵消。长度为零，不能从中读相角。'):
          $t`第一处完全抵消在 ${1/h} Hz。把滑块移到这里，看看两项还剩多少。`);
      }
      link(ui,1,q=>{h=q.h;d=q.d;v0=q.v;draw();});
      draw();
    }
  };
  const z={
    id:'pulse-z',only:'hard',title:'同一段短电压 ③ · 哪一拍读到最高转速？',
    ui:'chips / ctls / plot / stats / row',
    how:['固定周期 T=0.1 s，先读 v[k] 再写 u[k]。短按的 U(z)=1+z⁻¹，长按则多出三项，整段推迟一拍就再乘 z⁻¹。蓝点按差分方程递推，灰虚线按第 4 章的连续解独立计算。移动滑块核对关断前后。',
      '每 0.1 秒记一次速度，记完才改电压。灰虚线是电机实际走过的曲线，蓝点是电脑记下的值。短按只通两拍，猜猜读数最高时，这一拍的电压是开着还是关着。'],
    after:['零初值下 V(z)=G(z)U(z)，G(z)=(1−a)z⁻¹/(1−az⁻¹)，a=e^{−0.2}。G 里的一个后移来自电机要走过一拍，U 里的后移来自何时按下。两者各算一次。若起始转速不为零，V(z) 还要加上 v₀/(1−az⁻¹)。这里开、关都对齐采样时刻，拍间电压保持不变。',
      '第 4 章算任意时刻的速度，第 10 章看输入里有什么节奏，这里只记钟响时的速度。松手那一拍读到的，恰好是上一拍通电积累出的最高值。'],
    why3:['输入的后移和对象的后移','把开关时间和读表时间弄混，会提前或推迟整条曲线。','先从每一拍的电压写出输入序列，再用旧速度和本拍电压去算下次读数。',['拍照之后才改变动作，下一张才能拍到变化。','比较控制器指令日志和编码器采样时间戳。']],
    try:[['选短按，比较 k=1、2、3。再推迟一拍。','最高读数约 0.3297 rad/s，从 k=2 移到 k=3。']],
    init(ui){
      const T=.1;
      let n=2,d=0,v0=0,rows=samples(n,d,T);
      const s=U.controls(ui.ctls,ui.id,[{k:'k',label:'当前拍号 k',min:0,max:10,step:1,v:2}],draw);
      const view=Ctl.plot(ui.plot,()=>({xr:[-.025,1.025],yr:[-.04,.72],ylabel:'转速 / (rad/s)',
        traces:[trace(sample(1,t=>v0*Math.exp(-2*t)+step(t-d*T)-step(t-(d+n)*T)),'mut',[4,3])],
        marks:rows.map(q=>dot(q.t,q.v,q.k===s.k?'gold':'blue'))}));
      function draw(){
        const q=rows[s.k],a=Math.exp(-2*T);
        view.redraw();
        U.stats(ui.stats,[stat('本拍电压 / V',q.u),stat('本拍转速',q.v),stat('连续解在此刻的值',q.check),stat('下拍转速',q.next)]);
        const input=d?'z⁻¹ + z⁻²':n===2?'1 + z⁻¹':'1 + z⁻¹ + z⁻² + z⁻³ + z⁻⁴';
        ui.row.textContent=(v0?$t('从 v[0]=0.5 开始递推，输入序列不变。'):'')+$t`U(z) = ${input}。v[${q.k+1}] ≈ ${f(a)} × ${f(q.v)} + ${f(1-a)} × ${q.u} ≈ ${f(q.next)}。`+
          (s.k===d+n?$t('刚刚松手。此刻转速最高，下一拍才读到下降。'):s.k<d?$t('还没有按下。'):q.u?$t('这一拍通电，下一次读数还会上升。'):$t('这一拍没有通电，原有速度继续衰减。'));
      }
      link(ui,2,q=>{n=Math.round(q.h/T);d=Math.round(q.d/T);v0=q.v;rows=samples(n,d,T,v0);draw();});
      draw();
    }
  };
  return {laplace,fourier,z,split,spectrum,samples};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=PulseLab;
