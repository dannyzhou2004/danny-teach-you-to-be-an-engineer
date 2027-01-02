(() => {
  const {quiz,lessonStep,box,line3,values,xyRange}=ControlLesson;
  const {traces:tr,stat,chips,frameTable}=DigitalLesson;
  const f=U.f, T=5, modelDelay=5, tau=20, a=Math.exp(-T/tau), b=1-a, phi=Math.exp(-T/10);
  const keys=['最少拍与拍间波纹','热过程延迟与大林','史密斯预估与误差','同条件性能对照'];
  const use=[
    ['最少拍','有时需要尽快到位，但要先知道对象消耗了几拍。','从想要的输出反推当前输入，再检查执行器能否做到。',['洗澡前希望出水尽早达到合适温度。','执行器按离散位置目标准备每拍命令。']],
    ['等待与波纹','只在采样时量结果容易漏掉两拍之间的摆动。','画连续对象的拍间响应，再用同一采样周期复核命令。',['只隔一段时间看一次机械指针，可能错过最高点。','在定位系统上用连续轨迹核对无纹波设计。']],
    ['史密斯预估','热水还没到，反馈读数无法立即反映刚拨的热量。','先用内部模型估计，再用真实与延迟模型的差修正。',['热水器控制器先估算正在管里移动的那一段。','纸机定量传感器装在产线下游时可试滞后补偿。']],
    ['大林算法','只求最快可能让一开始的指令过大，也会放大模型失配。','先指定平稳的一阶形状，再按对象与运输时间倒算。',['热水温度逐步靠近合适范围。','轧机测厚仪在辊缝后方，需要按距离与带速留出运输时间。']],
    ['同条件比较','不同的限幅、扰动和读数窗口会把方法之间的差异混在一起。','在同一对象上同时量峰值、回到误差带的时间与最大命令。',['换两种加热方案时使用同样的水温与用水量。','换设备控制策略前保留实测的同条件基线。']]
  ];
  const stepStages=[
    ['开加热，管口还没变','手上什么时候才感觉到温度变化？',
      '把传感器放在管子的末端。真实通道先走完 5 s 运输时间，再进入时间常数 20 s 的测温模型。左侧入口改变，蓝色旧水与暖橙色新水同时留在管道里。',
      '一开加热，新水要先走完整根管子。手边摸到的还是原来的水。','管口迟到，入口动作已经发生。',use[0],
      {note:'暖色段是升温的水，冷色段是原温度的水；管内的移动放慢演示。'}],
    ['用模型先看到变化','还没收到出水，电脑能先看什么？',
      '后侧是电脑内的假热水器与假水管。模型一边算没有运输延迟的温升，一边送一份经过 5 s 的模型输出供比较。真水与模型各自收到同一条已发出的加热命令。',
      '电脑里再养一台假热水器，同样的命令也给它一份。它能先告诉电脑：这下会升多少。','同一命令走真实管和模型管。',use[2],
      {g:quiz('模型先读到温升，手上能提前摸到热水吗？',['不能','能马上摸到','会提前 20 秒'],0,'预估会早一点，真实运输时间仍在。')}],
    ['先在模型里读未迟到的结果','手上暂时没变，控制器会不会一直加力？',
      '软件直接读内部无延迟模型的温升作为预估。真实与模型的管口一致时，修正项为零。金线先从模型计算端接到前侧比较仪，不是从假管的末端提前取值。',
      '手上还没变，控制器先看电脑里算出的温升，决定要不要再加。','预估取自无延迟模型。',use[2],
      {ks:'电脑看的是那份不用等的。',note:'金线取数在假水管之前。真正量到的温度仍来自前侧管口。'}],
    ['真水一到，再对账','真实的管突然变长，差值会从哪里出现？',
      '把真实运输改成 7.5 s，模型仍为 5 s。真实管口减假管口得到修正量；修正与无延迟预估相加，送回控制器。只有传感器实际察觉变化后，未知扰动才进入这个反馈。',
      '真管比假管长时，假的先到。两边一对账，差多少就补多少。','真实和假管末端对账，差值修正预估。',use[2],
      {qs:'真管变长了，差别从哪里看出来？',gs:{q:'真管比假管长，靠什么纠正？',o:['真管和假管末端的差','只看电脑里的假热水器','只看给定'],why:'两边同样位置的读数一比，差的就是没料到的那部分。'},g:quiz('实际管变长而模型不变，需改用哪份差值作修正？',['真管口减模型管口','只取内部热水器温度','入口命令减给定'],0,'修正来自两个同类延迟输出的差。')}],
    ['慢一点也能做得准','一定要用一脚很大的命令赶到目标吗？',
      '使用保留一阶尾巴的目标模型，入口命令不再一下用到 4.52。动画以一个较缓和的热输入示范，主图继续用动力学比较最少拍、史密斯和大林。末端留一秒观察。',
      '目标定得慢一点，第一下就不用拧到头。温度慢慢贴到目标上。','让期望曲线缓一点，第一下用力可以更小。',use[3],
      {note:'画面使用慢速示意，算法的超调和调节时间以二维数值实验为准。'}]
  ];
  M3D.story('heater-real-and-model',{
    title:'真水在路上，电脑也在算一份对照',cam:{th:.34,ph:.43},
    steps:stepStages.map(x=>lessonStep(...x)),
    build(W){
      const zz=[.72,-.70],yy=[.46,1.31], left=-1.73,right=1.48;
      const sources=zz.map((z,j)=>box(W,[.64,.72,.69],j?0x52728c:0x924e36,[-2.08,yy[j],z]));
      const tanks=zz.map((z,j)=>box(W,[.58,.57,.65],0x526d8a,[1.78,yy[j],z]));
      const shells=zz.map((z,j)=>line3(W,0xb2c9dc,2));
      shells.forEach((s,j)=>{s.line.userData.nofit=false;s.draw([[left,yy[j]-.16,zz[j]],[right,yy[j]-.16,zz[j]]]);});
      const segments=zz.map((z,j)=>Array.from({length:11},(_,k)=>box(W,[.245,.23,.27],0x527cb0,
        [left+.13+(right-left-.22)*k/10,yy[j],z])));
      const estimate=line3(W,0xf7ba55,4), check=line3(W,0x61b8e3,5);
      estimate.line.userData.nofit=check.line.userData.nofit=false;
      estimate.draw([[-2.08,1.34,-.67],[-2.08,1.87,-.67],[-.60,1.87,-.67],[-.6,1.79,-.08]]);
      check.draw([[1.78,1.31,-.7],[2.12,1.76,-.70],[2.12,1.76,.72],[1.78,.5,.72]]);
      const sign=box(W,[.48,.23,.29],0xaa7831,[-.6,1.75,-.08]);
      const cold=new W.T.Color(0x3168a3),hot=new W.T.Color(0xd47737);
      let i=0,t=0;
      const temp=(s,D)=>1-Math.exp(-Math.max(0,s-D)/20);
      function paint(){
        const now=Math.min(10,t*1.25), L=i>=3?7.5:5, size=i===4?.76:1;
        segments.forEach((row,j)=>row.forEach((v,k)=>{
          const delay=j?5:L, dist=(k+.5)/row.length;
          const phase=Math.min(1,Math.max(0,(now-delay*dist)*2))*size;
          v.material.color.copy(cold).lerp(hot,phase);
        }));
        tanks.forEach((g,j)=>g.material.color.copy(cold).lerp(hot,Math.min(1,temp(now,j?5:L)*2.6*size)));
        W.hud(M3D.rows([['模拟时间',f(now,1,'s')],['真管口温升',f(size*temp(now,L),3)],
          ['假管口温升',i?f(size*temp(now,5),3):'—'],['预估起点',i>=2?f(size*temp(now,0),3):'—'],
          ['管口差',i>=3?f(size*(temp(now,L)-temp(now,5)),3):'—']]));
      }
      return {step(s){
        i=s;t=0;segments[1].forEach(v=>{v.visible=i>=1;});shells[1].line.visible=tanks[1].visible=sources[1].visible=i>=1;
        estimate.line.visible=sign.visible=i>=2;check.line.visible=i>=3;
        W.extent=[[-2.42,2.25],[0,2.05],[-1.11,1.13]];
        W.label('real','真水管',[-1.04,.26,1.03]);W.label('tap','实际温度',[1.77,.76,1.03],'cur');
        if(i>=1)W.label('virtual','假水管',[-.88,1.49,-.91]);
        if(i>=2)W.label('source','无延迟预估',[-.65,1.95,-.29],'cur');
        if(i>=3)W.label('adjust','管口差修正',[1.8,1.94,.39]);
        paint();
      },update(dt){if(dt>0){t=(t+dt)%9;paint();}}};
    }
  });

  const direct=(o={})=>Ctl.heatRun({mode:'direct',phi:0,T,end:150,...o});
  const dahlin=(o={})=>direct({phi,...o});
  const filtered=(p,lo,hi)=>p.filter(([t])=>t>=lo&&t<=hi);
  const metrics=r=>Ctl.responseMetrics(r.points,1);
  const last=r=>r.points.at(-1)[1];
  const desired=(end,rate)=>values(end,t=>t<=modelDelay?0:1-Math.exp(-(t-modelDelay)/rate),220);
  const target=end=>tr([[0,1],[end,1]],'gold',[5,4]);
  const signal=(rows,key)=>rows.map(q=>[q.t,q[key]]);
  function timePlot(el,read,end,label,base=[0,1]){
    return Ctl.plot(el,()=>{
      const v=read(), traces=Array.isArray(v)?v:v.traces;
      return {xr:[0,end()],yr:xyRange(traces,base),ylabel:label,traces,marks:v.marks||[]};
    });
  }
  function displayMetric(value){return value==null?'观察内未收住':f(value,1,'s');}
  const block=(x,y,label,size=.20)=>({x,y,label,size});
  const wire=(points,label)=>({points,label});

  Course.chapter({
    id:'ch19',n:19,lite:true,t:'直接设计与大滞后（进阶）',de:'Direkte Reglerauslegung und Totzeit',
    s:'先定每拍想要的样子，再处理迟到的反馈',h:'最少要等几拍，热水才能到手上',
    lede:[
      '从已定的输出轨迹倒推控制器。先在带纯滞后的热水器做最少拍，再用二阶电机看到采样点与拍间运动的差别。接着用史密斯和大林处理大滞后，最后在同条件下比较。',
      '热水器的热水要先走一段管子。明知要等，控制器怎么办？'],
    open:{q:['每 5 s 调一次加热，水要先跑 5 s 才到，之后温度还得逐渐升。第零拍加热，最早哪次采样可以读到 1？','每 5 秒改一次加热，水要先走 5 秒才到手边。现在开加热，最早第几次读数能到目标？'],
      o:['刚接通就能读到','第 1 拍','第 2 拍，前提是命令足够大'],a:2,
      ans:['在 5 s 首次出现新的热输入，位置连续的一阶状态此时仍为零。5–10 s 给加热足够的作用时间；用逆模型令第 2 拍恰好为 1。',
        '第 2 次。头 5 秒水还在路上，下一个 5 秒才升温，第一下还得推得够大。'],
      can:['怎样用两拍倒算第一次要推多大？','为什么拍上到了，拍间可能还在摆？','估计管长不准时，哪种设计能继续工作？']},
    kp:keys,pre:['ch12','ch13','ch16','ch17','ch18'],story:'heater-real-and-model',
    intu:{p:[
      ['每 5 s 更新一次，水从加热器到探头也要走 5 s。第 0 拍发出命令，第 1 拍时影响刚到，温度还没有升起来。第 2 拍才有可能读到目标温升。先写下这三次想读到的值 0、0、1，再倒算第一拍要给多大命令。',
        '想让温度早点到，第一下就得推得很猛。机器给不出那么大，就会冲过头再回来。'],
      ['史密斯预估器先用模型估计还没传到探头的变化，等实测值到了再修正。大林算法则主动放缓目标。这两种设计都要保留水流的运输时间。',
        '明知要等，就让电脑先跑一个不用等的假热水器。假的先告诉它结果，真水到了再对账。']],
      why3:[use[0][0],[use[0][1],'想快点到，先得知道水要走多久。'],[use[0][2],'从想要的结果倒着算，第一下要推多少。'],use[0][3]]},
    eq:[
      ['y_k = a y_{k−1} + b u_{k−2}','a=e^(−5/20)≈0.7788，b=1−a。对象一拍运输，然后一拍升温。'],
      ['u₀ = 1/b','最少拍若要求 y₂=1，拍前初值为零，首拍命令约 4.521，之后为 1。'],
      ['反馈量 = 预估 + 修正','预估用无延迟模型的 y_m，修正用真实 y 减去有延迟模型的 y_md。'],
      ['期望速度 φ=e^(−T/T_c)','大林目标先保留物理等待，再按时间常数 T_c 上升。']
    ],
    w:[
      {title:'先写想要的三格，再倒算两次出力',only:'hard',ui:'chips / ctls / row / plot + plot2 / stats',
        how:['T=5 s，延迟恰为 1 拍，初值为零。读数表分开显示第 0、1、2 拍。默认首拍命令 1，拖到目标值或点“用两拍倒算”；左图为实际连续温升，右图为每拍保持的命令。',
          '先写头一格是零，等水走完那一拍仍是零。现在希望下次听到钟声时温度正好到一。拖第一次加热多少，直到金点落在目标线上。'],
        after:['解 y[2]=b u[0] 得 u[0]≈4.521。之后只需保持 u=1，在本一阶模型就没有拍间波纹。约 9.9 s 进入 2% 带。','第一下要加得特别大，才赶得上两拍的目标。到了以后只需维持原来的目标温度。实际装置给不出这么多时，就得换做法。'],
        try:[['先用 1，再用两拍倒算的命令。','5 s 时两次温度都还是零；10 s 左图两次读数不同。'],
          ['试把第一拍略调大一点。','在 10 s 已经冲过目标，之后再慢慢落回。']],why3:use[0],
        init(ui){
          const end=40,marksTimes=[0,5,10,15,20,25,30,35,40];let heat=[],commands=[],marked=[];
          const s=U.controls(ui.ctls,ui.id,[{k:'u',label:'头一拍的热量',min:.5,max:5.8,step:.01,v:1,fmt:w=>f(w,3)}],refresh);
          const one=timePlot(ui.plot,()=>({traces:[tr(heat),target(end)],marks:marked}),()=>end,'连续温升');
          const two=timePlot(ui.plot2,()=>[tr(commands)],()=>end,'保持的热量',[0,1]);
          chips(ui.chips,['普通输入 1','用两拍倒算'],i=>s.set({u:i?1/b:1}));
          function y(t){if(t<=5)return 0;if(t<=10)return s.u*(-Math.expm1(-(t-5)/20));return 1+(b*s.u-1)*Math.exp(-(t-10)/20);}
          function refresh(){
            heat=values(end,y,240);commands=Ctl.staircase([[0,s.u],[5,1],[end,1]]);
            marked=marksTimes.map(x=>({x,y:y(x)}));
            frameTable(ui.row,['拍号','时刻 / s','真实温升'],[0,1,2].map(k=>[k,k*T,f(y(k*T),4)]),2);
            one.redraw();two.redraw();stat(ui.stats,[['第二拍读数',f(y(10),4)],['首拍命令',f(s.u,4)]]);
          }
          refresh();
        }},
      {title:'第一下需要的出力超过上限',lite:{ctl:['cap'],stat:['超调','2% 调节'],hide:['plot2']},
        guess:quiz('把加热上限从 5 拖到 2，第一下想给的约 4.5 就给不足了。温度会怎样？',['照样两拍到位','先到不了，后来又冲过头','一直停在零'],1,['上限 2 时首拍只给 2，内部仍按 4.5 记账，结果约 20.6% 超调、86.7 s 才进带。','机器给得少，控制器还以为给够了，之后补过头。']),
        ui:'ctls / plot + plot2 / stats',
        how:['名义管长、T=5 s，使用同一个最少拍控制器。左图显示实际温升。右图蓝为夹住后真正给出的命令，红虚线为控制器未限幅的内部结果。拖上限观察后续回摆；内部没有做限幅反算。',
          '把加热上限往下拖。机器给不出第一下那么大，看温度会怎样。'],
        after:['上限 2 时，首拍实际只给 2，内部状态仍保留试算值。结果约 20.6% 超调、86.7 s 调节。没有撞限的条件下，两拍的结果才成立。','上限拖到 2，控制器还以为给够了热，其实没给到。之后照原来的账去修，温度又冲高。'],
        try:[['将上限从 5 拖到 2。','第二拍达不到 1，之后会回摆。']],why3:use[0],
        init(ui){
          const end=145;let r=direct({end});
          const s=U.controls(ui.ctls,ui.id,[{k:'cap',label:'加热命令上限',min:1.2,max:6,v:5,step:.1}],refresh);
          const a=timePlot(ui.plot,()=>[tr(r.points),target(end)],()=>end,'温升');
          const b=timePlot(ui.plot2,()=>[tr(Ctl.staircase(r.holds)),tr(Ctl.staircase(signal(r.history.filter(p=>Math.abs(p.t%5)<1e-8),'calc')),'red',[4,4])],()=>end,'实际命令与试算');
          function refresh(){r=direct({end,limit:s.cap});a.redraw();b.redraw();const m=metrics(r);stat(ui.stats,[['超调',f(m.overshoot,1,'%')],['2% 调节',displayMetric(m.settled)]]);}
          refresh();
        }},
      {id:'delay-window',only:'hard',title:'管长预测不准还会怎样',ui:'ctls / chips / chips2 / plot / stats',
        how:['控制器始终按滞后 5 s 设计。把实际滞后改成 7.5 s，用 110、300、650 s 三段观察窗看同一次试验。对比当前窗内最后进带与长窗复核的读数。若曲线持续放大，仿真会提前截断。',
          '先选“试 7.5 s”。只看到 300 s 时，你会在哪一秒停表？再选“看长窗”，检查后面还有没有越过两根虚线。'],
        after:['7.5 s 时超调约 46.9%。如果只看前 300 s，会以为约 299 s 就收住了；再看久一点，它又晃出去，最后一次进带约在 452.5 s。实际 10 s 时发散，安全截断后报告未收住。','一开始看进了目标附近，只代表那一会儿刚好进去。下一个峰还可能再跑出来。管加得更长时，回摆会越来越大。'],
        try:[['选“试 7.5 s”，把窗口从 300 s 切到 650 s。','最后进带从约 298.8 s 变成 452.5 s。控制器没变，前一次停表太早。'],
          ['选 10 s，看读数如何处理。','截断表示观察范围内发散，不能给出有限调节时间。']],why3:use[4],
        init(ui){
          let end=110,r=direct({end:650});
          const s=U.controls(ui.ctls,ui.id,[{k:'L',label:'实际滞后',min:5,max:10,v:5,step:.25,fmt:v=>f(v,2,'s')}],refresh);
          const g=timePlot(ui.plot,()=>[tr(filtered(r.points,0,end)),target(end),tr([[0,.98],[end,.98]],'mut',[3,4]),tr([[0,1.02],[end,1.02]],'mut',[3,4])],()=>end,'温升');
          chips(ui.chips,['看前 110 s','看前 300 s','看长窗'],i=>{end=[110,300,650][i];refresh();});
          for(const [L,label] of [[5,'试 5 s'],[7.5,'试 7.5 s'],[10,'试 10 s']]){
            const b=document.createElement('button');b.type='button';b.textContent=$t(label);
            b.addEventListener('click',()=>s.set({L}));ui.chips2.appendChild(b);
          }
          function refresh(){r=direct({end:650,delay:s.L});g.redraw();const m=metrics(r);
            const windowPoints=filtered(r.points,0,end),cut=windowPoints.at(-1)[0]<end-1e-6;
            const local=Ctl.responseMetrics(windowPoints,1);
            stat(ui.stats,[['显示窗',f(end,0,'s')],['窗内超调',cut?'已截断':f(local.overshoot,1,'%')],['窗内最后进 2% 带',cut?'已截断':displayMetric(local.settled)],['650 s 复核',r.stopped?'持续放大':displayMetric(m.settled)]]);
          }
          refresh();
        }},
      {title:'同一个电机，在两拍间藏着波纹',only:'hard',ui:'ctls / chips / plot + plot2 / stats',
        how:['在同一 T、同一个电机与相同初值下切换：只要求采样点一拍到位，或者让位置、速度两拍都回到目标状态。左图蓝线按连续保持响应求，金点为采样；右图是命令。',
          '先让每次钟响时都刚好看见数字一。然后看两次钟响中间，针有没有偷跑过头。再改成多等一拍，同时让针真正停下来。'],
        after:['T=0.5 s 的一拍档命令约 5.437、−5.905、4.241、−3.047、2.188…；采到的点为 1，但最高约 1.364。被抵消的负零点 −0.718 留在命令的内部递推里，因而逐拍换号。T=0.2 s 最高约 1.439。两拍无波纹档分别约用 (3.164, −1.164) 和 (15.17, −10.17)，之后为零。',
          '只看钟响时，所有点都挺整齐。连续线却冲高再回来，右边命令也一会儿推、一会儿拉。两拍的做法让针真的停在一上，观察右图会发现周期缩短时需要更大的力。'],
        try:[['固定 T=0.5 s，切换两种办法。','一拍档金点已到而蓝线仍有峰；两拍档速度一起收住。'],
          ['再把 T 缩到 0.2 s，比右图命令峰值。','两种方案都需要更高的首拍出力。']],why3:use[1],
        init(ui){
          let i=0,r=Ctl.deadbeatMotor(.5,false);const end=()=>12*s.T;
          const s=U.controls(ui.ctls,ui.id,[{k:'T',label:'电机采样周期',min:.2,max:.5,v:.5,step:.02,fmt:v=>f(v,2,'s')}],refresh);
          const a=timePlot(ui.plot,()=>({traces:[tr(r.points),target(end())],marks:r.samples.map((y,k)=>({x:k*s.T,y}))}),end,'拍间位置 / rad');
          const b=timePlot(ui.plot2,()=>[tr(Ctl.staircase(r.holds))],end,'电机命令',[0,0]);
          chips(ui.chips,['只求拍上到位','两拍无波纹'],j=>{i=j;refresh();});
          function refresh(){r=Ctl.deadbeatMotor(s.T,!!i);a.redraw();b.redraw();
            stat(ui.stats,[['实际位置最高',f(r.peak.y,3,'rad')],['首拍出力',f(r.commands[0],3)],['对象负零点',f(r.zero,3)]]);
          }
          refresh();
        }},
      {title:'史密斯预估：电脑里先跑一遍',lite:{ctl:['L'],chip:['0','2'],stat:['灰 · 超调','蓝 · 超调'],hide:['plot']},
        guess:quiz('真管拉到 10 s，电脑里还按 5 s 算。蓝线会怎样？',['照样几乎不冲','冲过头明显变多','温度不会升'],1,['模型把到达时间估早了 5 s，修正项要等真水到达才起作用，超调从几乎零升到约 40.5%。','电脑以为早就到了，其实还没到，纠正就慢了半拍。']),
        ui:'ctls / chips / plot + plot2 / stats',
        how:['左图上排是真实热过程，其下分出一条同命令驱动的无延迟模型。模型再经名义延迟后与真温升对账，让差值加回预估。右图两次用同一 K_p、K_i=K_p/20 的连续 PI；灰虚线为普通 PI，蓝线为史密斯。',
          '灰线是普通控制，蓝线是史密斯。蓝线的电脑里有一台不用等水的假热水器。'],
        after:['K_p=4、实际与模型均为 5 s 时，普通 PI 约超调 50.1%、64.6 s；史密斯几乎无超调、24.5 s。模型仍记 5 s，真实变为 7、10 s 时，史密斯约超调 10.5%、40.5%。K_p=6 时普通 PI 约 100% 且 150 s 内未收；名义史密斯约 18 s。',
          '名义管长时，灰线冲得很高，蓝线几乎不冲。管子拉长后，电脑估早了，蓝线也会冲。'],
        try:[['选 K_p=4、两管各 5 s，比较同条件两线。','普通 PI 明显冲高，史密斯更早贴住目标。'],
          ['把真实管长拉到 10 s。','预估开始失准，蓝线明显回摆。']],why3:use[2],
        init(ui){
          const end=150;let ref,modified;
          const s=U.controls(ui.ctls,ui.id,[{k:'L',label:'真实管滞后',min:5,max:10,v:5,step:.25,fmt:v=>f(v,2,'s')},{k:'K',label:'比例 Kp',min:2,max:6,v:4,step:.25}],refresh);
          const d=Ctl.diagram(ui.plot,()=>({
            nodes:[{kind:'sum',x:.12,y:37,label:'Σ'},block(.34,37,'PI',.16),block(.70,37,'真热过程',.29),block(.36,111,'无延迟模型',.23),
              block(.67,111,'假管',.18),{kind:'sum',x:.87,y:155,label:'Σ'},{kind:'sum',x:.37,y:208,label:'Σ'}],
            wires:[wire([[.021,37],[.088,37]]),wire([[.153,37],[.26,37]]),wire([[.42,37],[.55,37]],['u',.48,22]),
              wire([[.846,37],[.970,37]],['真温升',.90,21]),wire([[.49,37],[.49,80],[.36,80],[.36,97]]),
              wire([[.475,111],[.58,111]]),wire([[.76,111],[.78,111],[.78,155],[.835,155]],['−',.809,138]),
              wire([[.93,37],[.93,155],[.900,155]],['+',.938,135]),wire([[.87,166],[.87,208],[.402,208]],['修正',.64,194]),
              wire([[.36,125],[.36,197]],['预估',.26,163]),wire([[.338,208],[.12,208],[.12,47]],['−',.14,64])] }),234);
          const p=timePlot(ui.plot2,()=>[tr(ref.points,'mut',[5,4]),tr(modified.points),target(end)],()=>end,'相同 PI 的温升');
          chips(ui.chips,['名义 5 s','实际 7 s','实际 10 s','Kp=6'],i=>s.set(i===3?{K:6}:{L:[5,7,10][i]}));
          function refresh(){
            const o={kp:s.K,delay:s.L,dt:.01,end};
            ref=Ctl.heatRun(o);modified=Ctl.heatRun({...o,mode:'smith'});
            p.redraw();d.redraw();const m=metrics(modified), q=metrics(ref);
            stat(ui.stats,[['灰 · 超调',f(q.overshoot,1,'%')],['灰 · 调节',displayMetric(q.settled)],
              ['蓝 · 超调',f(m.overshoot,1,'%')],['蓝 · 调节',displayMetric(m.settled)]]);
          }
          refresh();
        }},
      {title:'大林让目标像一阶一样贴过去',only:'hard',ui:'ctls / plot + plot2 / stats',
        how:['用滑块选期望时间常数。左图以金虚线绘目标采样轨迹的连续参考形状，蓝线按实际热过程和 T=5 s 的保持计算。右图对照最少拍命令。名义管为 5 s，拖实际管长看失配。',
          '这次不着急一脚加到位，先规定温度怎样慢慢靠近。把滑块拖到十秒那档，再看右图第一下力小了多少。管长变过也要再试。'],
        after:['T_c=10 s，φ≈0.6065。第一命令约 1.779，名义调节约 44.2 s。实际管 7.5 s 超调约 2.7%，10 s 约 15.0%、72 s。上限 2 在名义条件不触发；扰动 0.3 后的峰值偏差要与最少拍在相同条件再比。',
          '第一下没有那么猛，温度贴过去也多花一段时间。管子变长仍会让它回摆，但这一档比冲得很急的策略好管。'],
        try:[['把时间常数选为 10 s，再试管长 7.5、10 s。','蓝线依次出现更明显的冲高。']],why3:use[3],
        init(ui){
          const end=125;let r=dahlin({end}), baseline=direct({end}); 
          const s=U.controls(ui.ctls,ui.id,[{k:'Tc',label:'目标时间常数',min:5,max:25,v:10,step:1,fmt:v=>f(v,0,'s')},
            {k:'L',label:'实际滞后',min:5,max:10,v:5,step:.25,fmt:v=>f(v,2,'s')}],refresh);
          const a=timePlot(ui.plot,()=>[tr(r.points),tr(desired(end,s.Tc),'gold',[5,4])],()=>end,'实际与所定形状');
          const c=timePlot(ui.plot2,()=>[tr(filtered(Ctl.staircase(baseline.holds),0,end),'mut',[4,4]),tr(Ctl.staircase(r.holds))],()=>end,'命令');
          function refresh(){r=dahlin({phi:Math.exp(-T/s.Tc),end,delay:s.L});baseline=direct({end,delay:s.L});
            a.redraw();c.redraw();const m=metrics(r);stat(ui.stats,[['首拍命令',f(r.holds[0][1],3)],['超调',f(m.overshoot,1,'%')],['2% 调节',displayMetric(m.settled)]]);
          }
          refresh();
        }},
      {title:'把三种方法放到同一套条件下',only:'hard',ui:'chips / ctls / row / plot + plot2 / stats',
        how:['同一热水器、T=5 s、单位给定、名义管长 5 s。上限、实际滞后、80 s 后的扰动对三个算法完全相同。史密斯在这一格用采样 PI，参数 K_p=4、K_i=0.2。左图画温升，右图画实际加热量。',
          '三种办法一起加热，三次用同一条真水管，遇到的负载也一样。左边看哪条线比较平，右边看要送多大力。先按名义档比较，再改上限和管长。'],
        after:['表中调节时间使用当前窗口内最后进带，扰动开启则计入 80 s 后恢复。带极慢尾巴时应拉长窗口再验。本格用于同条件比较，前一格的连续史密斯与这里的采样史密斯各有各的数值。',
          '同一条件下，快不等于最省力，稳也不等于最快到。把是否进带、何时到和要用多少热一起看。'],
        try:[['切换共同限幅，再按“扰动 +0.3”。','三个算法都遇到同一扰动；对照峰值偏差和命令上限。']],why3:use[4],
        init(ui){
          const end=180,c=['blue','red','gold'],name=['最少拍','史密斯','大林'];let bank=[],load=0;
          const s=U.controls(ui.ctls,ui.id,[{k:'L',label:'共同实际滞后',min:5,max:10,v:5,step:.25,fmt:v=>f(v,2,'s')},
            {k:'cap',label:'共同限幅',min:1.2,max:6,v:6,step:.2}],refresh);
          const a=timePlot(ui.plot,()=>[...bank.map((r,j)=>tr(r.points,c[j])),target(end)],()=>end,'温升');
          const b=timePlot(ui.plot2,()=>bank.map((r,j)=>tr(Ctl.staircase(r.holds),c[j])),()=>end,'实际命令',[0,2]);
          chips(ui.chips,['无扰动','80 s 加 0.3'],i=>{load=i?.3:0;refresh();});
          function refresh(){
            const o={T,end,delay:s.L,load,limit:s.cap};
            bank=[direct(o),Ctl.heatRun({...o,mode:'smith'}),dahlin(o)];
            frameTable(ui.row,['方案','超调','2% 调节','扰动后最大偏差'],bank.map((r,j)=>{
              const m=metrics(r),late=r.points.filter(p=>p[0]>=80).map(p=>Math.abs(p[1]-1));
              return [name[j],f(m.overshoot,1,'%'),displayMetric(m.settled),load?f(Math.max(...late),3):'—'];
            }));
            a.redraw();b.redraw();stat(ui.stats,[['控制周期','5 s'],['同一扰动接入点','温度惯性之前']]);
          }
          refresh();
        }}
    ],
    derive:[
      ['先认出真正物理上不能跳过的拍','运输 5 s 恰等一拍。首次命令 u[0] 从 t=5 s 起作用在温度惯性上，下一次读到温度是 t=10 s。令 q=z⁻¹，采样对象为 b q²/(1−a q)。想要 y[2] 达到 1 时必须保留 q² 等待，因为不存在可执行的向前补拍。'],
      ['用想要的闭环反推出控制器','以 H(z)=Y/R 为期望形状，单位负反馈有 H=GD/(1+GD)。解 D=H/[G(1−H)]。先挑能实现的 H，再检查反算是否产生不稳定逆动态、提前量或过大的命令。热水器的最少拍取 H=q²；开环对象稳定的惯性可以从目标传递式里反算补偿，但失配不能忽略。'],
      ['逐拍手推到两拍再维护','用零初值固定 y[1]=0。y[2]=(1−a)u[0]，于是首拍需要 4.5208。第二次命令作用在 10–15 s；要保持在 1，令 1=a×1+b u[1] 得 u[1]=1。之后照此保持。单位对象的拍内温升在首次作用区间单调增加，随后起点与平衡点同为 1，因而无波纹。周期越短，首拍越大：滞后仍是整数拍时，T=1.25、2.5、5、10 s 分别要 16.51、8.51、4.52、2.54，T 趋于零时大约是 τ/T。最少拍越想快，要的出力就越大。'],
      ['控制器内部为什么会留下换号的模式','电机位置对象的分子有 z=−b₂/b₁ 的零点。T=0.5 s 时约 −0.718。令闭环只晚一拍并恰好到位，为了得到那串样本，反算时 G(z) 的分子进入控制器分母。于是 −0.718 成了命令里的一个极点，过了起初的两拍，上一拍命令乘约 −0.718 就得到下一拍。检查采样点看不到这个动态，真实保持的输出在拍内依然运动。'],
      ['两拍无波纹不是把曲线抹平','将期望闭环的分子也放入 G(z) 的离散零点，使反算不再含其逆因子。选择两拍序列时，令 u₀=1/(b₁+b₂)，u₁=−a u₀，之后零。代回精确保持的状态更新，两拍末不仅位置为 1，而且速度为零，后面不再移动。周期越短，为积出同样的位置所需的加速度和出力越大。'],
      ['史密斯框图从同一发出的命令取两份模型','令 M 为无滞后的模型输出，M_d 为经过估计滞后的那份。控制器反馈用 M+(Y−M_d)。模型精确且没有扰动时，Y−M_d=0，稳定性可以先按无运输延迟的设计估算。真实 Y 仍晚到，超出模型的变化必须先被真实传感器看到，修正才能出现。下游直接扰动不同于入口未知扰动，后者会同真实信号一起延迟到传感器。'],
      ['模型准确时，史密斯就是晚 L 秒的无延迟回路','匹配时 Y 与 M_d 相等，反馈量就是 M，控制器面对的是没有滞后的回路，闭环特征式 1+CG=0 里不再有 e^(−sL)；Y 只是把无延迟结果整体晚 L 秒。用同样的 PI 独立仿真核对：K_p=4 无延迟回路 19.56 s 进带，史密斯 24.56 s，正好相差 L=5 s。'],
      ['大林让指定一阶时间常数约束出力','取期望 φ=e^(−T/T_c)，H=(1−φ)q²/(1−φ q)。于是 D=(1−φ)(1−aq)/[b(1−φ q−(1−φ)q²)]。写回程序得到 u[k]=φu[k−1]+(1−φ)u[k−2]+[(1−φ)/b](e[k]−a e[k−1])。T_c=10 s 时，首拍只需 (1−φ)/b≈1.779；先留出余量，再用实际模型验证。'],
      ['用同一采样、限幅和扰动才可比较','在本例 80 s 把 0.3 加到真实温度惯性的输入，名义管和不限幅时，最少拍最大偏差约 0.118，大林约 0.132。大林忽略小误差所换来的低峰值命令，并不保证每次扰动也最小。每种方法都应量峰、观察长尾，并说明控制器限幅反算是否开启。现场纸机定量与轧机测厚都要核算传感器物理距离造成的延迟。']
    ],
    ex:{t:'给长管热过程选一个可执行的首拍',stem:'热过程时间常数 20 s、运输 5 s，T=5 s。上限 2。比较最少拍和期望时间常数 10 s 的大林首拍，并说明如何复核。',
      sol:['先从对象求 a≈0.7788、b≈0.2212。晚两拍才有第一个可见非零输出。',
        '最少拍首拍 1/b≈4.521，超过上限；两个方案面对同一个限制，不应把限幅拿掉再比较。',
        '大林的 φ=e^(−0.5)≈0.6065，首拍 (1−φ)/b≈1.779，在名义约束内。',
        '检查实际管变长和持续负载的两次实验。逐项记录最大偏差、进入带的时间和实际命令峰值。']},
    mis:[
      ['最少拍一定没有波纹',['最少拍可以只指定采样序列，二阶内部状态会继续运动。必须检查两拍之间。','钟响时都刚好对，不代表两声之间针没走远。'],'hard'],
      ['史密斯能够提前量到未知扰动',['模型只能预测已给的命令和假设内的扰动，未知变化仍要等传感器看到。','电脑可以先算预计到哪，手上那份变化还是得等真的来。']],
      ['模型差一点，最快方案就一定会多等固定几秒',['模型误差可能激发很慢的振荡或发散，不能给固定的时间补偿。','第一次回到附近不算数，再量后面的几次。']]
    ],
    flow:[['先订每拍样子','区分物理等待与控制器选择','先说第几拍到'],['倒算一拍出力','从采样对象反推命令','问执行器第一下给不给得出'],
      ['选预估或较慢目标','分清史密斯的差与大林的一阶设定','真水和假水对账，或者改成慢慢贴近'],['同条件验证','连续时域、限幅和扰动一起看','三次用同一条管']],
    refs:{cn:'直接数字设计、最少拍、无纹波最少拍、史密斯预估、大林算法。',de:'Deadbeat-Regelung、Smith-Prädiktor、Dahlin-Regler。',en:'Direct digital design、deadbeat control、Smith predictor、Dahlin algorithm。',
      diff:'滞后是以时间计的运输，惯性是开始变化以后的快慢；两个量都要与 T 分开记录。'},
    key:[['手推两拍热水器','w0'],['用二阶电机看到波纹','w3'],['同条件比较三种方法','w6']],
    sum:'倒算最快轨迹时要保留运输等待与对象零点；史密斯先预估再对账，大林指定较慢的期望响应。用真实拍间和执行上限复核。',
    sumS:'明知要等，就在电脑里先跑一个不用等的模型。想到得太快，第一下可能超出机器能给的。',
    cheat:[['最少拍的真等待不能省','先定可实现的目标'],['只看整拍会漏掉波纹','比较真实连续曲线'],
      ['史密斯反馈用 M + (Y − M_d)','把估计与修正分开'],['大林首拍 (1−φ)/b','名义目标越慢，初始出力越小']],
    quiz:[quiz('史密斯预估里，电脑里那台假热水器比真的多了什么本事？',['不用等水走管子','更省电','量得更准'],0,'它不用等水流过管子，结果早早知道。'),
      quiz('真管变长了，电脑还按原来的长度算，会怎样？',['照样一样稳','估早了，容易冲过头','水跑得更快'],1,'真水还没到，电脑以为早到了，纠正就慢了。'),
      {...quiz('最少拍热水器在 5 s 的温度刚开始受新输入时，状态会瞬间到 1 吗？',['不会，要再经过升温','会立刻到 1','会先跳到 4.521'],0,'一阶温度状态连续。'),hard:true},
      {...quiz('被抵消的电机负零点在最少拍命令中会出现什么？',['命令逐拍换号','控制器没有任何动态','一定瞬间到零'],0,'逆模型留下负离散极点。'),hard:true},
      {...quiz('比较两种补偿策略，哪种试验公平？',['固定同一真实管长、限幅和扰动','只给一方提高上限','只给一方缩短管长'],0,'比较时应隔离控制策略的影响。'),hard:true}]
  });
})();
