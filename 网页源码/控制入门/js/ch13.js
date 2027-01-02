(() => {
  const {quiz,lessonStep,line3,xyRange,values}=ControlLesson;
  const keys=['超前设计与交越','滞后与低频精度','前馈与模型误差','串级与带宽分离'];
  const use=[
    ['超前校正','模型原来在交越频率离反向太近，增加推力可能让它更容易来回摆。','在重新算出的交越附近补相位，带着新倍率回图上核实。',['转向辅助需要尽早收力来抑制回摆。','用超前网络提高定位回路的相位裕度。']],
    ['滞后校正','误差很慢地变化时，原来的回路可能补得不够。','提高低频回路增益，检查额外的慢尾和交越变化。',['让匀速跟随的指针少落后一段。','降低速度斜坡指令下的跟随误差，留意停机尾段。']],
    ['前馈','要等偏差产生才补时，已知的给定或负载已经作用了一阵。','把预见的命令或扰动直接换成补偿量，与反馈的输出相加。',['上坡前知道坡度，可提前添一点力。','卷材驱动根据已测进料张力提前补转矩。']],
    ['串级','较快的内部变化传到外部变量以后才纠正，会积成较大的位置偏差。','用快内环先处理速度，再由外环慢一点修正最终位置。',['骑车先稳住踏频，再看跟队距离。','直流调速多用电流内环和速度外环，把负载变化拦在更靠内的位置。']]
  ];
  const motor=Ctl.motor(), g=Ctl.series(motor,Ctl.gain(4)), old=Ctl.margins(g);
  const band={lo:.04,hi:50};
  const tr=(points,color='blue',dash)=>({points,color,dash});
  const stats=(el,rows)=>U.stats(el,rows.map(([l,v])=>({l,v})));
  const f=U.f;
  const leadCases=[20,30].map(angle=>{
    const d=Ctl.leadDesign(g,angle), loop=Ctl.series(g,d.filter);
    return {angle,...d,loop,m:Ctl.margins(loop)};
  });
  const rig=Ctl.cascade(4,1.25);
  const dt=.005;
  const fast=Ctl.step(rig.speed,{end:3,dt}).map(([t,y])=>[t,y/.8]);
  const slow=Ctl.step(rig.position,{end:6,dt});
  const inside=Ctl.responseMetrics(fast,1).t90, outside=Ctl.responseMetrics(slow,1).t90;

  M3D.story('cascade-loops',{
    title:'外环给速度目标，内环先把速度管好',cam:{th:.34,ph:.51},
    steps:[
      lessonStep('先走位置这一圈','走十步的目标，应当直接变成满力推吗？',
        '外层把目标位置与实际位置比较，差值乘 K_o=1.25，生成速度给定。蓝色环是外层信号流：先比位置，再定速度，经过电机，由位置表读回来。小球沿箭头走，回到比较处就开始下一圈。',
        '外面一圈先问位置还差多少，再决定该跑多快。','外圈输出是里面要追的速度。',use[3],
        {note:'圆形路径用于表示信号流，环的大小没有单位。'} ),
      lessonStep('金圈单独看速度','负载刚拉了一把，哪个环先看见？',
        '速度内环把速度给定与转速读数比较。K_i=4 配原一阶速度对象，单独内环的最终速度比为 0.8。金色环先对速度起作用；外环要等位置由速度积分后才看到偏差。',
        '里面的金圈有自己的速度表。车一慢它就看见，位置还没来得及落后。','内圈比较的是速度。',use[3],
        {g:quiz('拖慢电机的负载刚接上，哪个误差最先明显？',['速度误差','位置误差先突然跳变','两者同时跳变'],0,'位置是速度逐时累积的。')}),
      lessonStep('让快圈按实测节奏跑','金圈会不会只因为画得小就跑得快？',
        '各做一次单位阶跃。内环按各自最终值量 90% 时间，外环按位置最终值量 90% 时间。画面每转一圈分别用本模型的 t90；两段用同一个播放时间基准，几何长度不会决定速度。',
        '金圈转得快得多，蓝圈慢慢把位置补齐。数一数蓝圈转一圈，金圈转几圈。','转动节奏来自内外环实测响应。',use[3],
        {note:'动画转一圈代表一次对应的 t90 时间，信号在实际电路中连续传递。'}),
      lessonStep('负载先打进内环','被推慢时，谁来决定加多少力？',
        '负载直接加在速度对象输入。在后面的实验中保持给定不变，单环与串级遭遇同一大小、同一时刻的负载阶跃。能直接看速度的内环首先增加命令，位置外环随后把偏差收到静差为止。',
        '像有人突然拽住电机，金圈从速度表看出变慢，马上加力。','里层先压快扰动，外层管最后到哪。',use[3],
        {g:quiz('负载需要提前知道才能让速度环补吗？',['必须事先知道','速度环能从已出现的速度差补','速度环只看给定'],1,'前馈与内环反馈的信息来源不同。')}),
      lessonStep('先稳一圈，再接上外圈','为什么整定时不把两个旋钮同时拧？',
        '先断开外层用速度命令测内环，确认速度回路够快且限幅不过度；再从较慢的外环开始。若两圈速度接近，外环看到的对象带有显著内环相位落后，需要回头复核整体裕度。',
        '先把里圈调稳、调快，再接外圈。两圈快慢挤得太近，就退回去查里圈。','分开给定，分开核对两个环。',use[3],
        {note:'速度差是本模型一次实测结果；现场还要核验内部饱和和噪声。'})
    ],
    build(W){
      const T=W.T, large=line3(W,0x65a4ff), small=line3(W,0xffc15d), link=line3(W,0x8e9eb1,3);
      large.line.userData.nofit=small.line.userData.nofit=false;
      const inner=W.add(new T.Group()), H=.24;
      // 两个圈在右端的电机处相切：同一台电机，速度表和位置表各走各的回路。
      const shape=(u,isInner)=>{
        const a=2*Math.PI*u;
        return isInner?[1.08+Math.cos(a),H,.55*Math.sin(a)]:[2.08*Math.cos(a),H,1.16*Math.sin(a)];
      };
      const spot=(u,isInner,dy=0)=>{const [x,y,z]=shape(u,isInner);return [x,y+dy,z];};
      large.draw(values(1,t=>shape(t,false),160).map(p=>p[1]));
      small.draw(values(1,t=>shape(t,true),160).map(p=>p[1]));
      link.draw([shape(.66,false),[-.35,H,0],shape(.5,true)]);
      const station=(u,isInner,color)=>{
        const box=W.add(new T.Mesh(new T.BoxGeometry(.3,.26,.24),W.mat(color)),isInner?inner:undefined);
        box.position.set(...shape(u,isInner));
      };
      [[.5,0x3f7fd0],[.66,0x3f7fd0],[.25,0x5f7f9c]].forEach(([u,c])=>station(u,false,c));
      [[.5,0xb77a1e],[.72,0xb77a1e],[.25,0x8c7a52]].forEach(([u,c])=>station(u,true,c));
      const heading=(u,isInner,color)=>{
        const a=new T.Vector3(...shape(u,isInner)), b=new T.Vector3(...shape(u+.01,isInner));
        const cone=W.add(new T.Mesh(new T.ConeGeometry(.07,.2,12),W.mat(color)),isInner?inner:undefined);
        cone.position.copy(a);
        cone.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
      };
      [.12,.38,.58,.84].forEach(u=>heading(u,false,0x3f7fd0));
      [.12,.38,.61,.86].forEach(u=>heading(u,true,0xb77a1e));
      const motorBody=W.add(new T.Mesh(new T.CylinderGeometry(.34,.34,.3,40),W.mat(0x46637f)));
      motorBody.position.set(2.08,H,0);
      const needle=W.add(new T.Group());
      needle.position.set(2.08,H+.17,0);
      const bar=W.add(new T.Mesh(new T.BoxGeometry(.3,.04,.05),W.mat(0xff7468)),needle);
      bar.position.x=.15;
      const travel=[0x286bd0,0xe09a2c].map(c=>W.add(new T.Mesh(new T.SphereGeometry(.11,16,10),W.mat(c))));
      const load=W.add(new T.Group());
      const shaft=W.add(new T.Mesh(new T.CylinderGeometry(.035,.035,.6,12),W.mat(0xe0483e)),load);
      const tip=W.add(new T.Mesh(new T.ConeGeometry(.1,.22,16),W.mat(0xe0483e)),load);
      shaft.position.y=.5;tip.position.y=.11;tip.rotation.x=Math.PI;
      load.position.set(2.08,H+.24,0);
      let t=0,index=0;
      function paint(){
        const phase=t+.04, turn=phase/outside%1;
        travel[0].position.set(...shape((.5+turn)%1,false));
        travel[1].position.set(...shape((.5+phase/inside)%1,true));
        // 蓝球走一圈，指针正好走完位置阶跃的前 90%。
        needle.rotation.y=slow[Math.min(slow.length-1,Math.round(turn*outside/dt))][1]*Math.PI/2;
        W.hud(M3D.rows(index===0?[['外环动作','位置差 → 速度给定']]:[['内环到 90%',f(inside,3,'s')],['外环到 90%',f(outside,3,'s')],
          ['内圈每外圈约',f(outside/inside,1,'圈')]]));
      }
      const sign=(id,text,u,isInner,dy,cls)=>W.label(id,text,spot(u,isInner,dy),cls);
      return {step(i){
        index=i;t=0;
        small.line.visible=link.line.visible=travel[1].visible=inner.visible=i>0;
        load.visible=i===3;
        W.extent=[[-2.3,2.5],[.03,i===3?1.35:.75],[-1.35,1.35]];
        W.label('motor','电机',[2.42,H-.1,.42]);
        if(i===0||i===4)sign('pos','比位置',.5,false,.34);
        if(i===0||i===1)sign('command','定速度',.66,false,.34);
        if(i===0||i===3)sign('meter','位置表',.25,false,-.3);
        if(i===1||i===4)sign('speed','比速度',.5,true,.36,'cur');
        if(i===1)sign('push','出推力',.72,true,.34,'cur');
        if(i===1||i===3)sign('tacho','速度表',.25,true,.32,'cur');
        if(i===2){sign('outer','蓝 · 位置外环',.38,false,-.24);sign('inner','金 · 速度内环',.72,true,.34,'cur');}
        if(i===3)W.label('load','负载',[2.08,1.3,0],'red');
        paint();
      },update(dt){if(dt>0){t+=dt*.32;paint();}}};
    }
  });

  function bode(elA,elB,state,callback){
    const xr=[band.lo,band.hi];
    return Ctl.bode(elA,elB,()=>{
      const {loop,w}=state(), data=Ctl.sweep(loop,band), base=Ctl.sweep(g,band);
      const q=data.find(r=>r.w>=w)||data.at(-1);
      return {curve:data,approx:base,xr,levels:{db:0,phase:-180},
        selected:Ctl.frequencyPoint(loop,w,q.base),marks:[{w:old.wc,color:'gold'}]};
    },callback);
  }
  function timeGraph(el,state,end,label,from=[0,1]){
    return Ctl.plot(el,()=>{
      const traces=state();
      return {xr:[0,end],yr:xyRange(traces,from),ylabel:label,traces};
    });
  }
  const pick=(el,names,cb,start=0)=>U.chips(el,names.map((label,i)=>({k:String(i),label})),k=>cb(+k),String(start));

  Course.chapter({
    id:'ch13',n:13,lite:true,t:'校正、前馈与串级',de:'Kompensation, Vorsteuerung und Kaskadenregelung',
    s:'先问缺的是快、是准还是稳，再把工具放到合适的位置',
    h:'PID 三个旋钮都动过了，怎么再往前一步',
    lede:[
      '先将目标拆成暂态、稳态和稳定余量。用超前和滞后在不同频段调整原回路，用前馈消化已知变化，用内环就近抑制快扰动。每次都回到同一个对象模型核对。',
      '这一次先问难题是什么。是指针回得太慢，贴得不够准，还是一加力就来回晃？找准问题以后，换一种结构可能比继续拧同一个旋钮更有效。'],
    open:{q:['位置指针总是比斜着上升的目标慢半截，急转时的余量已经够。应先改哪个频段？','指针总比匀速上升的目标落后一段，急转时却很稳。先改哪里？'],
      o:['只增强很慢的校正','只在高频段增加推力','先把反馈全部拆掉'],a:0,
      ans:['斜坡误差主要由低频速度误差系数决定。采用低频增益更大的滞后环节，并把转折放在原交越下方，再复核相位和时域尾段。',
        '先补那一点长期落后。让新动作集中在慢变化的部分。改好以后仍要回来量急转时剩多少余量。'],
      can:['怎样在新交越上补相位？','怎样让末段跟得更准？','知道扰动与只能量到扰动后果时，有哪些结构可选？']},
    kp:keys,pre:['ch5','ch8','ch11','ch12'],story:'cascade-loops',
    intu:{p:[
      ['第 11 章教你量裕度，这一章试着改它。若问题出在交越频率附近相位落后太多，可以试超前校正。若问题出在缓慢移动的目标总跟不上，先检查低频增益。改完要重新找交越，原来的频率可能已经变了。',
        '把总力度调大，慢动作跟得上了，快动作却可能开始晃。先分清你想解决的是跟得不准，还是停下来太难。'],
      ['前馈用已经知道的目标或扰动构造附加执行量。串级则增加一条独立测量回路，及时发现原外环还察觉不到的内部偏差。',
       '知道会来什么，就提前添一把力。事先不知道，就在里面加一只反应快的表，早点看见。']],why3:[use[3][0],[use[3][1],'里面的变化传到外面才被看见，就晚了。'],[use[3][2],'里面快的一圈先把干扰挡住。'],use[3][3]]},
    eq:[
      ['C_lead=(1+Ts)/(1+αTs)，0<α<1','最大补相位满足 sin φ=(1−α)/(1+α)，发生在 ω_m=1/(T√α)。'],
      ['C_lag=(s+z)/(s+p)，0 < p < z，β=z/p','高频倍率趋 1，低频倍率趋 β。两转折之间增加相位落后。'],
      ['y=T_r r+G_d(d+u_ff)','前馈与负载一起加在对象输入，闭环反馈分母固定。G_d 是对象输入端到输出的闭环关系。'],
      ['G_inner=K_i/(τs+1+K_i)','本章 K_i 表示内环比例，不是上一章积分系数。位置外圈再与 1/s 及其比例相乘。']
    ],
    w:[
      {title:'先挪交越，再把相位补在该补的位置',only:'hard',ui:'chips / ctls / plot / plot2 / stats',
        how:['蓝线是校正后实际波特图，金虚线保持原回路。先选 20° 或 30° 的最大补相位，滑块和图上红点共享角频率。初始红点吸到新单位交越，比较改前后同一频率的读数。','先选补多少角度。蓝线加了新零件，金线是旧回路。红点放在蓝线正好回到 1 倍的地方，再去相位图读剩下多少角。'],
        after:['超前还会把交越推到更高频率。30° 设计的原裕度约 38.7°，新裕度约 60°，不能把 30° 直接加在旧读数上。20° 设计约 3.10 rad/s、52.8°。','原来红点的频率会移动。换一档后先把新频率找出来，再在同一位置量角度。两次补的角度不同，最后留下的角度也会变。'],
        try:[['切换 30° 再切 20°，比较新旧 1 倍的位置。','两档都向高频移动，30° 档新交越 3.464 rad/s。'],
          ['去旧金线的位置对照，再点“回到新交越”。','旧的读数可以比较，用来验收的新余量必须在新交越上量。']],why3:use[0],
        init(ui){
          let i=0,w=leadCases[0].m.wc;
          const s=U.controls(ui.ctls,ui.id,[{k:'w',label:'角频率',min:band.lo,max:band.hi,v:w,log:true,fmt:w=>f(w,2,'rad/s')}],
            ()=>{w=s.w;redraw();});
          const jump=v=>{w=v;s.set({w},true);redraw();};
          const view=bode(ui.plot,ui.plot2,()=>({loop:leadCases[i].loop,w}),jump);
          pick(ui.chips,['补 20°','补 30°','回到新交越'],k=>{if(k<2)i=k;jump(leadCases[i].m.wc);});
          function redraw(){
            const a=leadCases[i], p=Ctl.frequencyPoint(a.loop,w);
            view.redraw();
            stats(ui.stats,[['红点倍率',f(p.mag,3)],['红点相位',f(p.phase,1,'°')],
              ['新交越',f(a.m.wc,3,'rad/s')],['新相位裕度',f(a.m.pm,2,'°')],['时间 T',f(a.T,4,'s')]]);
          }
          redraw();
        }},
      {title:'回时间图，检查超前与近似抵消',only:'hard',ui:'chips / plot + plot2 / stats',
        how:['左图是参考到真实位置的闭环阶跃。右图是同样在 1 s 接入 −1 输入负载后，位置对零目标的变化。两图金虚线均为原系统，蓝线为选择的新超前模型。','先看左图加零件后回摆怎么样。再看右图，有人突然往回拉时，新旧位置各会走多远。两个实验用同一个电机。'],
        after:['30° 档 T=0.5 s，零点正好抵消电机慢极点 −2。参考传递式可化简，电机的扰动路径仍含这个极点，连到第 5 章隐藏极点。20° 档零点在另一处，不依赖这个抵消。','左图可能看不见原来的一段慢动作，右图还能留下它的影响。换 20° 那一档以后，原电机的极点没有正好被对上。读取两幅图的任务时要看从哪儿加输入。'],
        try:[['切到 30°，检查表中的零点与电机极点。','两者均为 −2，但右图施加负载的位置绕过了校正器。'],
          ['换 20°，比较两档首峰。','按实测数据选性能；单凭补相位角度不能量实际峰值。']],why3:use[0],
        init(ui){
          const end=10, options=[Ctl.gain(4),...leadCases.map(a=>Ctl.series(Ctl.gain(4),a.filter))];
          const paths=options.map(C=>Ctl.closedPaths(motor,C));
          const ref=paths.map(p=>Ctl.step(p.reference,{end,dt:.01}));
          const load=paths.map(p=>Ctl.response(p.plantInput,t=>t>=1?-1:0,{end,dt:.01}));
          let i=1;
          const traces=data=>[tr(data[i]),tr(data[0],'gold',[4,4])];
          const a=timeGraph(ui.plot,()=>traces(ref),end,'给定到位置');
          const b=timeGraph(ui.plot2,()=>traces(load),end,'负载引起的位置',[0,0]);
          pick(ui.chips,['补 20°','补 30°'],j=>{i=j+1;refresh();});
          function refresh(){
            a.redraw();b.redraw();
            const p=Ctl.responseMetrics(ref[i],1);
            stats(ui.stats,[['校正零点',f(-1/leadCases[i-1].T,3)],['电机慢极点','−2'],
              ['校正后超调',f(p.overshoot,1,'%')],['校正后调节',f(p.settled,2,'s')]]);
          }
          refresh();
        }},
      {title:'把低频抬高，量准了多少与慢了多久',ui:'chips / plot / plot2 / stats',
        how:['以原 K=4 电机为对象，原斜坡误差 0.25 rad。要将其减小到 1/4，选低频倍率 β=4，并取零点转折 0.1 rad/s、极点转折 0.025 rad/s。频率视图金线为原环、蓝线为所选回路。时域视图显示同一单位斜坡的原误差及校正后误差。','目标匀速往上走，指针总落后一段。金线是原来的，蓝线加了只管慢动作的补偿。看最后差多少。'],
        after:['两个转折都在原交越 2.499 rad/s 下方，幅值交越附近基本不变，相位略少。时域末误差约由 0.25 降至 0.0625；新低频极点带来慢尾，所以比较窗口取到 80 s。','慢段补偿让落后缩到约四分之一，代价是要等很久才看得到。'],
        try:[['先看时域，再切到频率。','时间图上误差逐步落到原来的四分之一；切过去能看到蓝线低频更高。'],
          ['对照早段与最后 20 s。','开始时改进没完全出现，不能用前几秒估稳态精度。']],lite:{hide:['chips'],stat:['末误差 · 原回路','末误差 · 校正后']},
        guess:quiz('给原回路加上慢段补偿，最后落后的距离会怎样？',['一点不剩','缩到约四分之一','反而更大'],1,'看末尾两个读数：约从 0.25 rad 缩到 0.0625 rad。'),
        why3:use[1],
        init(ui){
          const beta=4, z=.1, end=80, loop=Ctl.series(g,Ctl.lagFilter(beta,z)), m=Ctl.margins(loop);
          const xr=[.004,40], data=Ctl.sweep(loop,{lo:xr[0],hi:xr[1]}), plain=Ctl.sweep(g,{lo:xr[0],hi:xr[1]});
          const ramp=[g,loop].map(L=>Ctl.ramp(Ctl.feedback(L),{end,dt:.025}).map(([t,y])=>[t,t-y]));
          const opts=['频率 · 先看低频','时域 · 再看误差'];let mode=1;
          const pane=ui.plot2.appendChild(document.createElement('div'));
          const frequency=Ctl.bode(ui.plot,pane,()=>({xr,curve:data,approx:plain,marks:[{w:z},{w:z/beta}],levels:{db:0,phase:-180}}));
          const target=ui.plot2.appendChild(document.createElement('div'));
          const time=timeGraph(target,()=>[tr(ramp[1]),tr(ramp[0],'gold',[4,4])],end,'斜坡跟随误差',[0,.25]);
          pick(ui.chips,opts,k=>{mode=k;refresh();},1);
          function refresh(){
            pane.hidden=!!mode;
            ui.plot.hidden=!!mode;target.hidden=!mode;frequency.redraw();time.redraw();
            stats(ui.stats,[['末误差 · 原回路',f(ramp[0].at(-1)[1],4,'rad')],
              ['末误差 · 校正后',f(ramp[1].at(-1)[1],4,'rad')],['相位裕度 · 校正后',f(m.pm,1,'°')]]);
          }
          refresh();
        }},
      {title:'已知给定或负载时，先送多少补偿',ui:'chips / ctls / plot + plot2 / stats',
        how:['选择按计划的位置轨迹，或者在 3 s 加已知恒定负载。拖实际模型与前馈估计之间的倍率误差，左图比较位置，右图显示在反馈之外送入的前馈命令。反馈仍用 K=4。','三秒时有股力往回拉。灰线只靠反馈，蓝线同时把同样大的力补上。拖滑块让估计不准，看蓝线偏到哪。'],
        after:['灰线为只有反馈，金虚线是目标，蓝色是加前馈。匹配时两种输入的已知部分可准确抵消误差；模型不准时，反馈负责收拾残留。前馈通道在加法点之外，线性闭环特征根保持原值。','猜准了，蓝线贴着目标不动。猜不准，剩下那点由反馈去收拾。'],
        try:[['估计倍率从 1 拖到 0.6、1.4。','少补与多补让轨迹偏到不同侧，负载档最终误差与剩余扰动同号。'],
          ['前馈倍率设为 0。','蓝线与灰线重合，因为额外通道没有输出。']],lite:{hide:['chips','plot2'],stat:['末位置偏差']},
        guess:quiz('估计的力只有实际的一半，蓝线会停在哪？',['还贴着目标','在灰线和目标中间','比灰线掉得更低'],1,'把滑块拖到 0.5：末偏差约 0.125 rad，正好是只靠反馈时的一半。'),
        why3:use[2],
        init(ui){
          const end=12, c=Ctl.closedPaths(motor,Ctl.gain(4)), opts={end,dt:.01};
          const r=t=>1-(1+t)*Math.exp(-t), d=t=>t>=3?-1:0;
          const base=[Ctl.response(c.reference,r,opts),Ctl.response(c.plantInput,d,opts)];
          const ideal=[Ctl.response(c.plantInput,t=>.5*(1+t)*Math.exp(-t),opts),
            Ctl.response(c.plantInput,t=>-d(t),opts)];
          let i=1, pos=[], effort=[];
          const s=U.controls(ui.ctls,ui.id,[{k:'a',label:'前馈估计倍率',min:0,max:1.6,v:1,step:.05}],refresh);
          const a=timeGraph(ui.plot,()=>pos,end,'位置');
          const b=timeGraph(ui.plot2,()=>effort,end,'前馈执行量',[0,1]);
          pick(ui.chips,['给定前馈','负载前馈'],k=>{i=k;refresh();},1);
          function refresh(){
            const mixed=base[i].map(([t,y],j)=>[t,y+s.a*ideal[i][j][1]]);
            pos=[tr(values(end,i?()=>0:r),'gold',[5,4]),tr(base[i],'mut'),tr(mixed)];
            effort=[tr(values(end,t=>s.a*(i?-d(t):.5*(1+t)*Math.exp(-t))))];
            a.redraw();b.redraw();
            stats(ui.stats,[['末位置偏差',f((i?0:r(end))-mixed.at(-1)[1],4,'rad')],['估计与理想的比',f(s.a,2)]]);
          }
          refresh();
        }},
      {title:'同一个负载，让两种反馈接法处理',ui:'ctls / plot + plot2 / stats',
        how:['外环始终看位置。金虚线为比例单环，它的增益取成内外环增益的乘积，两种接法对位置偏差的力度一样大；蓝线为速度内环加位置外环。左图量负载引起的速度，右图量累积的位置偏差。2 s 起接同一个反向负载。拖内环增益时，外环初始档保持 1.25。','两秒时有股力往回拉。金线只看位置，蓝线里面多了一只速度表。看谁的速度先稳住。'],
        after:['快内环通过速度读数就地纠偏，等于给位置回路加了阻尼。本例静止时速度反馈为零，两种接法的位置增益又相同，因此静差一样。可用积分消除这项恒定负载误差，若能测得负载，也可用匹配的前馈补偿。内环若太慢，外环需降速，避免两环抢同一段动态。','速度表先看见变化，里面一圈马上添力，速度掉得少得多。'],
        try:[['内环增益拨到 4，量同一负载后的两张图。','速度最多掉约 0.17 rad/s，单环约 0.42 rad/s。位置最后都停在约 −0.2 rad，单环中途冲到约 −0.27 rad 再摆回来。'],
          ['把内环降到接近 1。','90% 时间比缩小，两条线越来越像，位置也被拉得更远。']],lite:{hide:['plot2'],stat:['蓝线速度最多掉','金线速度最多掉']},
        guess:quiz('同一股力拉下来，哪一种接法速度掉得少？',['只看位置（金线）','里面多一只速度表（蓝线）','两个一样'],1,'内环增益 4 时，蓝线最多掉约 0.17 rad/s，金线约 0.42 rad/s。'),
        why3:use[3],
        init(ui){
          const end=10, opts={end,dt:.01}, d=t=>t>=2?-1:0;
          let traces=[],scenes=[];
          const dip=q=>-Math.min(...q.map(p=>p[1]));
          const s=U.controls(ui.ctls,ui.id,[{k:'k',label:'速度内环增益',min:1,max:8,v:4,step:.25}],refresh);
          const a=timeGraph(ui.plot,()=>traces,end,'负载所致速度',[0,0]);
          const b=timeGraph(ui.plot2,()=>scenes,end,'负载所致位置',[0,0]);
          function refresh(){
            const c=Ctl.cascade(s.k,1.25), d0=[.5,1,1.25*s.k];
            const one=[Ctl.response(Ctl.tf([1,0],d0),d,opts),Ctl.response(Ctl.tf([1],d0),d,opts)];
            const two=[Ctl.response(c.loadSpeed,d,opts),Ctl.response(c.loadPosition,d,opts)];
            [traces,scenes]=two.map((q,i)=>[tr(q),tr(one[i],'gold',[4,4])]);
            const level=s.k/(1+s.k), v=Ctl.responseMetrics(Ctl.step(c.speed,opts),level).t90,
              y=Ctl.responseMetrics(Ctl.step(c.position,opts),1).t90;
            a.redraw();b.redraw();
            stats(ui.stats,[['速度到 90%',f(v,3,'s')],['位置到 90%',f(y,3,'s')],
              ['蓝线速度最多掉',f(dip(two[0]),2,'rad/s')],['金线速度最多掉',f(dip(one[0]),2,'rad/s')],
              ['外环用时/内环用时',f(y/v,1)],['串级末位置偏差',f(two[1].at(-1)[1],3,'rad')]]);
          }
          refresh();
        }}
    ],
    derive:[
      ['按目标选择结构：','要更快先看对象和执行器能支持的带宽，兼顾控制量上限。要更稳先看单位倍率时离反向的角度和实际闭环响应。只缺缓慢指令精度时优先改低频，免得把暂态一起推到困难的频段。已知输入或扰动可另开一条前馈路；能量到更靠近扰动的状态则考虑串级。'],
      ['超前的极点为什么比零点靠左：','分子零点在 −1/T，分母极点在 −1/(αT)，所以角度从较低频率就开始领先，直到高频两因子各自接近 90°。令相角差 arctan(ωT)−arctan(αωT) 的导数为零，可得 ω_m=1/(T√α)。在这一点滤波器的幅值为 1/√α，直流增益仍为 1。'],
      ['超前设计先解新交越：','给最大补角 30°，由 sin φ 求 α=(1−0.5)/(1+0.5)=1/3。找原开环的模降到 √α 的频率，得到 3.464 rad/s。取 T=1/(ω_m√α)=0.5 s，原曲线到这一点约 −150°，补 30° 后为 −120°，新裕度 60°。用实际波特图检查乘上补偿器后的 0 dB 与相位。'],
      ['同样流程做一个没有抵消的设计：','若最大补角改为 20°，同样从 α 算所需倍率，再找新穿越。结果 α≈0.4903、ω≈3.10 rad/s、T≈0.461 s、新裕度约 52.8°，零点约在 −2.17。两种设计都提高了裕度，20° 档保留了原 −2 的独立动态，对模型变化的响应仍须另外检查。'],
      ['精确抵消只属于给定的代数结果：','30° 档有 (1+0.5s) 恰与电机速度惯性相消，参考通道可化成单位反馈等效的去掉一项的模型。负载进入对象输入时没有经过超前网络的零点，扰动关系仍带原慢因子。原对象的内部状态也没有从物理上拿掉。参数漂移会让抵消变成近似，第 5 章已经见过这类隐藏模态。'],
      ['完整滞后设计从精度门槛起步：','单位斜坡的末误差为 1/K_v，原 K_v=4。希望误差至多 1/16 rad，低频需放大至少 4 倍。取 β=4，将零点放在 0.1 rad/s，约为原交越的 1/25；极点为 0.025 rad/s。交越附近尽量保持原有相位裕度，不能把零点随意挪到交越附近。实际误差曲线先靠近原斜坡结果，再慢慢走向 0.0625 rad。'],
      ['PD 就是超前，从斜率和相角能认出来：','理想 PD 可写成 K_p(1+T_d s)，相位领先而高频倍率无界。实际带一阶滤波的并联 PD 合并为 K_p(1+(T_f+T_d)s)/(1+T_f s)，分子转折低于分母转折，就是超前形状。第 12 章对测量值微分时，这个形式在反馈通路成立，给定通路仍只有 P 与 I。'],
      ['PI 就是滞后，把分母极点推到原点：','PI 可写成 K_p(s+1/T_i)/s，高频倍率趋 K_p，低频越来越强，正是滞后校正把低频极点移到原点的极限。有限的滞后可压低静差；积分可能改变系统型别，能消除原来只能减小的静差。它也多了一个状态，带来更长的尾段或更大的回摆，需要重验闭环。'],
      ['前馈的精确补偿发生在加法点：','目标取 r(t)=1−(1+t)e^(−t)，则速度为 te^(−t)，加速度为 (1−t)e^(−t)。理想电机要照着该曲线走，所需执行量为 ṙ+0.5r̈。把这项加在对象的输入，同时仍按位置误差做反馈。已测负载 d 也可直接加 −d；若只估计到 60%，剩下 40% 才由原反馈处理。在反馈外串入参考滤波不会改原反馈极点，但滤波自己必须按可实现性和稳定性设计。'],
      ['残余偏差为什么恰好按 (1−a) 缩放：','回路是线性的，负载偏差 y_fb 与前馈引起的响应可以直接叠加。完全匹配时前馈响应等于 −y_fb，估计成 a 倍时就是 −a·y_fb，总偏差为 (1−a)y_fb。K=4 单环负载的稳态是 −0.25 rad，a=0.5 时剩 −0.125，a=0.6 时剩 −0.1。a 不改分母，所以快慢和裕度不变；限幅后线性叠加不再成立。'],
      ['内环为什么让位置线不再越过头：','内环增益 K_i=4、外环 K_o=1.25 时，串级分母为 0.5s²+5s+5，即 s²+10s+10，阻尼比约 1.58。单环分母是 0.5s²+s+5，即 s²+2s+10，阻尼比只有约 0.32，冲头 e^{−πζ/√(1−ζ²)}≈35%，所以从 −0.2 冲到约 −0.27 rad。两者位置增益相同，静差同为 −0.2；内环只是把阻尼加大了。'],
      ['滞后的慢尾有多慢：','滞后后的闭环分母 s(0.5s+1)(s+0.025)+4(s+0.1) 有一个实根约 −0.102，时间常数约 9.8 s，贴近零点 −0.1。它与零点几乎相消，在给定响应里幅值小，但衰减慢，所以末误差要等几十秒才收到 0.0625 rad。'],
      ['串级整定用实测的相对快慢：','断外环单独调速度，闭合后内环分母为 0.5s+1+K_i。检查速度幅值响应和电流能力，再将它当外侧的部分对象，外侧再加积分运动学环节与 K_o。外环速度通常取比内环慢几倍作为设计起点，具体比例回到模型的带宽或阶跃测量验证。本练习用各自最终值的 90% 首次穿越对比，避免把内环的单位指令简单当成单位稳态输出。']
    ],
    ex:{t:'从静差门槛选低频补偿，再验余量',stem:'原 K=4 电机跟踪单位斜坡，允许误差 0.065 rad。选择一个保持高频增益约 1 的校正环节，检查时域和交越。',
      sol:['原误差 0.25 rad。低频至少放大 0.25/0.065≈3.85 倍，可取 4。',
        '零点放在 0.1 rad/s，极点放在 0.025 rad/s。两者远低于约 2.5 rad/s 的旧交越，减少该处的附加落后。',
        '写出校正环节 (s+0.1)/(s+0.025)。解开环幅值等于 1，交越角频率从约 2.499 变到 2.500 rad/s，相位裕度从约 38.67° 减到 36.94°。再跑单位斜坡，等慢尾衰减后核对 1/(4×4)=0.0625 rad。',
        '如果需求还规定更短的调节时间，应重做两个转折位置或回到结构选择。']},
    mis:[
      ['补上多少相位，就在原裕度上加多少',['超前同时改变幅值，所以要到新的 0 dB 交越读相位。','先重找那个一倍的频率，再量还差几度。'],'hard'],
      ['前馈猜错会改变旧闭环的所有极点',['线性外部通道的补偿误差表现为新的输入，反馈分母由回路本身决定。执行器饱和后需要回到真实系统检查。','提前添的力可能多了或少了，剩下的误差还得交给反馈。']],
      ['串级的外环一定要最大速度',['先量与内环的速度差，再看两个环合在一起的裕度和负载响应。','内圈够快，外圈才有时间照着它的结果慢慢修位置。']]
    ],
    flow:[['先分清目标','速度、精度、裕度分别量','先看哪一项没达标'],['挑频段','超前放到新交越，滞后改善低频','快的地方留余量，慢的地方补偏差'],
      ['把已知信息用起来','给定与扰动可走前馈加法点','知道变化时提早出力'],['就近纠偏','先验内环，再验外环','速度先稳住，位置再跟上']],
    refs:{cn:'自动控制原理常用超前校正、滞后校正、前馈补偿与串级控制。',de:'Phasen-Vorhalteglied、Phasen-Verzögerungsglied、Vorsteuerung、Kaskadenregelung。',en:'Lead compensation、lag compensation、feedforward、cascade control。',
      diff:'内环增益的 i 来自 inner；本章公式中它不是 PID 的积分项。LE-EA 的实例是电流内、速度外，分层思路相同。'},
    link:[['LE-EA 入门第 7 章：电机双闭环与由内向外整定','../电力电子与电气传动入门/index.html#ch7']],
    key:[['把补相位放在新穿越','w0'],['检查滞后的精度与慢尾','w2'],['用同一个负载比较两环','w4']],
    sum:'超前先找新交越，滞后先订低频误差；前馈使用已知信号，串级用快反馈就近稳住内部量。',
    sumS:'跟不上匀速目标，就只给慢动作加力。知道干扰要来就提前补，里面快的一圈先把它挡住。',
    cheat:[['超前峰：ω_m=1/(T√α)','在新交越用完整回路读裕度'],['低频增益乘 β','单位斜坡静差约除以 β'],
      ['前馈在反馈外加进去','用误差余量检验模型估计'],['先内后外','量两个各自的 90% 时间']],
    quiz:[quiz('知道三秒时会有股力往回拉，什么时候补这股力最好？',['等指针偏了再补','力一来就同时补上','过一阵慢慢补'],1,'不用等出现偏差，偏差就几乎不出现。'),
      quiz('里面多加一只速度表，主要好处是什么？',['速度一变就能先纠正','不再需要位置表','电机变轻了'],0,'位置还没落后，里面一圈已经动手。'),
      quiz('串级第一步通常从哪里整定？',['先速度内环','先尽量加大位置外环','两个同时任意调'],0,'外环以后看到的是已闭合的内环。'),
      {...quiz('超前滤波器在最大补角处也抬高倍率。裕度在哪读？',['原单位交越','新单位交越','直流'],1,'先在新幅频图找 0 dB。'),hard:true},
      {...quiz('已知输入负载，补偿恰好相反时，哪一项改变？',['对象实际受力','原线性反馈特征分母','伺服电机的物理惯性'],0,'两个输入在对象入口相加。'),hard:true}]
  });
})();
