(() => {
  const {quiz,lessonStep,box,line3,values,xyRange}=ControlLesson;
  const {traces:tr,stat,chips,frameTable}=DigitalLesson;
  const f=U.f, K=4, Tmap=.45, sqrt7=Math.sqrt(7);
  const keys=['每拍倍率与单位圆','指数映射与混叠','采样周期和计算延迟','朱利判据与响应复核'];
  const use=[
    ['每拍倍率','前几拍看似平稳时，仍可能有一项在慢慢放大。','用倍率的模读收敛方向，用相角读隔拍怎样转。',['照相每隔一段时间看摆锤的位置。','检查数字电机控制器的闭环极点。']],
    ['从 s 到 z','想比较连续装置和采样以后留下的节拍。','把一个连续模式在一拍内的衰减与转角一起换算。',['从慢速录像的相邻两帧检查旋转方向。','确认机械振动会不会在采样数据里折叠成别的频率。']],
    ['采样周期','计算变慢时，已经写出的控制量会在错误方向上多保持一会儿。','拖周期跨过稳定边界，按时间响应和实际极点交叉检查。',['巡航更新太慢时坡道前后容易来回纠偏。','选择可让 PLC 或驱动器按时完成的闭环周期。']],
    ['一拍延迟','硬件若赶不上这拍更新，额外等待可能让原本可用的参数失效。','固定其余条件，只交换本拍输出和晚一拍输出，测稳定范围。',['平板遥控时命令晚到，操作者更难纠正路线。','测采集、计算、输出链路最坏时延后重判稳定。']],
    ['朱利判据','重复试许多增益时，直接看图有时不容易定位边界。','二阶用三条不等式检验圆内，再与求根核对。',['给一个固定更新频率的读数调稳档位。','由采样周期先筛出比例环可用增益范围。']]
  ];
  const mag=p=>Math.hypot(p.re,p.im);
  const disk=(r=1)=>values(2*Math.PI,t=>[r*Math.cos(t),r*Math.sin(t)],128).map(p=>p[1]);
  const unit=tr(disk(),'mut',[5,4]);
  const zmarks=(p,c='blue')=>p.map(({re:x,im:y})=>({x,y,color:c}));
  const critical=late=>{
    let lo=.02,hi=.75;
    for(let i=0;i<55;i++){const m=(lo+hi)/2;if(Ctl.sampledMotor(K,m,late).radius<1)lo=m;else hi=m;}
    return (lo+hi)/2;
  };
  const boundaries=[critical(false),critical(true)];
  const classify=r=>Math.abs(r-1)<1e-8?'在圆周上':r<1?'在圆内':'越过圆周';
  const stepT=.2;
  const ideal=Ctl.feedback(Ctl.series(Ctl.gain(K),Ctl.motor()));
  const rise=Ctl.responseMetrics(Ctl.step(ideal,{end:6,dt:.006}),1).rise;

  M3D.story('s-to-z-cylinder',{
    title:'把连续的虚轴刻度卷到单位圆上',cam:{th:.32,ph:.46},
    steps:[
      lessonStep('把频率竖条放到卷轴上','原来在左边衰减的点，搬家后用什么记下来？',
        '将 s 平面虚轴上的角频率按 θ=ωT 标在传送板的长边，垂直方向分层标记实部 σ。这一步尚未卷起。虚轴那一层（金色）满足 σ=0；蓝色两层为负实部，红层正实部。',
        '这条纸带记两件事：长边是转得多快，上下层是消得多快。金色那层不消也不长。','不同颜色的纸带代表不同的衰减。',use[1],
        {qs:'一个会慢慢消掉的摆动，怎么记下来？',note:'为便于卷起，先把 s 平面转到竖直方向。水平沿带表示 ωT，分层高度表示 σ。'}),
      lessonStep('让两边卷成同一条缝','为什么两处不同的频率刻度会合在一起？',
        '板上 θ 从 −π 到 π。逐渐绕成圆筒时，同一层的两端在 ±π 接合；相差 2π 的转角是同一个方向。真实频率换成 ω 时，相隔 2π/T 会得到相同采样相位。',
        '纸带卷成筒，两头接上了。电脑只在拍上看一眼，每拍多转整整一圈，它看不出来。','相差整圈的转动，采样时看成同向。',use[1],
        {qs:'转得快很多，为什么电脑看着一样？',g:quiz('两次每拍转角相差一整圈，会看到什么？',['相邻样本的方向相同','方向一定反过来','幅值必翻倍'],0,'采样只看拍到的方向，整圈不可区分。')}),
      lessonStep('把虚轴一层放到输出圆盘','没有衰减的一层，落在圆里还是圆周？',
        '从卷轴沿金色路径把 σ=0 层送到右侧 z 平面。金色单位圆半径为 1，常值和交替序列分别对应在实轴上的 +1 与 −1。转动与衰减分开传输。',
        '不消也不长的那层，搬到右边正好落在圆圈上。沿着圈走，换的是每拍转多少。','没有收缩也没有放大，对应圆周。',use[0],
        {qs:'不消也不长的摆动，落在圈里、圈上还是圈外？',note:'右边是 z 平面，轴上的一格表示 1；圆盘线条用等比例。'}),
      lessonStep('拖衰减，看点落进圆里','连续左半边的点，为什么一定跑不到外侧？',
        '用 T=0.45 s 的图解比对两个刻度。拖 σ 时，卷轴上的标记沿层高移动，右侧两根同方向的箭头分别读单位半径与 e^(σT)。负 σ 时蓝箭头比金参照短，正 σ 时增长。',
        '拖衰减，看右边蓝箭头。缩进金圈是越来越小，伸出金圈是越来越大。','左边的负实部映到圆内。',use[0],
        {qs:'会慢慢消掉的，为什么落在圈里？',ks:'会消掉的落在圈里。',gs:{q:'会慢慢消掉的摆动，隔一拍看会怎样？',o:['每拍小一点','大小不变','一定翻到反面'],why:'会消的，每拍都小一点。'},ctl:[{k:'sigma',label:'实部 σ',min:-3,max:1,step:.1,v:-1}],g:quiz('左半平面上的连续模式相邻两拍是怎样的？',['模会收小','模固定 1','一定相差半圈'],0,'负实部决定缩小，虚部才决定转动。')}),
      lessonStep('回到采样回路，分清两类点','把旧的连续闭环根搬过去，能代替重算采样闭环吗？',
        '右侧圆盘的两对标记来自 T=0.2 s。蓝点为 exp(sT) 映射连续闭环的极点，红点是先给开环对象加保持器再闭环求根。重新安排采样与反馈，会改变控制实际作用时间。',
        '蓝点是给原来的运动拍照，红点是真换成电脑控制。红点更靠外，因为旧命令多用了一阵。','搬旧模式和重算新回路是两个实验。',use[2],
        {qs:'给旧运动拍照，和换成电脑控制一样吗？',ks:'拍照和换控制器是两回事。',note:'0.2 s 数值对照见下图。红色真闭环极点更靠外，对应每拍衰减更慢。'})
    ],
    build(W,P){
      const layers=[-3,-1,0,1], colors=[0x5291e1,0x68a9ff,0xffcb64,0xf07160];
      const rings=layers.map((_,j)=>line3(W,colors[j],101));
      const ribs=Array.from({length:7},()=>line3(W,0x8192a5,4));
      [...rings,...ribs].forEach(x=>{x.line.userData.nofit=false;});
      const axle=box(W,[.16,2.4,.16],0x52667c,[-.9,1.34,0]);
      const base=box(W,[2.65,.085,2.65],0x4d637c,[1.70,.065,0]);
      const rim=line3(W,0xffcb64,129), ax=[line3(W,0x778da6,2),line3(W,0x778da6,2)];
      rim.line.userData.nofit=false;
      rim.draw(disk().map(([x,y])=>[1.70+.85*x,.135,.85*y]));
      ax[0].draw([[.5,.15,0],[2.9,.15,0]]);ax[1].draw([[1.7,.15,-1.05],[1.7,.15,1.05]]);
      const passage=line3(W,0xffcb64,3);
      passage.draw([[-.9,1.32,.81],[.22,.72,.81],[.86,.14,.12]]);
      const arrows=[W.arrow(0xffcb64),W.arrow(0x488ada)];
      const marks=[0x3e84cc,0xf46058].map(c=>[0,1].map(()=>W.add(new W.T.Mesh(new W.T.SphereGeometry(.062,16,10),W.mat(c)))));
      const marker=box(W,[.11,.12,.12],0xf18a46,[-.87,1,.6]);
      // 一个频率点沿金线走，右边圆盘上同一个点跟着转
      const runner=[0,1].map(()=>W.add(new W.T.Mesh(new W.T.SphereGeometry(.085,18,12),new W.T.MeshBasicMaterial({color:0xe8590c}))));
      let i=0,t=0;
      const shape=(theta,s,bend)=>{
        const anchor=-.89,y=1.30+.54*s;
        return bend>1e-5?[anchor+.76*(Math.cos(theta*bend)-1)/bend,y,.76*Math.sin(theta*bend)/bend]:
          [anchor,y,.76*theta];
      };
      function paint(){
        const a=i===0?0:i===1?Math.min(1,t/3.5):1;
        rings.forEach((v,j)=>v.draw(values(2*Math.PI,w=>shape(w-Math.PI,layers[j],a),100).map(p=>p[1])));
        ribs.forEach((rib,j)=>rib.draw(layers.map(s=>shape((j/6*2-1)*Math.PI,s,a))));
        const sigma=P.sigma??-1, theta=1.12, radius=Math.exp(sigma*Tmap);
        marker.position.set(...shape(theta,sigma,1));
        const go=(t/4.5*2-1)*Math.PI;
        runner[0].position.set(...shape(go,0,a));runner[1].position.set(1.7+.85*Math.cos(go),.17,.85*Math.sin(go));
        runner[0].visible=i===0||i===2;runner[1].visible=i===2;
        arrows.forEach((x,j)=>W.setArrow(x,[1.7,.18,0],[.85*(j?radius:1)*Math.cos(theta),0,.85*(j?radius:1)*Math.sin(theta)]));
        W.hud(M3D.rows(i<2?[['卷起程度',f(a*100,0,'%')],['拼缝','每拍 −π 与 +π']]:
          i===4?[['连续极点直接映射','模 0.819'],['带保持再闭环','模 0.891']]:
          i===3?[['实部 σ',f(sigma,2,'s⁻¹')],['蓝箭头模',f(radius,3)],['位置',classify(radius)]]:[['金圆半径','1'],['实部 σ','0']]));
      }
      const c=[Ctl.mappedPole(-1,sqrt7,stepT),Ctl.mappedPole(-1,-sqrt7,stepT)];
      const d=Ctl.sampledMotor(K,stepT).poles;
      marks.forEach((row,j)=>row.forEach((m,k)=>{const q=(j?d:c)[k];m.position.set(1.7+.85*q.re,.17,.85*q.im);}));
      return {step(s){
        i=s;t=0;axle.visible=i>0;base.visible=rim.line.visible=passage.line.visible=i>=2;
        ax.forEach(x=>{x.line.visible=i>=2;});marker.visible=i===3;
        marks.flat().forEach(x=>{x.visible=i===4;});paint();arrows.forEach(x=>{x.visible=i===3;});
        if(i===3)W.pop(marker,1);if(i===4)marks.flat().forEach(m=>W.pop(m,1.4));
        W.extent=[[-2.65,i>=2?3.04:.1],[.02,2.43],[-2.42,2.42]];
        W.label('strip','按频率排的刻度板',[-1.28,2.17,-.76]);W.label('axis','金 · σ=0',[-1.30,1.38,1.20],'cur');
        if(i>=2)W.label('unit','单位圆',[2.5,.18,1.02],'cur');
        if(i===4){W.label('mapped','蓝 · 连续模式',[1.77,.32,-1.05]);W.label('held','红 · 采样闭环',[2.62,.35,.80],'red');}
      },update(dt){if(dt>0&&i<3)t=(t+dt)%4.5;
        if(i<4){paint();arrows.forEach(x=>{x.visible=i===3;});}}};
    }
  });

  function sPoint(el,read,changed){
    const xr=[-4.1,1.45],yr=[-10.7,10.7];
    let frame;
    const c=U.canvas(el,Ctl.complexHeight,({ctx,w,h})=>{
      frame=Ctl.equalFrame(ctx,{x:43,y:25,w:w-61,h:h-64},{xr,yr,xlabel:'实部 σ',axes0:true});
      U.text(ctx,$t('虚部 ω / (rad/s)'),43,11,U.C.mut,'left',12);
      const {re,im}=read();frame.clip();
      U.path(ctx,frame,[[0,yr[0]],[0,yr[1]]],U.C.gold,2,[4,4]);
      U.dot(ctx,frame,re,im,U.C.blue,5);frame.unclip();
    });
    const cv=c.cv;
    cv.setAttribute('aria-label',$t('拖动连续极点，也可用方向键'));
    cv.tabIndex=0;cv.style.touchAction='none';
    const set=(x,y)=>changed({re:Math.min(1.1,Math.max(-3.8,x)),im:Math.min(10,Math.max(-10,y))});
    function move(e){if(frame){const r=cv.getBoundingClientRect();set(frame.xAt(e.clientX-r.left),frame.yAt(e.clientY-r.top));}}
    cv.addEventListener('pointerdown',e=>{cv.focus();cv.setPointerCapture(e.pointerId);move(e);});
    cv.addEventListener('pointermove',e=>{if(cv.hasPointerCapture(e.pointerId))move(e);});
    cv.addEventListener('keydown',e=>{
      const delta={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowDown:[0,-.4],ArrowUp:[0,.4]}[e.key];if(!delta)return;
      e.preventDefault();const p=read();set(p.re+delta[0],p.im+delta[1]);
    });
    return c;
  }
  function zGraph(el,state){
    return Ctl.plot(el,()=>{
      const q=state(), points=q.marks||[], R=Math.max(1.20,...points.map(p=>Math.hypot(p.x,p.y)*1.12));
      return {xr:[-R,R],yr:[-R,R],xlabel:'实部',ylabel:'虚部',equal:true,
        traces:[unit,...(q.traces||[])],marks:points};
    });
  }
  function sampledRun(T,late,end=10){
    let before=0;
    const points=[];
    const sim=Ctl.hybrid({T,end,dt:.012,control({t,y}){
      points.push({x:t,y,color:'gold'});
      const u=K*(1-y), applied=late?before:u;
      before=u;
      return applied;
    }});
    return {...sim,marks:points};
  }

  Course.chapter({
    id:'ch17',n:17,lite:true,t:'离散系统的稳定与响应',de:'Stabilität und Antwort zeitdiskreter Systeme',
    s:'从每拍乘一个数，走到单位圆和采样周期上限',h:'比例没改，为什么电脑算慢了，指针反而更晃',
    lede:[
      '先用四串数认识每拍倍率，再将连续模式用指数映射搬到 z 平面。保持器与输出延迟加入回路后要重新求根，同时用连续拍间响应验证。',
      '控制的力度一点没改，只是电脑看得慢了。指针反而晃得更厉害，为什么？'],
    open:{q:['比例仍为 K=4，只把周期从 0.2 s 调到 0.63 s。哪一种结果可能出现？','力度不变，电脑原来每 0.2 秒看一次，现在每 0.63 秒看一次。指针会怎样？'],
      o:['只少画几个点，实际运行不变','指针摆动逐渐放大，停不下来','和原来一模一样'],a:1,
      ans:['采样加零阶保持改变实际闭环。周期 0.2 s 的共轭极点模约 0.891，0.63 s 模约 1.0008；后者会很慢地长大。','越晃越大。电脑看得慢，旧命令多推了好一阵，补过头了才发现。'],
      can:['负倍率和复倍率分别怎样改变一串数？','连续极点映到圆里的哪个位置？','什么条件限制采样周期与计算时间？']},
    kp:keys,pre:['ch3','ch7','ch15','ch16'],story:'s-to-z-cylinder',
    intu:{p:[
      ['从 1 起步，每拍乘 −0.8，得到 −0.8、0.64、−0.512。符号在变，离零却越来越近。若每拍乘 −1，大小就不再缩小。把倍率换成复数，同样要量它到原点的距离。所有内部极点的模都小于 1，离散线性闭环才渐近稳定。',
       '每拍只留下八成，数就一点点缩到零。每拍放大一点，早晚藏不住。'],
      ['z=e^(sT) 将一个连续指数模式按 T 采样。重新按采样测量和保持输出实现反馈时，回路的特征式需要重新构造。',
       '电脑看一眼，改一次命令，然后一直用到下一眼。看得太慢，旧命令多推了一阵，指针就补过头。']],
      why3:[use[0][0],[use[0][1],'只看开头几下，看不出它会不会慢慢越变越大。'],[use[0][2],'看每拍剩几成，就知道最后会不会停。'],use[0][3]]},
    eq:[
      ['z=e^(sT)=e^(σT)[cos(ωT)+j sin(ωT)]','模为 e^(σT)，相角为 ωT 对 2π 取等效角。T 为秒。'],
      ['p(z)=z²+a₁z+a₀','真实采样闭环由 1+KG(z)=0 得到。命令晚一整拍，开环再乘 z⁻¹，闭环升为三阶。'],
      ['二阶朱利：1+a₁+a₀ > 0，1−a₁+a₀ > 0，|a₀| < 1','适用于实系数且首项已归一的二阶式。等号属于边界。'],
      ['ω_s=2π/T，f_s=1/T','混叠角频率差为整数个 ω_s。按带宽选采样率时，Hz 必须与 Hz 比。']
    ],
    w:[
      {title:'每拍乘同一个数，看它走向哪里',lite:{chip:['0','2','3']},
        guess:quiz('每拍乘 −0.8，蓝点最后会怎样？',['一直长大','一上一下，越来越小','停在 −0.8'],1,['|−0.8|<1：符号隔拍交替，包络按 0.8^k 收。','负号只让它换边，大小每拍只剩八成。']),
        ui:'chips / plot / stats',
        how:['四种实倍率用同样初始 y[0]=1；第五档取模 0.8、每拍转 55° 的复数，画实部。金虚线只在负倍率或复数档用作绝对幅度参考，蓝点是单拍样本。','从 1 开始，每拍乘同一个数。分别点 0.8、1.1 和 −0.8，看蓝点走向哪里。'],
        after:['负号相当于每拍转半圈。复数倍率把每拍角度从半圈改成其他角，实部可以几拍才变一次号；包络仍由倍率的模决定。','比 1 小就收住，比 1 大就越来越大。乘负数时，蓝点一上一下，照样在收小。'],
        try:[['对比 0.8 与 −0.8。','大小按同一速度收住，后一档每拍换号。'],['点 1.1，比较第 0 与第 10 拍。','从 1 增到约 2.59。']],why3:use[0],
        init(ui){
          const modes=[.8,1,1.1,-.8,.8];let i=0;
          const valuesAt=()=>Array.from({length:11},(_,k)=>[k,modes[i]**k*(i===4?Math.cos(55*k*Math.PI/180):1)]);
          const b=Ctl.plot(ui.plot,()=>{
            const rows=valuesAt(), lines=rows.map(([k,y])=>tr([[k,0],[k,y]]));
            if(i>=3)for(const sign of [-1,1]) lines.push(tr(rows.map(([k])=>[k,sign*.8**k]),'gold',[4,4]));
            return {xr:[-.5,10.5],yr:xyRange(lines,[-1,1]),xlabel:'拍号 k',ylabel:'样本值',traces:lines,marks:rows.map(([x,y])=>({x,y,color:'blue'}))};
          });
          chips(ui.chips,['乘 0.8','乘 1','乘 1.1','乘 −0.8','边转 55° 边缩'],j=>{i=j;refresh();});
          function refresh(){b.redraw();stat(ui.stats,[['第十拍',f(valuesAt().at(-1)[1],4)],['每拍倍率的大小',f(Math.abs(modes[i]),2)]]);}
          refresh();
        }},
      {title:'拖 s 平面的点，看它在 z 平面的落点',only:'hard',ui:'chips / plot + plot2 / stats',
        how:['左图可拖蓝点，或者聚焦后用方向键。两幅复平面都是等比例。右图灰虚线为单位圆，蓝箭头从原点指向映射点。比较左边两个相隔一圈的按钮，T 固定为 0.45 s。','左边横着看会不会衰减，竖着看转得多快。把蓝点推到金竖线左边，看看右边的箭头有没有缩到圆里。再试两颗频率差很多的点。'],
        after:['右图相邻样本只记相角的等效方向；相差 2π/T 的两点映到同一位置。保持实部不变时，绕过上边与下边仍可在 z 平面重合。','就像每隔一拍看一次旋转盘。每一拍多转整一圈，照相还是会拍到同一个方向。'],why3:use[1],
        try:[['先点圆里，再点虚轴。','虚轴的点刚好给单位圆上的半径。'],['在相隔一圈 A、B 两档来回切换。','左图上下位置不同，右图两次蓝点重合。']],
        init(ui){
          let p={re:-1,im:2};
          const src=sPoint(ui.plot,()=>p,q=>{p=q;redraw();});
          const target=zGraph(ui.plot2,()=>{
            const q=Ctl.mappedPole(p.re,p.im,Tmap);
            return {marks:zmarks([q]),traces:[tr([[0,0],[q.re,q.im]])]};
          });
          const set=[{re:-1,im:2},{re:0,im:2},{re:.75,im:2},
            {re:-1,im:1.3-Math.PI/Tmap},{re:-1,im:1.3+Math.PI/Tmap}];
          chips(ui.chips,['左半边','虚轴','右半边','相隔一圈 A','相隔一圈 B'],i=>{p=set[i];redraw();});
          function redraw(){
            src.redraw();target.redraw();
            const q=Ctl.mappedPole(p.re,p.im,Tmap);
            stat(ui.stats,[['左图实部',f(p.re,2,'s⁻¹')],['左图虚部',f(p.im,2,'rad/s')],['右图半径',f(q.r,4)],['位置',classify(q.r)]]);
          }
          redraw();
        }},
      {title:'周期从 0.1 s 拖过边界，让指针亲自回答',lite:{chip:['0','3'],stat:['每拍放大倍数','该档临界周期'],hide:['chips','plot']},
        guess:quiz('把间隔从 0.2 s 拉到 0.7 s，指针会怎样？',['照样停在目标上，只是点少了','来回晃得越来越厉害','完全不动'],1,['T=0.7 s 时闭环极点模约 1.03，大于 1，每拍都在放大。','两眼之间旧命令一直在推，推过头了才发现，一次比一次猛。']),
        ui:'ctls / chips / chips2 / plot + plot2 / stats',
        how:['左图是真闭环 z 极点和单位圆，右图蓝线为真实拍间位置、金点为读取的位置。两种输出只切换是否额外排队一拍，比例 K=4、初值、给定、对象全相同。边界按钮使用验算得到的精确值。','电机、力度和目标都不变，只改两次看之间隔多久。点 0.7 s，再点回 0.2 s。'],
        after:['本拍立即输出，临界约 0.628 s。多等整拍，约缩到 0.182 s。恰在圆周不是渐近稳定，稍微超界的轨迹在短窗口里可能几乎不变。右图用每个区间保持命令后的解析运动来画，不是相邻金点连线。',
          '0.2 s 时指针冲一下就停住。0.7 s 时旧命令用太久，一圈比一圈大。'],
        try:[['先按“到临界”，再在立即档拖到 0.63 s。','模从 1 到约 1.0008，有限窗口里的增长很细。'],
          ['固定 0.2 s，只切晚一拍。','立即档在圆内，晚一拍会跑到圆外；别跟着改变滑块。']],why3:use[3],
        init(ui){
          let late=false,model=Ctl.sampledMotor(K,.2),sim=sampledRun(.2,false);
          const s=U.controls(ui.ctls,ui.id,[{k:'T',label:'采样周期',min:.1,max:.7,v:.2,step:.001,fmt:v=>f(v,3,'s')}],redraw);
          const left=zGraph(ui.plot,()=>({marks:zmarks(model.poles)}));
          const right=Ctl.plot(ui.plot2,()=>({xr:[0,10.06],yr:xyRange([tr(sim.points)],[0,1]),ylabel:'指针位置 / rad',
            traces:[tr(sim.points),tr([[0,1],[10,1]],'gold',[4,4])],marks:sim.marks}));
          chips(ui.chips,['本拍立即输出','晚一拍才输出'],i=>{late=!!i;redraw();});
          chips(ui.chips2,['0.2 s','到临界','0.63 s','0.7 s'],i=>s.set({T:[.2,boundaries[Number(late)],.63,.7][i]}));
          function redraw(){
            model=Ctl.sampledMotor(K,s.T,late);sim=sampledRun(s.T,late);
            left.redraw();right.redraw();
            stat(ui.stats,[['每拍放大倍数（最大极点模）',f(model.radius,5)],['位置',classify(model.radius)],['该档临界周期',f(boundaries[Number(late)],4,'s')]]);
          }
          redraw();
        }},
      {title:'相同 T，但比较两种不同的极点',only:'hard',ui:'ctls / plot + plot2 / stats',
        how:['左图蓝点只把原连续闭环的根用指数搬过去；红点是先离散开环对象、再按数字反馈实际求的闭环根。右图蓝线为原连续闭环，红线为采样保持闭环，两者输入为同一个阶跃。','不要只拿原来运动拍一遍照片。右边还有新装的电脑，只在每拍改变推力。两条线不同，回左边找出哪一对点对应新装置。'],
        after:['T=0.2 s 时，蓝点约 0.707±j0.413、模 0.819，红点约 0.765±j0.457、模 0.891。这里每拍测完立即发出新命令，然后在拍间保持。蓝色系统在这段时间仍能连续纠偏，所以两种极点不同。',
          '照片并不会改变原装置，红线对应的那台会记住上一次的命令。换了接法就用新的一对点判断。'],
        try:[['把周期变小并比较两条位置线。','采样变密时，两种运动趋近，不能用这点关系替掉实际离散模型。']],why3:use[2],
        init(ui){
          const end=6, c=Ctl.step(ideal,{end,dt:.01});
          let sample=sampledRun(.2,false,end),pure=[],held=[];
          const s=U.controls(ui.ctls,ui.id,[{k:'T',label:'采样周期',min:.1,max:.6,v:.2,step:.01,fmt:v=>f(v,2,'s')}],refresh);
          const left=zGraph(ui.plot,()=>({marks:[...zmarks(pure,'blue'),...zmarks(held,'red')]}));
          const right=Ctl.plot(ui.plot2,()=>({xr:[0,end],yr:xyRange([tr(c),tr(sample.points)],[0,1]),ylabel:'位置 / rad',
            traces:[tr(c,'blue',[5,4]),tr(sample.points,'red')],marks:sample.marks}));
          function refresh(){
            pure=[sqrt7,-sqrt7].map(w=>Ctl.mappedPole(-1,w,s.T));held=Ctl.sampledMotor(K,s.T).poles;
            sample=sampledRun(s.T,false,end);
            left.redraw();right.redraw();stat(ui.stats,[['蓝 · 直接映射',f(pure[0].r,4)],['红 · 实际采样闭环',f(Math.max(...held.map(mag)),4)]]);
          }
          refresh();
        }},
      {title:'用上升时间做一次采样预算',only:'hard',ui:'chips / plot / stats',
        how:['用原 K=4 的连续阶跃作为硬件估算的起点。蓝线为真实运动，金点是按选定周期观察的读数，两条灰竖线为 10% 与 90% 首次穿越的时刻。三档分别取上升时间除以 4、7、10。','先从指针开始抬头量到快靠近目标这段时间。再试着让电脑在这段里看四、七或十次。换一档后，看看金点能不能把那段动作读清。'],
        after:['经验范围为每个上升时间取 4–10 个采样间隔，或采样频率取闭环带宽约 20 倍作为起点。两种估算都需复核实际执行延迟、最慢计算、传感器与保持器。','这些档位只是起点。还要试真实电脑来不来得及，接好表以后是否仍然收得住。'],
        try:[['比较最疏与最密两档。','在同一段上升曲线上，较短周期留下更多样本。']],why3:use[2],
        init(ui){
          const end=2, base=Ctl.step(ideal,{end,dt:.008}), m=Ctl.responseMetrics(base,1);
          let i=0,n=[4,7,10];
          const figure=Ctl.plot(ui.plot,()=>{
            const T=rise/n[i], samples=[];
            for(let k=0;k*T<=end;k++){const t=k*T,y=1-Math.exp(-t)*(Math.cos(sqrt7*t)+Math.sin(sqrt7*t)/sqrt7);samples.push({x:t,y});}
            return {xr:[0,end],yr:xyRange([tr(base)],[0,1]),ylabel:'连续闭环位置',
              traces:[tr(base),...[m.t10,m.t90].map(t=>tr([[t,0],[t,1.2]],'mut',[4,4]))],marks:samples};
          });
          chips(ui.chips,['上升时间 / 4','上升时间 / 7','上升时间 / 10'],j=>{i=j;redraw();});
          function redraw(){figure.redraw();stat(ui.stats,[['上升时间',f(rise,3,'s')],['试选周期',f(rise/n[i],4,'s')],['采样频率',f(n[i]/rise,1,'Hz')]]);}
          redraw();
        }},
      {title:'三个条件并排查二阶朱利',adv:true,ui:'chips / ctls / row / plot / stats',
        how:['这次固定为本拍计算立即输出的二阶回路，切换 T=0.1、0.2 或 0.5 s。拖 K 比较表中三个值的正负与单位圆上的实际闭环极点。','这格是进阶核对。拖力度，看三项读数里什么时候开始有一项变成零或反号，再看看圆上的点。'],
        after:['条件都严格为正，根才都在圆内。三个式子相当于查看 +1、−1 边界和乘积界。晚一拍后的三阶式不能套这三行，可数根或用完整方法。',
          '像给三道门都留间隔，有一扇刚好关上就到了边界。多等一拍的接法多了一个状态，需要重新查。'],
        try:[['T=0.2 s 选 K≈10.7。','第三行先接近零，共轭根走到圆边。']],why3:use[4],
        init(ui){
          const options=[.1,.2,.5];let j=1, model=Ctl.sampledMotor(K,.2);
          const s=U.controls(ui.ctls,ui.id,[{k:'K',label:'比例 K',min:.3,max:24,v:4,step:.05}],refresh);
          const p=zGraph(ui.plot,()=>({marks:zmarks(model.poles,'red')}));
          chips(ui.chips,['T=0.1 s','T=0.2 s','T=0.5 s'],i=>{j=i;refresh();},1);
          function refresh(){
            const T=options[j], g=Ctl.motorDiscrete(T), bound=(1-g.den[2])/g.num[1];
            model=Ctl.sampledMotor(s.K,T);const m=Ctl.jury2(...model.closed.den.slice(1));
            const labels=['+1 处','−1 处','常数项大小'];
            frameTable(ui.row,['检查项','差值','结论'],m.map((v,k)=>[labels[k],f(v,4),v>0?'通过':'到边界或超出']),m.indexOf(Math.min(...m)));
            p.redraw();stat(ui.stats,[['该周期的临界增益',f(bound,3)],['最大极点模',f(model.radius,4)]]);
          }
          refresh();
        }}
    ],
    derive:[
      ['从一拍乘法说明单位圆','若序列的一项为 z₀ᵏ，那么每拍乘 z₀。正实根不换方向，负实根每拍反号。复数根要以共轭对给出实输出，包络按 |z₀|ᵏ 变化，相邻相位差为 arg z₀。简单根在 |z₀|=1 时模式不衰减，若有重复边界根还可能因 k 的幂而增长。真实内部渐近稳定要求根都严格进圆。'],
      ['把一段 s 指数压成一拍','连续模式 exp((σ+jω)t) 在 t=kT 变为 [exp((σ+jω)T)]ᵏ。半径 e^(σT) 由实部控制，方向 ωT 由虚部控制。负实部严格映到圆内，零实部映到圆周；相差整数个 2π/T 的虚部得到同方向，解释第 15 章两种输入留下同样采样值。'],
      ['闭环先后次序会影响实际模型','先连续反馈再按 T 抽样，闭环连续根 −1±j√7 直接映成 z。按 T=0.2 s 得 0.707±j0.413、模约 0.819。真实数字反馈的基本对象先经零阶保持变成 G(z)，控制是在拍间固定的，特征式应另算 1+4G(z)=0，根约 0.765±j0.457、模约 0.891。'],
      ['周期拖过边界，在真实时间看增长','固定 K=4 而改变 T，保持器的系数随 T 变化。T=0.4 s 和 0.6 s 的根模约 0.912、0.988。第一次到圆边约为 0.628 s，0.63 s 时约 1.0008。相邻几拍增长很小，把观察长度加大或看极点，才能与衰减可靠区分。图内的每一段位置按上一拍实际执行量精确推进。'],
      ['一拍排队为什么又多出一个极点','如果控制器每次计算后还要等下一次才能输出，u[k]=K e[k−1]，开环多出 z⁻¹。在 G(z) 的分母乘 z，然后按 1+K z⁻¹G(z)=0 求三根；T 约 0.182 s 已有一对在圆周。延迟进一步吃掉稳定余量，同一 K 和 T 的对照才能隔离这个影响。'],
      ['二阶朱利的三步与本例的边界','首项归一后写 P(z)=z²+a₁z+a₀。先算 P(1)>0，再算 P(−1)>0，最后检查 a₀ 的绝对值是否小于 1。设 a=e^(−2T)，第 16 章的分子为 b₁z+b₂，a₁=−(1+a)+K b₁，a₀=a+K b₂。K>0 时第一条为 K(b₁+b₂)>0；在 T=0.1、0.2、0.5 s 的本例增益向上扫时，第三条先到边界。临界约 20.7、10.7、4.78；仍要代回第二条或看极点。'],
      ['为什么第三条就是圆周本身','一对共轭根相乘等于 a₀，所以根模的平方就是 a₀。T=0.2 s、K=4 时 a₀≈0.7934，开方得 0.8907，正是闭环极点模，不用求根就能核对。K 固定时解 a+K b₂=1，K=4 得 T≈0.628 s。'],
      ['用第 11 章的延迟裕度估一下','连续回路 4/[s(0.5s+1)] 的穿越频率约 2.50 rad/s，相位裕度约 38.7°，折成时间约 0.270 s。零阶保持大致等于多等 T/2，所以立即输出的临界 T≈0.54 s；晚一整拍再加 T，合计 1.5T，T≈0.18 s。精确值是 0.628 和 0.182 s：估算对晚一拍很准，对立即输出偏保守约 14%。'],
      ['稳定条件另一种查法','令 z=(1+w)/(1−w)，代回 P(z) 并乘 (1−w) 的相应次数，可将圆内对应到 w 左半平面。再沿第 7 章做劳斯检查；z=−1 映到无穷远，代数换写时应单独核对它是否为根。主课用二阶朱利配单位圆图，较高阶使用相应阶数的判据。'],
      ['从连续带宽估计、从实际调度核对','连续闭环的 10% 到 90% 上升时间内取约 4–10 个更新间隔，或采样率取闭环带宽约 20 倍来估第一档。带宽若用 rad/s，先除以 2π 写成 Hz，再与采样率相比。实际选值要结合抖动、忘拍、传感器滤波和保持，最后在模型或安全试验中逐项验证。']
    ],
    ex:{t:'比较相同 0.2 s 的两种输出时序',stem:'K=4 的主电机，T=0.2 s，分别在本拍输出与晚一整拍输出。要选哪一种才能保持这些参数稳定？',
      sol:['对位置对象先做零阶保持，再在环路闭合前识别是否插入额外 z⁻¹。两种控制比较使用同一个单位给定。',
        '立即输出的共轭根约 0.765±j0.457，模 0.891，严格在圆内。',
        '晚一拍使特征式升为三阶。实根约为 −0.1200，另一对根约为 0.8952 ± j0.4738，模约 1.0128，已在单位圆外。这组参数要选本拍输出。',
        '缩短周期或调整控制器，再把采样点与连续拍间曲线叠起来核对。']},
    mis:[
      ['每拍乘负数，一定越来越大',['只看绝对值；−0.8 一拍正一拍负却能收敛。','负号只是让它一上一下换边，大小照样每拍缩小。']],
      ['少看几次，只是图上点少了',['采样周期改变保持器系数和作用时间，闭环极点跟着变。','电脑看一次就照旧命令推到下一次。看得少了，指针走的路线也变了。']],
      ['原连续闭环采到的根就是数字闭环根',['样本映射只描述同一连续模式。加保持器并改成只在拍上反馈会改变回路。','看看回路是不是每一刻都在修正，装上电脑后按真实时序再算。'],'hard'],
      ['带宽的 20 倍自动保证稳定',['这是经验起点，计算额外等待、执行制约与模型误差都需要另验。','找到能算得过来的档位，再看电机实际有没有收住。'],'hard']
    ],
    flow:[['先看每拍保留','模负责包络，角负责方向','每声响看剩几成'],['看连续模式搬家','指数实部变半径、虚部变角度','左边收小的点进到圆里'],
      ['按真实时序闭环','保持器及额外排队都进入式子','哪一拍才真正把油门改掉'],['拿时间曲线复核','单位圆与判据互检','跨过边界后多看几轮']],
    refs:{cn:'离散系统稳定性、单位圆、朱利判据。',de:'Stabilität zeitdiskreter Systeme、Einheitskreis、Jury-Kriterium；双线性变换后可用 Hurwitz 判法。',en:'Discrete-time stability、unit circle、Jury stability test。',
      diff:'国内有译“尤里”或“朱里”。本章使用朱利。采样周期用 T；不要与第 12 章微分滤波时间 T_f 混淆。'},
    link: [['想知道为什么：左半平面卷成圆内','../变换小课/index.html#ch7']],
    key:[['把圆里和圆外连到 s 平面','w1'],['同一电机拖过周期上限','w2'],['为什么连续映射和数字闭环不同','w3']],
    sum:'稳定离散模式每拍倍率的模严格小于 1。实际采样反馈须给保持、计算等待重新建模，再用整段时间响应核对。',
    sumS:'每拍缩小一点，最后就停住。电脑看得太慢，旧命令用太久，指针越晃越大。',
    cheat:[['模小于 1','每拍收住'],['负倍率','反向而模不一定大'],['z=e^(sT)','实部给半径，虚部给每拍转角'],
      ['输出多等一拍','环路加 z⁻¹，重算极点']],
    quiz:[quiz('−0.8 的模式启动后怎样变化？',['交替并收小','交替并长大','保持同号'],0,'大小每拍只剩八成，负号让它隔拍换边。'),
      quiz('每拍乘 1.1，从 1 开始，十拍后大约是多少？',['约 2.6','约 11','约 1.1'],0,'1.1 连乘十次约 2.59，慢慢长大。'),
      quiz('电脑看得太慢，旧命令多用很久，指针会怎样？',['更容易越晃越大','一定更稳','一点不变'],0,'补过头了才发现，下一次又补过头。'),
      {...quiz('s 的虚部相差 2π/T 且实部相同，映到哪里？',['同一个 z 点','圆盘直径两端','任意两个点'],0,'每拍转角只差一整圈。'),hard:true},
      {...quiz('比较两种输出时序以看计算延迟的影响，应同时改变 K 吗？',['不改 K','同时把 K 翻倍','必须更换对象'],0,'只比较时序，给定、初值与对象保持相同。'),hard:true}]
  });
})();
