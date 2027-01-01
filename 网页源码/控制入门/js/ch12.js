(() => {
  const {quiz,lessonStep,line3,xyRange}=ControlLesson;
  const keys=['比例、积分与微分','滤波与测量微分','PID 整定和参数','限幅与抗饱和'];
  const use=[
    ['比例','水温偏低时需要及时提高热量。','按眼前温差立即推动执行器，大小与温差成比例。',['水龙头一变，热水器先调整火力。','电机位置差大时，驱动器提高作用量。']],
    ['积分','有持续负载时，位置可能一直差一点。','把每段误差积进控制量，即使眼前误差归零也能维持补偿。',['热水器抵消持续的进水温差。','电机带固定负载时自动补回静差。']],
    ['微分','指针已经很快地向目标赶，继续大推会越过去。','用测到的变化趋势提前收力，并用滤波限制噪声放大。',['水温正在快速上升时提前收火。','伺服驱动按转速趋势提前制动。']],
    ['整定','大小不同的对象不能直接照搬一套旋钮。','先从对象的阶跃或临界周期求初值，再看余量和实测效果逐项调整。',['不同管长的热水器要分别验温。','温度控制器更换传感器后重新核定增益与相位裕度。']],
    ['抗饱和','执行器推到极限时，积分若还积，会把多余的推力留到后半程。','当误差只会把执行器推得更超限时暂停积分，恢复控制权后再继续。',['热水器满功率后避免控制量积得太大。','有限电流的伺服定位可减少松开限幅后的冲高。']]
  ];
  const sample=(rows,key)=>rows.map(a=>[a.t,a[key]]);
  const tr=(points,color='blue',dash)=>({points,color,dash});
  const guide=(end,v)=>tr([[0,v],[end,v]],'gold',[5,4]);
  const run=o=>Ctl.pidMotor(o);
  const configs=[{kp:4},{kp:4,kd:1},{kp:4,ki:2,kd:1}];
  const base=configs.map(o=>run(o));
  const stats=(el,rows)=>U.stats(el,rows.map(([l,v])=>({l,v})));
  const f=U.f;
  const stages=[
    ['先看蓝柱如何推','还差得多时，哪一根柱子先变长？',
      'P=K_p(r−y)，K_p=4。盘面红针指向位置，金色短线固定在目标。蓝柱朝上推是正，朝下拉是负；盘面角度与柱长使用不同刻度。',
      '红针还离金线很远时，蓝柱先往上顶。过了金线，蓝柱转向下面。把它当作眼前看见偏差后的推力。','蓝柱只听当前的误差。',use[0],
      {note:'柱高按各项在本步出现的峰值缩放，比较真实出力时看读数。'}],
    ['加入红柱提前收手','针还没碰金线，谁已经朝下了？',
      '在 P 外加入 K_d=1 的测量微分，滤波时间 0.02 s。正向速度使 D 为负，所以红柱可在误差仍为正时朝下。目标突然变动只直接进入 P，测量微分没有给定微分踢。',
      '指针还没到金线，但它已经跑得很快。红柱先向下，像有人提前踩刹车。蓝柱可能仍向上，这一刻得合起来读。','红柱看动势。',use[2],
      {g:quiz('位置还偏低但正快速上升，红柱通常朝哪？',['向下收力','向上大推','一定为零'],0,'上升的测量趋势会在执行器中扣掉一部分。')}],
    ['让金柱攒持续的偏差','负载一直拉着电机，针已经对准时金柱还能出力吗？',
      'K_i=2，积分状态的变化率是 K_i e。只要还有同向偏差，金柱就继续积。遇到恒定负载时，稳态的 P 和 D 可以归零，I 保留反向补偿量。',
      '金柱记得之前一直差的那一点。现在指针已经对准，金柱仍能托住负载。那一点推力是前面一点一点攒出来的。','金柱把长期误差留成推力。',use[1],
      {note:'这一步在 3 s 加入恒定 −1 扰动。'}],
    ['四根柱子读同一个时刻','什么量会真的送到电机？',
      '绿色柱是 P+I+D；这一步没有执行上限。各分量方向可能相反，合量按带符号加法读取。整定时先看合量是否过大，再追溯哪项造成。',
      '把朝上的力加起来，再扣掉向下的力。绿柱显示这一刻送给电机的总推力。看谁对着针的运动方向出力，就能找出谁在刹车。','各柱按自己的本步峰值缩放。请用读数做带方向的加法。',use[3],
      {g:quiz('蓝柱向上、红柱向下时，怎样得到绿柱？',['两项都加绝对值','按原方向相加','只看红柱'],1,'方向相反的贡献会抵消。')}],
    ['推到上限时盯住积分','执行器拉满以后，为什么还会冲过头？',
      '给定 5 rad，执行量限在 ±1。绿色显示实际限幅输出，金柱是允许条件积分后的内部状态。继续积分会把命令推到可用范围之外；暂停同向积分令控制器更早恢复制动。',
      '绿柱已经被挡住，执行器没有更多力可加。继续让金柱攒下去，过目标后还得花很久把它卸掉。让金柱在推不动时先等一下，就能早点收手。','看实际用上的力和积住的力。',use[4],
      {note:'绿柱采用实际执行量；白色两条短线标示 ±1。柱高按各项在本步出现的峰值缩放，表里保留真实数值。'}]
  ];
  M3D.story('pid-forces',{
    title:'看三项出力怎样在同一时刻合起来',cam:{th:.35,ph:.35},
    steps:stages.map(a=>lessonStep(...a)),
    build(W){
      const disk=W.add(new W.T.Mesh(new W.T.CylinderGeometry(.76,.76,.14,48),W.mat(0x587493)));
      disk.rotation.x=Math.PI/2;disk.position.set(-1.66,1.05,0);
      const pointer=line3(W,0xf57567,2), goal=line3(W,0xffcb66,2);
      const colors=[0x679ffc,0xffcc66,0xfa6e5f,0x52d4a0];
      const bars=colors.map(c=>{
        const mesh=W.add(new W.T.Mesh(new W.T.BoxGeometry(.27,1,.28),W.mat(c)));
        const color=mesh.material.color, hsl={};
        mesh.onBeforeRender=()=>{
          color.setHex(c);
          if(W.mode==='soft'){color.getHSL(hsl);color.setHSL(hsl.h,hsl.s,Math.min(.37,hsl.l));}
        };
        return mesh;
      });
      const limit=[line3(W,0xb4bdc8,2),line3(W,0xb4bdc8,2)];
      const axis=line3(W,0x889ab0,2);
      const series=[base[0],base[1],run({...configs[2],load:-1,loadTime:3}),base[2],run({...configs[2],target:5,limit:1,clamp:true,end:12})];
      const n=[4.5,2.7,9,5.5,6.1], names=['P · 比例','I · 积分','D · 微分','实际出力'];
      const channels=['P','I','D','u'];
      const peaks=series.map((rows,i)=>channels.map(key=>
        Math.max(1e-8,...rows.filter(q=>q.t<=n[i]).map(q=>Math.abs(q[key])))));
      let step=0,t=0;
      function paint(){
        const list=series[step], row=list[Math.min(list.length-1,Math.floor(Math.min(n[step],t*.4)/(list[1].t-list[0].t)))];
        const max=step===4?5:1, angle=y=>2.45-2.0*y/max;
        const tip=(y,z)=>[-1.66+.64*Math.cos(angle(y)),1.05+.64*Math.sin(angle(y)),z];
        pointer.draw([[-1.66,1.05,.10],tip(row.y,.10)]);
        goal.draw([tip(max,.11),[-1.66+.83*Math.cos(angle(max)),1.05+.83*Math.sin(angle(max)),.11]]);
        const vals=[row.P,row.I,row.D,row.u];
        bars.forEach((b,j)=>{
          const height=.84*vals[j]/peaks[step][j];
          b.scale.y=Math.max(.012,Math.abs(height));b.position.set(-.34+.67*j,.91+height/2,.10);
        });
        W.hud(M3D.rows([['时间',f(row.t,2,'s')],['电机位置',f(row.y,2,'rad')],
          ...names.map((a,j)=>[a,bars[j].visible?f(vals[j],2):'—'])]));
      }
      return {step(i){
        step=i;t=0;
        const shown=[i>=0,i>=2,i>=1,i>=3];
        bars.forEach((b,j)=>{b.visible=shown[j]; if(shown[j])W.label('term'+j,names[j],[-.34+.67*j,.03,.19]);});
        W.label('disk','位置指针',[-1.66,1.92,.1]);W.label('goal','给定',[-1.03,1.62,.11],'cur');
        axis.draw([[-.59,.91,.10],[1.94,.91,.10]]);
        limit.forEach((l,k)=>{l.line.visible=i===4;const y=.91+(k===0?1:-1)*.84/peaks[4][3];l.draw([[1.46,y,.25],[1.88,y,.25]]);});
        W.extent=[[-2.47,1.98],[-.12,2.03],[-.20,.31]];
        paint();
      },update(dt){if(dt>0){t=(t+dt)%(n[step]/.4+1);paint();}}};
    }
  });

  function tracks(ui,state,specs){
    return specs.map(([el,label,end,key])=>Ctl.plot(ui[el],()=>{
      const traces=state()[key];
      return {xr:[0,end()],yr:xyRange(traces,[0,0]),ylabel:label,traces};
    }));
  }
  function modes(el,labels,change,initial='0'){
    return U.chips(el,labels.map((label,j)=>({k:String(j),label})),k=>change(+k),initial);
  }
  const stairs=[
    {title:'先看拧了水龙头，多久才有变化',ui:'ctls / chips / plot + plot2 / stats',
      how:['用一阶加纯滞后描述出水温升：对象稳态增益 1、时间常数 20 s、默认纯滞后 5 s。两个按键分别保留比例和加入积分；再拖滞后，比较右图的命令与到达对象的热量。','热水器收到加热命令，热水还要走过管子。先选只用眼前偏差加热，再让旋钮记住一直没消掉的偏差。拖长等待，看送出去的热量多久才在右图跟上。'],
      after:['归一单位给定为 1，图上数值表示相对所需温升。采样步内的一阶温升用指数精确推进，延迟按过去的控制量队列读取。这里运行 120 s，延迟长且积分过强时须看是否仍在摆。','管子更长时，命令和实际加热隔得更远。温度开始变化后也要等一阵才到位。先看最后稳在哪，再留意有没有来回晃。'],
      try:[['把等待设回 5 s，两档来回切换。','只用比例的长期温升约为 0.5；加积分后逐步向 1 靠近。'],['把等待拖到 12 s，观察给定附近的回摆。','同一控制器面对更晚到的反馈时，可能摆得更明显。']],
      why3:use[0],
      init(ui){
        let mode=0, rows=[], series={};
        const d=U.controls(ui.ctls,ui.id,[{k:'L',label:'热量等待',min:0,max:12,step:.5,v:5,fmt:v=>f(v,1,'s')}],redraw);
        const views=tracks(ui,()=>series,[['plot','出水温升',()=>120,'y'],['plot2','命令与到达',()=>120,'u']]);
        modes(ui.chips,['只用 P','加一点 I'],j=>{mode=j;redraw();});
        function redraw(){
          rows=Ctl.heater({delay:d.L,kp:1,ki:mode?.055:0});
          series={y:[tr(sample(rows,'y')),guide(120,1)],u:[tr(sample(rows,'u')),tr(sample(rows,'delayed'),'red',[4,4])]};
          views.forEach(v=>v.redraw());
          stats(ui.stats,[['蓝线 · 命令最先发出','0 s'],['红虚线 · 对象最早收到',f(d.L,1,'s')],['120 s 温升',f(rows.at(-1).y,3)]]);
        }
        redraw();
      }},
    {title:'拖过三个动作，看谁改变峰值',ui:'chips / plot + plot2 / stats',
      how:['三档只改控制器。依次比较 P(4)、PD(4,1)、PID(4,2,1)；第二个图把执行量和三项分开追踪。性能按第 6 章对单位阶跃的首峰和最后进入 ±2% 带的时间来量。','先看蓝色位置线过不过金线，再看右图找这一刻的推力。先让只看眼前的办法跑一遍。随后加提前收力，最后再加记住偏差。'],
      after:['滤波微分在主例子中显著降低首峰；积分改变闭环特征式，加回后首峰与调节时间增加。I 改善长期误差，D 的效果也可用第 11 章回路相位来解释。实际参数须一起复核。','红色的收手动作会压低冲高。金色的记忆能补长期偏差，也可能让第一下冲高更多。实际设定时把两项结果放在一起看。'],
      try:[['切换 P、PD、PID，比较三档超调。','约为 30.5%、3.8%、25.9%。对本组参数，三个动作一起用时要再检查暂态。']],
      why3:use[2],
      init(ui){
        let i=0, series={};
        const end=8, defs=[['plot','位置',()=>end,'y'],['plot2','推力分量',()=>end,'u']];
        const views=tracks(ui,()=>series,defs);
        modes(ui.chips,['比例 K=4','加 D=1','再加 I=2'],j=>{i=j;refresh();});
        function refresh(){
          const rows=base[i].filter(q=>q.t<=end), p=sample(rows,'y'), metrics=Ctl.responseMetrics(sample(base[i],'y'),1);
          series={y:[tr(p),guide(end,1)],u:[tr(sample(rows,'u'),'ink'),tr(sample(rows,'P')),
            ...(i>0?[tr(sample(rows,'D'),'red')]:[]),...(i>1?[tr(sample(rows,'I'),'gold')]:[])]};
          views.forEach(v=>v.redraw());
          stats(ui.stats,[['首峰超调',f(metrics.overshoot,1,'%')],['2% 调节',f(metrics.settled,2,'s')],
            ['右图颜色','蓝 P、金 I、红 D、深色合量']]);
        }
        refresh();
      }},
    {title:'给定跳变和测量噪声分开试',ui:'chips / ctls / plot + plot2 / stats',
      how:['保持 K_p=4、K_d=1、滤波 0.02 s，对比测量微分和误差微分。噪声是传感器上 22 Hz 的正弦，滑块改变幅值。左图是执行量，右图是位置；比较最开始的执行量与后半段抖动。','点两种看动势的办法，比较刚给目标时，左图有没有猛踢一下。再慢慢拉高测量噪声，盯住后半段的执行器。小小的噪声能让它一刻不停地抖。'],
      after:['滤波微分的高频增益趋于 K_d/T_f，而理想微分会随频率继续增大。把滤波时间增大可减轻高频抖动，也让微分的提前作用减弱；改后用同一频率范围重新测。','给收手动作加一层滤波，可以少跟很快的小波纹。滤得太多会把真正的动势也抹平。先量抖得多不多，再看遇到转弯时能否及时收手。'],
      try:[['噪声设为 0，误差微分与测量微分来回切换。','给定跳变时，误差微分的滤波器尚未跟上，新误差先产生一脚大推力。'],['增加噪声并看 2–3 s。','位置仍较平滑，执行量上的波纹先变大。']],
      why3:use[2],
      init(ui){
        const end=3;
        let method=0, series={};
        const s=U.controls(ui.ctls,ui.id,[{k:'noise',label:'测量噪声幅度',min:0,max:.04,step:.002,v:0,fmt:x=>f(x,3,'rad')}],refresh);
        const views=tracks(ui,()=>series,[['plot','实际执行量',()=>end,'u'],['plot2','电机位置',()=>end,'y']]);
        modes(ui.chips,['对测量微分','对误差微分'],j=>{method=j;refresh();});
        function refresh(){
          const a=run({end,dt:.0005,kd:1,noise:s.noise,derivative:method?'error':'measurement'});
          series={u:[tr(sample(a,'u')),tr(sample(a,'D'),'red')],y:[tr(sample(a,'y')),guide(end,1)]};
          views.forEach(v=>v.redraw());
          const late=a.filter(x=>x.t>=2.6).map(x=>x.u);
          stats(ui.stats,[['初始微分项',f(a[0].D,1)],['后段执行量峰峰值',f(Math.max(...late)-Math.min(...late),3)]]);
        }
        refresh();
      }},
    {title:'先用比例顶住，再看看积分能否补齐',ui:'chips / plot + plot2 / stats',
      how:['在 10 s 向电机输入端加恒定 −1，保持 D=1、K_p=4。选择是否使用 K_i=2。左图量位置，右图量实际控制量和积分贡献，金虚线只在左图表示目标。','在十秒时有一股力一直往反方向拉。先不让控制器攒偏差，再开积分。看最后针有没有回到金线，也看哪一条线留下了托住负载的力。'],
      after:['静止时微分项为零，电机需要 +1 抵住负载。不用积分，误差必须是 1/4 = 0.25 rad。加上积分后，I 能提供这份出力。这里与第 8 章的扰动入口相同，扰动符号相反，所以留下的误差也反号。','只靠眼前偏差加力，就得留一点偏差才能抵住负载。打开积分后，先前积下来的力可以一直托住，针就慢慢回到原处。'],
      try:[['比较 29 s 附近位置；同时在右图核对实际执行量。','两档最终都提供约 +1，无积分的位置约 0.75，有积分回到约 1。']],
      why3:use[1],
      init(ui){
        const end=30,banks=[0,2].map(ki=>run({ki,kd:1,end,load:-1}));let i=0,series={};
        const views=tracks(ui,()=>series,[['plot','位置',()=>end,'y'],['plot2','执行量与积分',()=>end,'u']]);
        modes(ui.chips,['无积分','有积分'],j=>{i=j;refresh();});
        function refresh(){
          const a=banks[i],last=a.at(-1);
          series={y:[tr(sample(a,'y')),guide(end,1)],u:[tr(sample(a,'u')),tr(sample(a,'I'),'gold')]};
          views.forEach(v=>v.redraw());
          stats(ui.stats,[['最终位置',f(last.y,3)],['蓝 · 末执行量',f(last.u,3)],['金 · 末积分贡献',f(last.I,3)]]);
        }
        refresh();
      }},
    {title:'推到头时同时量命令、实际出力和积累',ui:'chips / plot + plot2 / stats',
      how:['给定 5 rad，PID 为 (4,2,1)，执行器限幅 ±1。左图是位置；右图蓝线是限幅后输出，红虚线是原命令，金线是积分贡献。两种策略只切换积分条件，其余保持相同。','目标一下走远，执行器最多只能推到上限。右图红虚线是想用的力，蓝线才是能用的力，金线是攒下来的那份。点开抗饱和，看针何时开始收手。'],
      after:['条件积分在超限且误差会使超限更严重时暂停积分，方向反过来可以释放积累。它要与实际限幅保持一致。若命令有别的速率约束，还要另外跟踪实际执行量。','拉满之后还往同方向攒，就会让回头等待更久。需要往反方向收力时，仍允许把积下来的量放掉。两次实验只改这一条行为。'],
      try:[['对比关闭与开启，量峰值和稳定时间。','关闭约 78% 超调、约 19 s；开启约 1.8%、约 5.5 s。'],['关注红虚线穿回蓝线的时刻。','红线进入可用范围以后，执行器才有余地随命令改变。']],
      why3:use[4],
      init(ui){
        const end=40,banks=[false,true].map(clamp=>run({ki:2,kd:1,target:5,limit:1,end,clamp}));let i=0,series={};
        const views=tracks(ui,()=>series,[['plot','位置',()=>end,'y'],['plot2','执行量及积分项',()=>end,'u']]);
        modes(ui.chips,['继续积累','条件积分'],j=>{i=j;refresh();});
        function refresh(){
          const a=banks[i], y=sample(a,'y'), m=Ctl.responseMetrics(y,5);
          series={y:[tr(y),guide(end,5)],u:[tr(sample(a,'raw'),'red',[5,4]),tr(sample(a,'I'),'gold'),tr(sample(a,'u'))]};
          views.forEach(v=>v.redraw());
          stats(ui.stats,[['峰值超调',f(m.overshoot,1,'%')],['2% 调节',f(m.settled,2,'s')],['最初原始命令',f(a[0].raw,1)]]);
        }
        refresh();
      }},
    {title:'两条齐格勒–尼科尔斯路线，先求一个起点',ui:'chips / chips2 / plot / stats',
      how:['阶跃法用热模型的过程增益 1、滞后 5 s 和时间常数 20 s。临界法用带 0.1 s 测量环节的电机，保持纯比例直到临界 K_u=12 并量周期。选择 P、PI、PID 得参数；图保留测量方法的原始曲线。','先选温度慢慢起来的曲线，或者一直来回摆的曲线。前者量等待与爬升，后者量一圈的时间和当时的比例力度。再选要装几只旋钮，底下给一个起步的档位。'],
      after:['下面的读数使用经典 Z–N 表的标准式。两种整定通常偏冲，实际从更温和的档位开始验证；不可在可能损坏设备的现场强行激起持续振荡。本图临界状态只在仿真里演示。','底下的数给你一个起点。带真实负载时，从能看清反应的较轻档试起，边看冲高边加。持续晃动只在这个模型里示范。'],
      try:[['切到热水器并选 PID。','表给 K_p=4.8、T_i=10 s、T_d=2.5 s。'],['再切临界法，看两条金线之间的时间。','一圈约 1.405 s。PID 起点 K_p=7.2、T_i≈0.702 s、T_d≈0.176 s。']],
      why3:use[3],
      init(ui){
        const P=2*Math.PI/Math.sqrt(20), end=8;
        const plant=Ctl.series(Ctl.motor(),Ctl.tf([1],[.1,1]));
        const limit=Ctl.step(Ctl.feedback(Ctl.series(Ctl.gain(12),plant)),{end,dt:.006});
        const heating=ControlLesson.values(100,t=>t<=5?0:1-Math.exp(-(t-5)/20),400);
        let mode=0, kind=2;
        const view=Ctl.plot(ui.plot,()=>{
          if(!mode)return {xr:[0,80],yr:[0,1.2],ylabel:'阶跃温升',traces:[tr(heating),tr([[5,0],[25,1]],'gold',[4,4])]};
          return {xr:[0,end],yr:xyRange([tr(limit)],[0,1]),ylabel:'临界比例的电机位置',
            traces:[tr(limit),tr([[3,-.25],[3,1.9]],'gold',[4,4]),tr([[3+P,-.25],[3+P,1.9]],'gold',[4,4])]};
        });
        modes(ui.chips,['温升阶跃法','临界增益法'],j=>{mode=j;refresh();});
        modes(ui.chips2,['P','PI','PID'],j=>{kind=j;refresh();},'2');
        function refresh(){
          const a=mode?Ctl.zn('ultimate',['P','PI','PID'][kind],12,P):Ctl.zn('step',['P','PI','PID'][kind],4,5);
          view.redraw();
          stats(ui.stats,[['比例 Kp',f(a.kp,3)],['积分时间',a.ti?f(a.ti,3,'s'):'关闭'],['微分时间',a.td?f(a.td,3,'s'):'关闭'],
            ['并联 Ki / Kd',f(a.ki,3)+' / '+f(a.kd,3)]]);
        }
        refresh();
      }}
  ];
  Course.chapter({
    id:'ch12',n:12,t:'PID',de:'PID-Regler',s:'从热水器的等待，读到电机的推、记忆和收手',
    h:'热水还没到，龙头该再拧一点吗？',
    lede:['热水有运输滞后，刚拧的动作不会立即出现在出水温度上。用实际误差、误差的累计和测量变化三项构成控制器；用滤波、限幅和现场整定让算式具备可执行性。',
      '拧一下以后，过一阵才感觉到温度在变。可以按眼前差多少推一下，记住一直差的那一点，或者看见温度升得快就先收手。这里把三件事分开试。'],
    open:{q:'出水仍偏冷，却正在很快升温。哪一个动作会最先因为升温快而收力？',
      o:['只看当前温差的比例','累计过去温差的积分','看升温速度的微分'],a:2,
      ans:['测量微分把温度的正速度变成负的控制贡献。比例仍由当前正误差产生正控制量，积分也可能正在增长。',
        '温度离目标还差一截，比例还想加热。先收手的是看见温度一直往上赶的那一个。'],
      can:['三个旋钮分别管什么？','为什么测量含噪时要滤波？','怎样让满力工作的执行器及时恢复收手？']},
    kp:keys,pre:['ch6','ch8','ch11'],story:'pid-forces',
    intu:{p:[
      ['比例项 P 只看当前误差。设恒定负载需要 +1 的出力，比例增益为 4。若只靠 P 来平衡，必须留 0.25 的误差。增益加大能减小这个误差，但本课的电机同时会损失相位裕度。',
        '差得远就推得多，差得少就推得轻。缺点是一直有人拉住时，可能得留下那一点偏差才推得动。力度调很大以后还要看会不会摆。'],
      ['积分项 I 把带正负号的误差面积乘积分系数，累加到原值上。上一例里，若 I 已存下 +1，误差回零后就能靠 I 托住负载。若积分增长太快，越过目标后还得花时间消掉多余的积累。',
       '每过一小段时间，就把还差的一点记下来。长期偏差终于消掉了，记下来的力还在。攒得太快也会让回头来不及。'],
      ['本例的微分项 D 看指针的运动趋势。指针还没到目标，但转得很快时，负的速度反馈会先减小推力。测量抖动也有很大的变化率，所以微分通道配有低通滤波器。',
        '指针朝目标跑得很快时，可以先把力收小。细碎的测量抖动也会被当成动势，所以需要滤去一部分。']],
      why3:use[0]},
    eq:[
      ['u*=K_p e+I+D，İ=K_i e','e=r−y，I 与 D 用执行量单位；输入到执行器前的命令用 u* 表示。'],
      ['D(s)=−K_d sY(s)/(1+T_f s)','测量微分只取 y，T_f 为低通时间常数；用误差微分则将 −Y 换成 E。'],
      ['K_i=K_p/T_i，K_d=K_p T_d','适用于标准式到并联式，两式使用相同微分滤波及给定通道时才等价。'],
      ['y(t)=1−exp[−(t−5)/20]（t≥5）','热过程单位开环阶跃。提前部分为零；滞后 5 s，过 20 s 再量约 63.2% 的温升。']
    ],
    w:stairs,
    derive:[
      ['比例让系统马上看见误差，积分让它能在零误差时出力','用电机 θ/u=1/[s(0.5s+1)]。固定负载 d 加在电机输入，平衡速度为零，因此 u+d=0。仅有 P、D 时 D 最后为零，留下 K_p e=−d。加入积分且闭环稳定、执行器有足够余量，I 变为 −d，误差可以归零。用第 8 章的灵敏度路线也可得到相同结论。'],
      ['微分的方向由你量的是谁决定','将微分加在测量值上得到 −K_d sY/(1+T_f s)，对位置就是负速度滤波反馈。整体反馈通道的微分仍进闭环特征式；给定前向通道只有 P 与 I，因而同一组参数下测量微分与全误差微分的极点可相同，给定阶跃的分子却不同。带噪声时从测量到命令的增益要跟着实测。'],
      ['为什么主例的 PD 明显更稳一些','理想测量且暂忽略 T_f，闭环分母为 s²+(2+2K_d)s+2K_p，给定分子是 2K_p。K_p=4 时，K_d 从 0 到 1 增大实部衰减，阻尼比由 0.354 到 0.707。带 0.02 s 滤波的模型是三阶，页面报告带滤波仿真，不能用二阶式替换精确峰值。滤波后的峰约 3.8%，2% 调节约 2.04 s。'],
      ['为什么加积分以后还要重新看性能','带 D 的理想二阶再加 I，特征式中出现新的低频状态和闭环分子零点。使用 4、2、1 的仿真，超调回到约 25.9%、2% 调节约 4.84 s。第 11 章的裕度能解释额外低频相位落后和交越频率移动，但最终约束需要在同时有给定、负载、传感器和滤波的模型上量。'],
      ['齐格勒–尼科尔斯阶跃法的完整参数表','令过程近似增益 K、滞后 L、时间常数 T，A=T/(KL)。参数列为 K_p、T_i、T_d。P 行 (A，关，关)；PI 行 (0.9A，L/0.3，关)；PID 行 (1.2A，2L，0.5L)。先量阶跃的最终倍率与开始变化的时间，再用起始切线与最终水平线的交点估 T。纯一阶加滞后可直接从模型读。热水器 K=1、L=5 s、T=20 s，因此 A=4、PID 为 (4.8，10 s，2.5 s)。'],
      ['齐格勒–尼科尔斯临界增益法的完整参数表','先关 I、D，只改变 P。在安全的模型试验中记录持续等幅的临界增益 K_u 与振荡周期 T_u。P 行 (0.5K_u，关，关)；PI 行 (0.45K_u，T_u/1.2，关)；PID 行 (0.6K_u，T_u/2，T_u/8)。慢表模型的临界根为 ±j√20，因此 T_u=1.405 s，K_u=12，PID 起始为 (7.2，0.702 s，0.176 s)，并联系数约为 (7.2，10.25，1.26)。两种经验表通常偏冲。'],
      ['串联、标准及并联三套旋钮怎样对读','理想串联式写成 K_s(1+1/(T_is s))(1+T_ds s)。乘开后，标准式增益 K_p=K_s(1+T_ds/T_is)，T_i=T_is+T_ds，T_d=T_is T_ds/(T_is+T_ds)；并联则用 K_i=K_p/T_i、K_d=K_p T_d。反找串联时间是方程 x²−T_i x+T_i T_d=0 的两根，按约定较大根给 T_is。T_i<4T_d 时没有这类正实串联时间。实际带滤波与两自由度时，先对照方框结构与滤波位置，再换参数。'],
      ['手调按 P、I、D 的顺序','关 I 和 D，从小比例起步，先观察给定增加时输出是否上升，记录峰值和稳定裕度。再逐步增大积分系数，看负载加上后误差多久回零。若末段拖得更久或出现反复摆动，就把积分系数调小。最后用少量滤波微分压住冲高，同时看执行器上的噪声；出现供电、阀位等限幅时先加条件积分。每次只动一项，重跑给定与扰动两种试验。'],
      ['实际出力与积分为什么要分别记录','限幅后的 u 与命令 u* 不同。只有命令超出可用范围且 e 的方向让超限更深时，冻结 I；误差反向时照常积分使状态退出饱和。这个规则等同于检查 (u*−u)e 的符号，阈值取执行器真实上下限。若实际有效控制由另外一个更内层的环路限制，可以增加跟踪型抗饱和，让积分跟踪可实现的执行量。']
    ],
    ex:{t:'从临界读数换到并联参数',
      stem:'慢表电机在 K=12 时出现 1.405 s 等幅周期。用临界法求 PID 的起始值，并换成并联形式。',
      sol:['临界比例档提供 K_u=12、T_u≈1.405 s。表中查 PID 行，K_p=0.6K_u=7.2。',
        '积分时间 T_u/2≈0.7025 s，微分时间 T_u/8≈0.1756 s。写清秒，量纲不能用增益代替。',
        '并联换算 K_i≈10.25、K_d≈1.26。若配测量微分与滤波，先把二者记录在参数表。',
        '把初值回到同一个模型，重新做阶跃扰动、限幅和噪声测试；是否可接受最终由目标和余量决定。']},
    mis:[
      ['误差已经为零，积分就一定清零',['积分状态在此时保持。恒定逆向负载时该状态可为非零。','针到位以后，之前攒的力还可以继续托住负载。']],
      ['微分越强越好',['传感器噪声会被微分放大；滤波可在控制带宽和噪声间折中。','越盯小波纹，执行器可能抖得越厉害。']],
      ['同名 PID 旋钮都能抄同一个值',['设备可能用串联式、标准式或并联式，时间与增益须先按公式换算；微分输入和滤波位置也会不同。','先看旋钮读的是力度还是时间，再抄数。']]
    ],
    flow:[['先让 P 起作用','由误差定即时推力','先按眼前的差推一步'],['加 I 检验静差','持续负载下注入同向面积','用以前攒下的力托住负载'],['加滤波 D 看首峰','测量微分提前制动','到目标前先收手'],['把可执行条件加回','限幅时有条件地暂停积分','推不动时先别继续攒']],
    refs:{cn:'标准式常记 K_p、T_i、T_d；并联也用 K_p、K_i、K_d。',de:'PID-Regler，常把 K_P、T_n（Nachstellzeit）、T_v（Vorhaltezeit）列为参数。',en:'Proportional–integral–derivative controller；并联系数通常写 K_p、K_i、K_d。',
      diff:'T_i/T_n 与 T_d/T_v 是时间；K_i 与 K_d 是系数。测量微分和积分限幅是结构选择，迁移设置时一并对照。'},
    key:[['把三项加进同一个电机','w1'],['对比条件积分','w4'],['两种经典整定','w5']],
    sum:'P 对当前误差出力，I 留住持续补偿，滤波 D 用趋势提前收力。按实际限幅、噪声和扰动核对整定。',
    sumS:'先按差距推一下。一直差的那点慢慢补，跑得太快就先收手。推到头时，暂停多攒出来的力。',
    cheat:[['K_i=K_p/T_i','积分时间换并联系数'],['K_d=K_p T_d','微分时间换并联系数'],
      ['外部恒定负载','检查执行量与最终位置'],['超过限幅还想同向推','暂停本步积分']],
    quiz:[quiz('推到上限、误差仍使同向命令增大，条件积分怎么做？',['暂停','按更大值积累','清空整个状态'],0,'冻结这一刻的积分变化，保留已有状态。'),
      quiz('对测量值微分时，给定跳变的瞬间哪一项直接改变？',['P','测量微分 D','滤波状态'],0,'测量还没发生跳变。'),
      quiz('带慢表电机临界法要同时记录哪两项？',['临界增益和周期','直流误差和噪声频率','饱和幅值和速度上限'],0,'这两个数决定经典临界法的初值。')]
  });
})();
