(() => {
  const { worked:{numeric:q,plot,line,f} }=ControlLesson;
  const A='交越与裕度', B='奈奎斯特数圈', C='时滞与灵敏度', D='裕度与时域复核';
  const loop=(K,tau=0)=>Ctl.series(Ctl.series(Ctl.gain(K),Ctl.motor()),tau?Ctl.tf([1],[tau,1]):Ctl.gain(1));
  const R=Math.PI/180;
  function bode(el,g,w,kind,delay=0){
    let step=-1;
    const xr=[.06,22],curve=Ctl.sweep(g,{lo:xr[0],hi:xr[1],delay});
    const a=el.appendChild(document.createElement('div')),b=el.appendChild(document.createElement('div'));
    const marks=[{w,color:'gold'}];
    const head=curve.find(p=>p.w>=w)||curve.at(-1),selected=Ctl.frequencyPoint(g,w,head.base,delay);
    const v=Ctl.bode(a,b,()=>({xr,curve,levels:kind==='pm'?{db:0}:kind==='gm'?{phase:-180}:{},
      marks:step>=0?marks:[],selected:step>=1?selected:null}));
    return {step(i){step=i;v.redraw();}};
  }
  function plane(el,g,{indent=false,delay=0,w}={}){
    let s=-1;
    const c=Ctl.nyquist(g,{indent,delay}), p=w?Ctl.evalAt(g,0,w,delay):null;
    const data=Ctl.nyquistPlot(el,()=>({curve:s<0?{minus:[],plus:[],outside:[],bridge:[]}:
      s<1?{...c,minus:[],outside:[],bridge:[]}:c,xr:[-3,.6],yr:[-2.2,2.2],point:s>=2?p:null}));
    return {step(i){s=i;data.redraw();}};
  }
  function delayed(el,K,L,safe){
    const end=20, a=Ctl.delayMotor(K,L,{end,dt:.012}), b=Ctl.delayMotor(K,safe,{end,dt:.012});
    return plot(el,{xr:[0,end],traces:[{points:b,color:'blue',from:0},{points:a,color:'red',from:1},line(end,1,'gold',2)]});
  }

  function gainChoice(el,v){
    let i=-1;
    const xr=[.06,22],g=loop(v.K,v.tau),edge=loop(v.kc,v.tau);
    const a=el.appendChild(document.createElement('div')), b=el.appendChild(document.createElement('div'));
    const model=Ctl.sweep(g,{lo:xr[0],hi:xr[1]}), boundary=Ctl.sweep(edge,{lo:xr[0],hi:xr[1]});
    const w=Ctl.margins(g).wc, h=model.find(p=>p.w>=w)||model.at(-1), mark=Ctl.frequencyPoint(g,w,h.base);
    const view=Ctl.bode(a,b,()=>({
      xr, curve:i<1?boundary:model, approx:i===1?boundary:[],
      marks:i===0?[{w:v.w,color:'gold'}]:[], levels:{db:0,phase:-180}, selected:i>=2?mark:null
    }));
    return {step(n){i=n;view.redraw();}};
  }
  function known(K){
    const w=Math.sqrt(2*(Math.sqrt(1+K*K)-1)), phi=90-Math.atan(w/2)/R;
    return {w,phi,lag:phi*R/w,z:1/Math.sqrt(2*K)};
  }

  Drill.add('ch11',[
    q('pm-read',1,[A],'在 1 倍读角度距离',{ph:[-115,-128,-141],w:[.9,1.57,2.5]},
      v=>({pm:180+v.ph,rad:(180+v.ph)*R}),
      v=>$t`图上 ${v.w} rad/s 处的开环幅值为 1，连续相位 ${v.ph}°。求相位裕度及弧度值。`,
      [['相位裕度','pm','°'],['同一角度','rad','rad']],
      [['先定位单位倍率',v=>$t`单位倍率层为 0 dB。在 ${v.w} rad/s 对齐下图，读得 ${v.ph}°。`],
        ['量到 −180° 的角度间隔',v=>$t`得到 ${v.pm}°，乘 π/180 换为 ${f(v.rad,4)} rad。`]],
      '把所得角度从图上相位中减去，应刚好到 −180°。','在 1 倍处取相位。','在反向频率读相位裕度。'),
    q('gain-read',1,[A],'正好反向后还能放大几倍',{amp:[.25,.5,.2],w:[2,3,4]},
      v=>({factor:1/v.amp,db:-Ctl.db(v.amp)}),
      v=>$t`开环反向交越是 ${v.w} rad/s，开环倍率 ${v.amp}。求幅值裕度的倍数和分贝。`,
      [['幅值裕度','factor','倍'],['分贝','db','dB']],
      [['先量两个倍率相乘才回到 1',v=>$t`把 ${v.amp} 放大 ${v.factor} 倍正好到 1。`],
        ['用分贝写同一个比例',v=>$t`20log₁₀${v.factor} 约为 ${f(v.db,2)} dB。`]],
      '先将原幅值乘计算的倍数应为 1，再把原分贝加上余量应为 0 dB。','反向处读增益余量。','把当前倍率当成余量。',
      (e,v)=>{const t=Math.sqrt(3)/v.w;return bode(e,Ctl.tf([v.amp*8],[t**3,3*t*t,3*t,1]),v.w,'gm');}),
    q('count-stable',1,[B],'稳定的理想回路要转几圈',{K:[1,2,4]},
      v=>({p:0,n:0,z:0}),
      v=>$t`理想传感器，电机的开环 L(s)=${v.K}/[s(0.5s+1)]。闭合完整的奈奎斯特轨迹，给出开环右边极点数、净顺时针圈数和闭环右边极点数。`,
      [['P','p'],['N','n'],['Z','z']],
      [['先看右半平面里的开环点','原点通过右侧小弧排除，其余开环根在 −2，所以 P=0。'],
        ['镜像和补弧合起来走一遍','本例曲线不围红点，所以 N=0，Z=0+0=0。']],
      '闭环分母 s²+2s+2K 的根实部为 −1，两根都在左边。','沿完整轨迹一次计数。','把原点算进 P。',
      (e,v)=>plane(e,loop(v.K),{indent:true,w:known(v.K).w})),
    q('delay-angle',1,[A,C],'把等候时间换成落后角',{w:[2,4,5],L:[.15,.2,.3]},
      v=>({rad:v.w*v.L,deg:v.w*v.L/R}),
      v=>$t`一条固定频率 ${v.w} rad/s 的开环响应加 ${v.L} s 纯滞后。求多落后的弧度和度数，填写正量。`,
      [['多落后','rad','rad'],['多落后','deg','°']],
      [['先算等待里转过的角',v=>$t`每秒转 ${v.w} 弧度，等 ${v.L} 秒共 ${f(v.rad)} rad。`],
        ['再把弧度换成度',v=>$t`除以 π/180，得到 ${f(v.deg,2)}°。`]],
      '将多落后角除以一圈 360°，应等于等待时间除以这一频率的周期。','纯等待只增加落后。','把 ω 当成 Hz 使用。',
      (e,v)=>bode(e,Ctl.gain(1),v.w,'lag',v.L)),
    q('slow-critical',2,[A,B],'慢测量的幅值余量到哪里用完',{K:[3,4,6],tau:[.1,.2,.25]},
      v=>{const w=Math.sqrt(2/v.tau),kc=1/v.tau+2;return {w,kc,gm:kc/v.K};},
      v=>$t`电机用时间常数 ${v.tau} s 的传感器，当前 K=${v.K}。求相位达到 −180° 的角频率、临界 K 和当前的幅值裕度。`,
      [['相位交越','w','rad/s'],['临界 K','kc'],['幅值裕度','gm','倍']],
      [['让分母虚部消失并检查实部为负',v=>$t`虚部为 ω−0.5τ_mω³，非零解为 ${f(v.w)} rad/s。代回实部为 −${v.kc}。`],
        ['到红点需要把分子补到实部大小',v=>$t`临界 K=${v.kc}，当前增益还差 ${f(v.gm)} 倍。`]],
      '将临界 K 代入劳斯表，应出现一行全零。直接代 jω 到闭环分母也应为零。','用反向处的开环长度求倍率。','把当前 K 直接加上裕度倍数。',
      (e,v)=>bode(e,loop(v.K,v.tau),v.w,'gm')),
    q('close-open',3,[B,D],'闭环把开环右边的极点搬回去',{p0:[1,2,.5],a:[2,3,1.5]},
      v=>({p:1,n:-1,z:0,root:v.p0-v.a}),
      v=>$t`开环 L(s)=${v.a}/(s−${v.p0})。从开环极点、红点圈数和闭环根三方面检验稳定性，求 P、N、Z 及闭环根。`,
      [['P','p'],['N','n'],['Z','z'],['闭环根实部','root']],
      [['看开环分母',v=>$t`开环唯一的极点为 +${v.p0}，在右边，因此 P=1。`],
        ['顺着图上的箭头走完整圈',v=>$t`低频经过实轴坐标 ${f(-v.a/v.p0,2)}，在 −1 的左边。箭头在左侧向下，净逆时针一圈，所以 N=−1。`],
        ['算闭环计数，再直接化简核对',v=>$t`Z=1−1=0，闭环特征式为 s−${v.p0}+${v.a}=0，实根为 ${v.root}。`]],
      '直接根必须为负。用一圈逆时针抵去 P=1 后，右边极点数也应为零。','分开开环和闭环数。','逆时针一圈按正一圈代入。',
      (e,v)=>plane(e,Ctl.tf([v.a],[1,-v.p0]),{w:v.p0})),
    q('delay-limit',3,[A,C,D],'由幅值点算滞后边界并比时域',{K:[4,2,1],factor:[1.2,1.1,1.15]},
      v=>{const b=known(v.K);return {...b,run:v.factor*b.lag};},
      v=>$t`理想测量下 K=${v.K}，闭环额外放入纯反馈滞后。先求单位幅值频率和相位裕度，再求临界等待时间，并判断若等待取临界的 ${v.factor} 倍是低于还是高于边界。`,
      [['单位幅值频率','w','rad/s'],['相位裕度','phi','°'],['临界等待','lag','s']],
      [['由开环分母模长得到交越频率',v=>$t`令 ω√(1+0.25ω²)=${v.K}，取正解得到 ${f(v.w,4)} rad/s。`],
        ['在同频率扣掉积分和惯性的落后',v=>$t`相位余量为 90°−arctan(ω/2)，约 ${f(v.phi,2)}°。`],
        ['把余量化为弧度除以同一个频率',v=>$t`临界为 ${f(v.lag,5)} s。取其 ${v.factor} 倍得到 ${f(v.run,4)} s，超过第一次失稳边界。`]],
      '在交越频率乘临界等待，换算后等于相位裕度。将供等时间的阶跃曲线叠起来，应看到超界的曲线晚期仍在放大。','计算和时域要基于同一滞后位置。','用角度直接除频率。',
      (e,v)=>delayed(e,v.K,v.run,.65*v.lag)),
    q('distance',2,[B,C],'从平面点量到红点的距离',{re:[-.8,-1.2,-.92],im:[.15,-.15,.06]},
      v=>({x:1+v.re,r:Math.hypot(1+v.re,v.im),S:1/Math.hypot(1+v.re,v.im)}),
      v=>$t`某一频率的开环点为 (${v.re}, ${v.im})。求它到 −1 的距离和该频率的 |S|。`,
      [['到 −1 的距离','r'],['灵敏度幅值','S']],
      [['先把坐标原点挪到红点',v=>$t`两个差值为 ${f(v.x,3)} 和 ${v.im}。平方和开根得到 ${f(v.r,3)}。`],
        ['用距离的倒数读此频率的灵敏度',v=>$t`|S|=1/|1+L|=${f(v.S,3)}。这还需要与其余频率比较才能知道峰值。`]],
      '将两条直角边平方相加，再用距离的平方核对。距离乘灵敏度幅值应回到 1。','比较的是到 −1 的距离。','量成到原点的长度。',
      (e,v)=>plot(e,{xr:[-1.42,-.57],yr:[-.28,.28],xlabel:'实部',ylabel:'虚部', equal:true,traces:[
        {points:[[-1,0],[v.re,0]],from:0,color:'blue'},{points:[[v.re,0],[v.re,v.im]],from:0,color:'gold'},
        {points:[[-1,0],[v.re,v.im]],from:1,color:'red'}],marks:[{x:-1,y:0,color:'red'},{x:v.re,y:v.im,color:'blue'}]})),
    q('pm-damping',2,[A,D],'近似阻尼和真实首峰对照',{K:[4,3,2]},
      v=>{const b=known(v.K),time=Math.PI/Math.sqrt(2*v.K-1);return {...b,time,estimate:b.phi/100,peak:100*Math.exp(-time)};},
      v=>$t`主电机理想单位负反馈 K=${v.K}，实测相位裕度 ${f(v.phi,2)}°。求近似和真实阻尼比，再求超调百分数。`,
      [['估计阻尼','estimate'],['真实阻尼','z'],['超调','peak','%']],
      [['先用近似估出量级',v=>$t`角度除 100 得 ${f(v.estimate,3)}。`],
        ['用闭环分母的极点给真实值',v=>$t`标准二阶给 ζ=1/√(2K)=${f(v.z,3)}，首峰时间 ${f(v.time,3)} s，因此超调为 ${f(v.peak,2)}%。`]],
      '将阶跃的首峰与最终值 1 比较，按图中红点量出超出量。','约算与精算各留一个值。','把角度直接当作超调百分数。',
      (e,v)=>plot(e,{xr:[0,10],traces:[{points:Ctl.step(Ctl.feedback(loop(v.K)),{end:10,dt:.02})},
        line(10,1,'gold',0)],marks:[{x:v.time,y:1+v.peak/100,color:'red',from:1}]})),
    q('select-gain',3,[A,B,D],'先留倍率余量再核对相位',{tau:[.1,.2,.25],margin:[3,2,1.5]},
      v=>{const w=Math.sqrt(2/v.tau),kc=1/v.tau+2,K=kc/v.margin;
        return {w,kc,K,pm:Ctl.margins(loop(K,v.tau)).pm};},
      v=>$t`慢表的时间常数是 ${v.tau} s。初始稳定档要求幅值裕度至少 ${v.margin} 倍。先找临界 K，再求可用的最大 K 和这一档的相位裕度。`,
      [['临界 K','kc'],['允许最大 K','K'],['相位裕度','pm','°']],
      [['用反向交越先找临界',v=>$t`令分母虚部为零且实部为负，得到 ω=${f(v.w,3)} rad/s，临界 K=${f(v.kc,3)}。`],
        ['按规定的余量反推工作点',v=>$t`把临界增益除以 ${v.margin}，工作档最大 K=${f(v.K,4)}。`],
        ['换到该工作点的单位幅值频率',v=>$t`重找 0 dB 交越，在下图量角度差，得到相位裕度约 ${f(v.pm,2)}°。若另有相位门槛，还要按实测的相位继续选档。`]],
      '按工作点查反向时的幅值，倒数应等于要求的倍数；开环按此档放大该倍数后恰好踩到临界。','交越随增益可能移动。','沿用临界档的交越频率去读工作档的相位。',
      (e,v)=>gainChoice(e,v))
  ]);
})();
