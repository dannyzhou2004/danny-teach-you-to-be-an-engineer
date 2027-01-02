(() => {
  const {quiz,lessonStep,box,line3,values,xyRange}=ControlLesson;
  const {traces:tr,stat,chips,frameTable}=DigitalLesson;
  const f=U.f, deg=180/Math.PI, gain=Ctl.balanceGain(), g=9.81, l=.25;
  const keys=['状态与方程','状态反馈与配极点','能控、能观与观测器','采样与执行极限'];
  const use=[
    ['状态','只记录当前位置时，可能漏掉正在加速还是在减速。','找一组足够描述眼下状态的数量，用它们和输入推出下一刻。',['过路口同时看自己在哪、车跑多快。','伺服驱动同时估计轴角度和转速。']],
    ['状态反馈','能立住的车还可能不断跑远，单一读数管不了所有动作。','将各状态加权成同一个出力，用闭环根检验实际位置与倾角。',['平衡扫帚时要顾到手在哪，还要顾到杆会往哪倒。','自动平衡平台同时控制姿态和水平位置。']],
    ['能控与能观','执行器所在位置或传感器选择不合适，会留下无法控制或看不到的状态。','通过可达方向或随时间出现的独立测量检查设计。',['只看车身是否垂直无法知道车离起点多远。','决定轴编码器与角度传感器要不要同时安装。']],
    ['观测器','测速可能过于敏感，也可能没有直接的速度传感器。','从位置和角度做模型预测，以真实读数的不符修正估计。',['只从两张相隔很近的照片估速度容易受噪声干扰。','把编码器的读数和模型交给观测器估计速度。']],
    ['离散实现与限幅','力度足够的理论模型和真实执行器并不总能给出相同动作。','按非线性限幅试初值，再按真实采样与排队时间检查闭环。',['轮子抓地力不够时来不及赶到身体下面。','在机器人上按最坏时延和可用力矩设计保护。']]
  ];
  const labels=['倾角 θ / °','角速度 / (°/s)','位置 x / m','车速 v / (m/s)'];
  const modes=[{label:'不控制',gain:[0,0,0,0]},{label:'比例 20',gain:[20,0,0,0]},
    {label:'只管倾角',gain:[g+16,4,0,0]},{label:'四个状态',gain}];
  const pointSeries=(r,key,estimate=false)=>r.frames.map(o=>[o.t,(estimate?o.g:o.s)[key]*(key<2?deg:1)]);
  const coast=values(2*Math.PI,t=>[Math.cos(t),Math.sin(t)],128).map(p=>p[1]);
  const unit=tr(coast,'mut',[5,4]);
  const track=(el,read,end,label,guide=[0,0])=>Ctl.plot(el,()=>{
    const pack=read(), traces=Array.isArray(pack)?pack:pack.traces;
    return {xr:[0,end()],yr:xyRange(traces,guide),ylabel:label,traces,marks:pack.marks||[]};
  });
  const sensitivity=late=>{
    let lo=.004,hi=.15;
    for(let i=0;i<48;i++){const T=(lo+hi)/2;if(Ctl.schur(Ctl.balanceSample(T,gain,late)))lo=T;else hi=T;}
    return (lo+hi)/2;
  };
  const boundaries=[sensitivity(false),sensitivity(true)];
  const caps=[4,3,2],capture=caps.map(limit=>{
    let lo=0,hi=Math.atan(limit/g)*deg;
    for(let i=0;i<19;i++){const angle=(lo+hi)/2;if(Ctl.balanceRun({angle,limit,end:6}).fallen==null)lo=angle;else hi=angle;}
    return lo;
  });
  const posz=(arr,c='blue')=>arr.map(z=>({x:z.re,y:z.im,color:c}));
  const plotRoots=(el,read,discrete)=>{
    return Ctl.plot(el,()=>{
      const marks=read(), R=Math.max(discrete?1.18:2,...marks.map(p=>Math.max(Math.abs(p.x),Math.abs(p.y))*1.13));
      return {xr:discrete?[-R,R]:[-R,Math.max(1,...marks.map(p=>p.x*1.14))],yr:[-R,R],equal:true,
        xlabel:discrete?'z 的实部':'s 的实部',ylabel:'虚部',traces:discrete?[unit]:[],marks};
    });
  };

  let manualPush=0;
  const button='<button type="button" class="ctl-push" data-balance-push>推一把</button>';
  const strength={k:'push',hard:true,label:'水平推力 · 单位质量',min:.5,max:4,v:2,step:.25,fmt:v=>f(v,2,'N/kg')};
  const locusSlider={k:'rate',label:'回正的快慢（极点衰减）',min:-.8,max:3.5,v:2,step:.1,fmt:v=>f(v,1,'s⁻¹')};
  const scenes=[
    ['让车身歪一点，先别给它帮忙','只从直立偏一小点，会自己站回来吗？',
      '放开平衡车，初始偏角 5°、两种速度均为零。重力项使前倾进一步加大。画面用非线性方程推进，倒在地上后保持 1.5 s，再回到初始位置。',
      '车身歪 5°，松手不管。它不会自己站回来，越歪越快，最后倒下。','不控制时正实极点让偏差自己长大。',use[0],
      {ks:'不管它，歪度自己会越来越大。',note:'动作使用模型的半速，倒下停留 1.5 s。地面相邻金线相距 0.25 m。'}],
    ['先只扶住倾角','车身已经直了，轮子一定停在原地吗？',
      '倾角两极点配至 −8、−8，命令为 25.81θ+4θ′。轮子按位置变化转动；只用这两项时，位置自由度仍可能留下速度，继续往外走。',
      '只管车身直不直：车扶正了，轮子还在往前滚。点“推一把”试试。','扶直姿态，还需要让平移停住。',use[1],
      {ks:'扶直了，还得让车停住。',g:quiz('只管倾角时，车身直了说明哪个量一定归零？',['此时倾角','当前位置','轮子速度'],0,'位置和速度还需要各自检查。'),ctl:[strength]}],
    ['再把位置和车速送进控制器','四份读数会让车去哪？',
      '同样的 5° 初值。四状态按解析配置的 K 加权，行驶距离先增加再收向原点。车轮上的浅色辐条与位置成比例转动，左侧读数表四行对应状态。',
      '再看两只表：车走了多远、跑得多快。车扶直后，轮子会把多走的那段退回去。','四个量都进控制命令。',use[1],
      {ctl:[strength],note:'本步距离按真实模型以固定比例显示，车轮转角按滚动距离除以轮半径。'}],
    ['目标往前，车却先退一点','要过前面的线，为什么启动会先往后动？',
      '设目标从 x=0 改成 x=0.16 m，其他初值为零。位置误差按控制律先给反向加速度，轮子向后挪使车身获得前倾，然后再向前走。',
      '想往前走，轮子先往后挪一点，让车身前倾，再追上去。','启动先建立需要的前倾。',use[1],
      {g:quiz('由平衡起步向前走的第一小段，轮子往哪？',['往后','立刻持续向前','全程不动'],0,'往后移动支点能建立前倾。'),note:'目标在模拟 0.4 s 时移到前方，金色地面线表示目标位置。'}],
    ['把车推得更狠一点','把根太靠右，车还能回来吗？',
      '保留四状态，拖主导共轭极点实部的相反数。控制增益从目标四阶多项式重算，仿真继续用非线性方程，并限制 |a|≤4。按钮增加持续 0.12 s 的水平扰动，直到下次重新开始。',
      '把“回正的快慢”拖到负数，车越摆越歪，最后倒下。力有上限，歪太多就追不回来。','极点变化与限幅一起影响能否站住。',use[4],
      {qs:'回得太慢或反着来，车还扶得回来吗？',ks:'回得不对、力有限，就会倒。',ctl:[locusSlider,strength],note:'由模型实算，画面半速；倒下后 1.5 s 自动扶起。'}]
  ];
  M3D.story('balancing-cart',{
    title:'四只表看住一辆车',cam:{th:.25,ph:.35},
    steps:scenes.map((s,i)=>{
      const def=lessonStep(...s);
      if(i===1||i===2||i===4){def.hard+=$t(button);def.soft+=$t(button);}
      return def;
    }),
    build(W,P){
      const car=W.add(new W.T.Group());
      car.position.set(0,.27,.68);
      const tilt=W.add(new W.T.Group(),car);
      box(W,[.285,1.14,.28],0x41a691,[0,.58,.035],tilt);
      box(W,[.345,.24,.31],0xe9a957,[0,1.08,.04],tilt);
      const R=.245;
      const wheel=[-.14,.27].map(z=>{
        const w=W.add(new W.T.Group(),car);w.position.set(0,0,z);
        const ring=W.add(new W.T.Mesh(new W.T.CylinderGeometry(R,R,.11,32),W.mat(0x405778)),w);
        ring.rotation.x=Math.PI/2;
        box(W,[.067,2*R*.83,.025],0xecd28b,[0,0,.063],w);
        box(W,[2*R*.70,.04,.027],0x7d99b6,[0,0,.064],w);
        return w;
      });
      const base=box(W,[4.18,.08,.71],0x52667c,[0,-.045,.64]);
      const origin=line3(W,0xecb55d,2), ticks=line3(W,0x829bb0,68);
      const trajectory=line3(W,0x61a4e7,161), arrow=line3(W,0xf18065,5);
      trajectory.line.userData.nofit=false;
      // 车只挪几厘米，原样画看不清：地面前沿加一把放大 8 倍的尺，一格 2 cm，红条就是离开起点的距离
      const ZOOM=8, far=[.02,1.3], strip=box(W,[3,.05,.2],0x2a3a50,[0,...far]);
      const nick=Array.from({length:17},(_,j)=>(j-8)*.16).map(x=>box(W,[x?.012:.035,.03,x?.1:.2],x?0x9db0c8:0xffd866,[x,far[0]+.035,far[1]]));
      const off=box(W,[1,.07,.09],0xff4438,[0,far[0]+.06,far[1]]), head=box(W,[.05,.16,.2],0xff4438,[0,far[0]+.08,far[1]]), aim=box(W,[.05,.12,.2],0x3fd47c,[0,far[0]+.08,far[1]]);
      // 直立时该在的位置，和车身比一眼看出歪了多少
      const plumb=W.ghost(tilt,.22);
      const trackPoints=[];
      for(let j=-8;j<=8;j++){const v=j*.25;trackPoints.push([v,.006,.985],[v,.014,1.08],[v,.006,.985],[v+.249,.006,.985]);}
      ticks.draw(trackPoints);
      const bench=[Ctl.balanceRun({gain:modes[0].gain}),Ctl.balanceRun({gain:modes[2].gain}),Ctl.balanceRun(),
        Ctl.balanceRun({angle:0,target:.16})];
      let i=0,time=0,record=null,seen=0,setting='',manual=false;
      function choose(){
        const h=P.rate??2, key=[i,h,P.push,manual];
        if(setting===String(key))return;
        setting=String(key);
        const force=manual?(P.push??2):0;
        record=i===4?Ctl.balanceRun({gain:Ctl.balanceGain(h),limit:4,push:force,end:8}):
          manual?Ctl.balanceRun({gain:i===1?modes[2].gain:gain,push:force}):bench[i];
        const pts=record.frames;
        trajectory.draw(values(1,t=>{const p=pts[Math.round(t*(pts.length-1))];return [p.s[2],.03,.82];},160).map(p=>p[1]));
      }
      function paint(){
        const xs=record.frames, stop=xs.at(-1).t,k=Math.min(xs.length-1,Math.floor(Math.min(stop,time*.5)/(xs[1]?.t||.01)));
        const item=xs[k],s=item.s, fallen=record.fallen!=null&&time*.5>=stop;
        car.position.x=s[2];tilt.rotation.z=fallen?-Math.sign(s[0])*Math.PI/2:-s[0];
        wheel.forEach(w=>{w.rotation.z=-s[2]/R;});
        const gap=i===3?.16:0;
        const fine=i>=2&&!fallen, reach=Math.max(-1.42,Math.min(1.42,s[2]*ZOOM));
        strip.visible=off.visible=head.visible=fine;nick.forEach(n=>{n.visible=fine;});aim.visible=fine&&i===3;aim.position.x=gap*ZOOM>1.4?1.4:gap*ZOOM;
        off.scale.x=Math.max(.001,Math.abs(reach));off.position.x=reach/2;head.position.x=reach;
        origin.draw([[gap,.03,.35],[gap,.03,1.06]]);
        arrow.line.visible=i===3&&time*.5>=.4&&time*.5<1.6;
        arrow.draw([[.12,.10,1.06],[-.18,.10,1.06],[-.10,.10,1.01],[-.18,.10,1.06],[-.10,.10,1.11]]);
        W.hud(M3D.rows([['时间',f(item.t,2,'s')],['倾角',f(s[0]*deg,2,'°')],['角速度',f(s[1]*deg,2,'°/s')],
          ['位置',f(s[2],3,'m')],['车速',f(s[3],3,'m/s')],['加速度命令',f(item.u,2,'m/s²')],...(fallen?[['状态','已倒，稍后扶起']]:[])]));
      }
      return {step(s){
        i=s;time=0;seen=manualPush;manual=false;setting='';choose();
        W.extent=i>=2?[[-1.55,1.55],[-.08,1.5],[-.04,1.42]]:[[-2.15,2.18],[-.08,1.64],[-.04,1.19]];
        base.scale.x=i>=2?.72:1;
        ticks.line.visible=i<2;if(i<2)W.label('zero','地面 0 m',[0,.03,1.09],'cur');else W.label('fine','离起点（放大 8 倍，一格 2 cm）',[-.1,-.02,1.62],'red');W.label('body','车身',[.18,1.55,.59]);
        if(i===3)W.label('target','前方目标',[1.28,.28,1.3],'cur');
        paint();
      },update(dt){
        if(dt>0){
          if(seen!==manualPush){seen=manualPush;time=0;manual=true;}
          choose();
          time+=dt;
          if(time>=record.frames.at(-1).t*2+(record.fallen==null?1:1.5)){time=0;manual=false;choose();}
        }
        paint();
      }};
    }
  });

  Course.chapter({
    id:'ch20',n:20,lite:true,t:'状态空间与平衡车',de:'Zustandsraum und Balancierfahrzeug',
    s:'从角度和转速，到四个状态一起稳住一辆车',h:'只看到车歪了多少，够不够让它站住',
    lede:[
      '从主电机的角度与速度开始认识状态，建立平衡车四状态模型。先手配倾角两根，再给四个状态安排闭环根。最后把能控、能观、估计、采样与执行极限带回实际轨迹。',
      '车身现在没歪，可正快速往一边倒，下一刻就不一样了。只记一个角度不够。'],
    open:{q:'两辆车一时都直立。一辆停在原点，另一辆正往前滑。只看这一刻的角度，能预测两车下一刻的位置吗？',
      o:['能，角度一样就会走到同一位置','不能，还要知道位置和速度','需要知道过去的每一帧图像'],a:1,
      ans:['完整当前状态与未来输入足以推进模型。角度相同不等于状态相同，平移位置与平移速度是另外两个自由量。',
        '不能。车身一样直，动着的车下一刻就在别处。还得记下车在哪、跑多快。'],
      can:['一组足够的状态怎样选？','为什么只扶倾角的车还会走远？','怎么查能控、能观、限幅和按拍运行？']},
    kp:keys,pre:['ch2','ch6','ch7','ch15','ch17','ch18'],story:'balancing-cart',
    intu:{p:[
      ['给定模型和今后的输入，知道当前状态就能往后算。指针电机要记录转角和转速。换成平衡车，要同时记下车身的倾角与角速度、车轮的位置与车速。前一对描述车身怎么倒，后一对描述车轮怎么跑。',
       '车身歪多少只是一只表。还要看它正往哪边倒、倒得多快，车跑到哪、跑多快。'],
      ['能控问你能否选择输入，把状态送到想去的地方。能观问给你相同的已知输入，能否从一段测量记录分辨不同的初始状态。只测倾角时，把整辆车沿地面平移一米，角度记录不会变，位置差就藏住了。',
       '想扶住车，轮子得赶到车身下面。歪太多，要的力超过上限，就扶不回来。']],
      why3:[use[0][0],[use[0][1],'只看在哪儿，看不出正往哪儿去。'],[use[0][2],'记下几个数，就能接着算下一刻。'],use[0][3]]},
    eq:[
      ['电机状态 (θ, v)','θ̇=v；τv̇=u−v。第一行把速度积成位置，第二行由命令决定加速度。'],
      ['平衡车的四个状态','(θ, θ′, x, v)。θ′ 是角速度，v=x′ 是车速。摆长 l=0.25 m。'],
      ['θ″=(gθ−a)/l，x″=a','小角模型。向前倾为正；向前加速在倾角方程中减掉一份。'],
      ['a = 四项状态加权','教学习惯写 a=−Kx_s，本章直接把四个带符号系数乘状态加起来，用 x_s 区分状态向量和物理位置 x。'],
      ['满秩 = 独立方向有四个','能控矩阵列由 B、AB、A²B、A³B 构成；能观矩阵行由 C、CA、CA²、CA³ 构成。']
    ],
    w:[
      {title:'指针在同一角度，转速可以不同',only:'hard',ui:'ctls / plot + plot2 / stats',
        how:['两次电机从同一角度出发，命令恒为 0。蓝线初始速度可拖，金虚线用零速度对照。左图为角度，右图为速度，均使用连续状态推进。','两根指针一开始指同一处。拖蓝色那根的起始速度，看它随后还会走多少。记住只存一个角度，下一刻就会猜错。'],
        after:['用角度 θ、转速 v 两个量就能按微分方程推进。位置本身不因命令归零而回零；原来已存的速度还会让角度继续积一段。','断了推力，已经跑起来的指针还会再滑一会儿。位置和速度都记全，才能解释后来怎么变。'],
        try:[['把起步速度改成 1 rad/s 和 −1 rad/s。','两次角度起点相同，最后转移方向相反。']],why3:use[0],
        init(ui){
          const end=4;
          const s=U.controls(ui.ctls,ui.id,[{k:'v',label:'起始转速',min:-2,max:2,v:1,step:.1,fmt:v=>f(v,1,'rad/s')}],refresh);
          const out=(key,zero)=>values(end,t=>Ctl.motorHold({y:.4,v:zero?0:s.v},0,t)[key]);
          const p=track(ui.plot,()=>[tr(out('y',false)),tr(out('y',true),'gold',[4,4])],()=>end,'电机角度 / rad');
          const q=track(ui.plot2,()=>[tr(out('v',false)),tr(out('v',true),'gold',[4,4])],()=>end,'电机转速');
          function refresh(){p.redraw();q.redraw();stat(ui.stats,[['同一初始角度','0.4 rad'],['相应最终读数',f(out('y',false).at(-1)[1],3,'rad')]]);}
          refresh();
        }},
      {title:'同样先歪一点，换着办法扶',lite:{ctl:['angle'],chip:['0','2','3'],stat:['最大位移','末车速'],hide:['plot2','plot4']},
        guess:quiz('只管车身直不直，8 秒以后车会怎样？',['停回原地','车身直了，车还在往前走','车身倒下'],1,['倾角两极点配到 −8，位置没人管：8 s 约走 1.7 m，末车速约 0.21 m/s。','没人管位置，车扶直了还一直往前走，8 秒走了约 1.7 米。']),
        ui:'chips / ctls / plot + plot2 / plot3 + plot4 / stats',
        how:['保持初始倾角、位置、速度和观察时长相同。依次切换不控、纯比例、只作倾角反馈、四状态反馈。四张图读同一个模型的倾角、角速度、位置、速度；滑杆对四档统一改变初始角。',
          '起步都歪一样多。换着点三种办法，看车身直不直、车停没停。'],
        after:['初始 5°，两根 −8 的倾角控制可以站住，8 s 约走 1.69–1.70 m、末速约 0.21 m/s。四状态的最大位移约 0.068 m、最大加速度约 3.72 m/s²，最终回原位。纯比例的倾角主模态没有阻尼。','只管车身，车扶直了还在往前走。四个数都管，车才慢慢回到原地。'],
        try:[['先用只管倾角，再选四个状态。','两种都恢复直立，位置和车速明显不同。'],['选纯比例，看后几秒。','倾角仍在来回，没有自然收小。']],why3:use[1],
        init(ui){
          const end=8;let i=2,r=Ctl.balanceRun({gain:modes[2].gain,end});
          const s=U.controls(ui.ctls,ui.id,[{k:'angle',label:'共同初始倾角',min:1,max:10,v:5,step:.25,fmt:v=>f(v,1,'°')}],refresh);
          const view=[ui.plot,ui.plot2,ui.plot3,ui.plot4].map((e,j)=>track(e,()=>[tr(pointSeries(r,j))],()=>end,labels[j]));
          chips(ui.chips,modes.map(v=>v.label),j=>{i=j;refresh();},2);
          const host=document.getElementById('m3-ch20');
          host?.addEventListener('click',e=>{if(e.target.closest('[data-balance-push]'))manualPush++;});
          function refresh(){
            r=Ctl.balanceRun({gain:modes[i].gain,angle:s.angle,end});view.forEach(x=>x.redraw());
            stat(ui.stats,[['是否倒下',r.fallen==null?'观察内未倒':f(r.fallen,2,'s')],['最大位移',f(r.peakX,4,'m')],
              ['末车速',f(r.state[3],3,'m/s')],['最大加速度',f(r.peakA,2,'m/s²')]]);
          }
          refresh();
        }},
      {title:'把目标极点放进去，再试前进第一步',only:'hard',ui:'chips / ctls / plot + plot2 / plot3 / stats',
        how:['左图画由新多项式重新计算的 s 极点，右图画实际位置与目标。下图画施加的加速度，不与位置使用同一纵轴。拖主对共轭根实部，换倾角扰动或向前目标。',
          '先拖会不会收住的那一项。标出的点变了，右边的车也会换一种回去的节奏。再点向前目标，仔细看刚起步时有没有先退。'],
        after:['默认极点为 −2±j1.5、−7、−8。求得四个状态增益，再由闭环特征式核对。向前目标时初始位置误差为负，位置项先产生负加速度，使车身先向前倾。','为了向前走，车先把轮子往后挪。用这个很小的退步换来向前的倾斜。随后加速度才追上去，最后的位置才能靠近前面的线。'],
        try:[['把衰减留在 2，切到向前目标。','右图在 0.4 s 后先出现小负位移，第三图最初的加速度是负的。'],
          ['衰减拉到负值，观察极点与输出。','主对进右半平面，轨迹趋向增长。']],why3:use[1],
        init(ui){
          let i=0,k=gain,r=Ctl.balanceRun(),poles=[];const end=8;
          const s=U.controls(ui.ctls,ui.id,[{k:'g',label:'主对衰减',min:-.6,max:3.5,v:2,step:.1,fmt:v=>f(v,1)}],refresh);
          const p=plotRoots(ui.plot,()=>posz(poles),false);
          const a=track(ui.plot2,()=>{
            const x=pointSeries(r,2),j=x.findIndex(q=>q[1]===Math.min(...x.map(z=>z[1]))), mark=x[j];
            return {traces:[tr(x),tr(i?[[0,0],[.4,0],[.4,.16],[end,.16]]:[[0,0],[end,0]],'gold',[4,4])],
              marks:i&&mark?[{x:mark[0],y:mark[1],color:'red'}]:[]};
          },()=>end,'位置 / m');
          const b=track(ui.plot3,()=>[tr(r.frames.map(q=>[q.t,q.u]),'red')],()=>end,'实际加速度');
          chips(ui.chips,['5° 初倾','向前目标'],j=>{i=j;refresh();});
          function refresh(){
            k=Ctl.balanceGain(s.g);poles=Ctl.allPoles(Ctl.balancePoly(k));
            r=Ctl.balanceRun({gain:k,angle:i?0:5,target:i?.16:0,end});
            p.redraw();a.redraw();b.redraw();
            stat(ui.stats,[['倾角 · 角速度系数',f(k[0],3)+' / '+f(k[1],3)],['位置 · 车速系数',f(k[2],3)+' / '+f(k[3],3)],
              ['最小位置',f(Math.min(...r.frames.map(x=>x.s[2])),4,'m')]]);
          }
          refresh();
        }},
      {title:'三种传感器，哪些运动藏起来了',only:'hard',ui:'chips / row / plot + plot2 / stats',
        how:['用两个不同但都物理可实现的初始状态，取线性无输入模型。只量倾角时，两车只改变初始位置；只量位置时，两车仅改变初始倾角。由于车没被驱动，两个自由子系统解耦。切换同时量两项后，图画出能区分的两种读数。',
          '一辆在原点，另一辆从前面一点开始，车身歪得一样时只看角度很难区分。只量位置时，又可能完全错过哪辆车在倒。试着把两只表一起用。'],
        after:['能控秩是 4。观测秩对只量倾角、只量位置、两者都量分别为 2、2、4。单一传感器的两条重叠读数展示怎样的信息会失去。表中列出哪个自由度没有从当前输出暴露。','只挂一只表，图上的两条线会盖在一起。挂齐两只，原来藏起来的那一段就能看见。能不能修还得另外看轮子给不给得上力。'],
        try:[['切换三种测法，对照秩和曲线。','两项都量时，两种角度或位置偏移可以在相应表上区分。']],why3:use[2],
        init(ui){
          const end=.43;let j=0;
          const angle=(v)=>values(end,t=>v*Math.cosh(Math.sqrt(g/l)*t));
          const position=(v)=>values(end,()=>v);
          const a=track(ui.plot,()=>j===1?[tr(position(0)),tr(position(0),'gold',[4,4])]:
            [tr(angle(1)),tr(angle(j===0?1:2),'gold',[4,4])],()=>end,'传感器一');
          const b=track(ui.plot2,()=>j===1?[tr(angle(1)),tr(angle(2),'gold',[4,4])]:
            [tr(position(0)),tr(position(.2),'gold',[4,4])],()=>end,'另一状态投影');
          chips(ui.chips,['只量倾角','只量位置','两项都量'],i=>{j=i;refresh();});
          function refresh(){
            const r=Ctl.balanceRanks([[0],[2],[0,2]][j]);
            frameTable(ui.row,['所装传感器','能控秩','能观秩','藏起来的变化'],[[['角度','位置','角度、位置'][j],r.control,r.observe,['平移','倾斜','两类均可分辨'][j]]]);
            a.redraw();b.redraw();stat(ui.stats,[['理论所需独立方向','4'],['所选能观方向',String(r.observe)]]);
          }
          refresh();
        }},
      {title:'用两个位置量估计两种速度',adv:true,ui:'ctls / plot + plot2 / stats',
        how:['线性模型使用同一真实出力。左图比真角速度与估计，右图比真车速与估计；蓝线是真值，金虚线为估计。把观察器极点从慢拖到快，并添加同样的测量噪声。',
          '只给电脑两个位置读数，让它用模型猜变化得有多快。先让估计慢慢跟上，再让它跟得更急。把噪声调一点上去，看看急着跟的那条会不会更抖。'],
        after:['演示估计器只读 θ、x 与已知出力，初始估计置零。观测极点比控制主导极点快约 3–5 倍只是设计起点；位置噪声提高时，过快估计会传入速度。线性准确且能控能观时，状态反馈和观测器可按分离原理分别配置。','先从已知加速度推下一刻，实际读数若对不上就纠一点。纠得很急也会把小波纹当真，估出来的速度反而容易抖。'],
        try:[['让噪声为零，比较慢与快三档。','估计从错误的初值追上真值。'],['再加一点测量噪声。','更快的档位在金虚线中可能看见较大波纹。']],why3:use[3],
        init(ui){
          const end=4;let r=Ctl.balanceRun({linear:true,observer:7,end});
          const s=U.controls(ui.ctls,ui.id,[{k:'p',label:'观测极点衰减',min:2,max:22,v:7,step:.5},
            {k:'n',label:'测量噪声幅值',min:0,max:.008,v:0,step:.0005,fmt:v=>f(v,4)}],refresh);
          const xy=(j)=>[tr(pointSeries(r,j)),tr(pointSeries(r,j,true),'gold',[4,4])];
          const a=track(ui.plot,()=>xy(1),()=>end,'角速度 / (°/s)');
          const b=track(ui.plot2,()=>xy(3),()=>end,'车速 / (m/s)');
          function refresh(){
            r=Ctl.balanceRun({linear:true,observer:s.p,noise:s.n,end});
            a.redraw();b.redraw();const last=r.frames.at(-1);
            stat(ui.stats,[['角速度估计末偏差',f((last.g[1]-last.s[1])*deg,4,'°/s')],['车速估计末偏差',f(last.g[3]-last.s[3],4,'m/s')]]);
          }
          refresh();
        }},
      {title:'上限固定，看看从多大的角度还扶得住',lite:{ctl:['a'],chip:['0','2'],stat:['6 s 未倒','这次结果'],hide:['plot2']},
        guess:quiz('轮子的力有上限（选“上限 4”）。车歪到 24° 才松手，还扶得回吗？',['扶得回','扶不回，倒下','车身停在 24° 不动'],1,['上限 4 时 6 s 内能扶住的起步角约 18.1°，静止上界 atan(4/9.81) 约 22.2°，24° 超过两者。','轮子得赶到车身下面。要的力超过上限，赶不上就倒。']),
        ui:'chips / ctls / plot + plot2 / stats',
        how:['四状态增益不变。选择加速度上限 4、3、2 m/s²，拖初始倾角。左图画真实非线性倾角和停止计算时刻，右图画实际限幅后的加速度。出力始终夹在蓝线上限和下限之间。',
          '轮子能使的力有上限。把起步倾角往大里拖，看什么时候扶不住。'],
        after:['从静止出发，把倾角绝对值超过 1.4 rad（约 80.2°）记为倒下。加速度上限依次取 4、3、2 m/s² 时，6 s 内未倒的初始角边界约为 18.1°、13.8°、9.3°。这项短时测试没有要求车轮回原位。静止时抵住重力所给的上界 atan(a_max/g) 也不保证能扶正。','歪得越大，要的力越大。力越大的车，能救回的角度也越大。'],
        try:[['选上限 3，初始 13° 与 15° 各跑一次。','一个观察内能回正，一个会倒。']],why3:use[4],
        init(ui){
          let j=0,r=Ctl.balanceRun({angle:13,limit:4,end:6});const end=6;
          const s=U.controls(ui.ctls,ui.id,[{k:'a',label:'起步倾角',min:3,max:24,v:13,step:.2,fmt:v=>f(v,1,'°')}],refresh);
          const a=track(ui.plot,()=>[tr(pointSeries(r,0)),tr([[0,0],[end,0]],'mut',[4,4])],()=>end,'实际倾角 / °');
          const b=track(ui.plot2,()=>[tr(r.frames.map(p=>[p.t,p.u]),'red'),...[-caps[j],caps[j]].map(y=>tr([[0,y],[end,y]],'blue',[4,4]))],()=>end,'实际加速度');
          chips(ui.chips,['上限 4','上限 3','上限 2'],i=>{j=i;refresh();});
          function refresh(){const limit=caps[j];r=Ctl.balanceRun({angle:s.a,limit,end});a.redraw();b.redraw();
            stat(ui.stats,[['6 s 未倒的起步角边界约',f(capture[j],1,'°')],['理论上界',f(Math.atan(limit/g)*deg,1,'°')],
              ['这次结果',r.fallen==null?'观察内未倒':$t('倒下于 ')+f(r.fallen,2,'s')]]);
          }
          refresh();
        }},
      {title:'拖采样周期，再给命令加一个等待格',only:'hard',ui:'ctls / chips / plot + plot2 / stats',
        how:['左图 z 极点来自小角模型的精确采样状态转移。右图蓝线用真实 sin/cos 模型，红虚线用其线性近似，两者采用同样的初始 5°、执行时序和状态增益。晚一拍时才把前一次计算结果真正交给执行器。',
          '电脑只在整拍改一次命令。拖周期时看左边点有没有越圈，右边车身在这一段时间里有没有真倒。再加一格等待，保持别的旋钮原样。'],
        after:['线性立即更新临界约 0.1114 s，晚一拍约 0.0415 s。越界后小角模式会增长；非线性模型在某些周期会保持有限摆动，不能由线性越界直接断言有限时间一定倒。线性曲线超过约 80° 就终止。',
          '一出圈，原点附近已经收不住。蓝线有时还能在一段范围里晃，等一拍以后更容易倒。两项结果都要读。'],
        try:[['周期设为 0.05 s。','直接更新的极点仍在圆内，晚整拍超过线性上限。'],
          ['直接更新再拖至 0.12 s。','线性结果越界，用蓝线检查非线性是否在当前窗口倒下。']],why3:use[4],
        init(ui){
          let late=false,poles=[],nonlinear,linear,ok;
          const end=15;
          const s=U.controls(ui.ctls,ui.id,[{k:'T',label:'采样周期',min:.005,max:.12,v:.05,step:.0005,fmt:v=>f(v,4,'s')}],refresh);
          const p=plotRoots(ui.plot,()=>posz(poles,'red'),true);
          const a=track(ui.plot2,()=>[tr(pointSeries(nonlinear,0)),tr(pointSeries(linear,0),'red',[5,4])],()=>end,'倾角 / °',[-6,6]);
          chips(ui.chips,['本拍更新','晚一拍'],i=>{late=!!i;refresh();});
          function refresh(){
            const poly=Ctl.balanceSample(s.T,gain,late);ok=Ctl.schur(poly);poles=Ctl.allPoles(poly);
            const o={T:s.T,late,end,dt:.002};nonlinear=Ctl.balanceRun(o);linear=Ctl.balanceRun({...o,linear:true});
            p.redraw();a.redraw();
            stat(ui.stats,[['本档线性边界',f(boundaries[Number(late)],4,'s')],['根是否在圆内',ok?'是':'否'],
              ['非线性车身',nonlinear.fallen==null?'观察内未倒':$t('倒下于 ')+f(nonlinear.fallen,2,'s')]]);
          }
          refresh();
        }}
    ],
    derive:[
      ['电机两行各讲一件事','第一行是位置变化率为速度。第二行是速度变化率为 (u−v)/τ。将角度、转速排成列向量，矩阵第一行 [0,1] 只取速度；第二行 [0,−1/τ] 给阻力，输入列 [0,1/τ] 把命令接进加速度。只要记住当前两值和以后输入，就能继续求。'],
      ['平衡车四行从两组运动学起步','状态按 [θ, θ′, x, v] 排列。第一行取 θ′，第二行以 gθ/l 给重力增倾并减 a/l；第三行取 v，第四行加 a。输入矩阵列为 [0,−1/l,0,1]。没有反馈时倾角子块有 ±√(g/l)≈±6.264 rad/s；正模态在 0.16 s 内变约 2.7 倍。非线性用 sin θ 和 cos θ 替换两处线性近似。'],
      ['二阶在纸上做倾角配极点','令 a=k_θ θ+k_ω θ′。线性倾角特征分母为 s²+(k_ω/l)s+(k_θ−g)/l。目标 (s+8)²=s²+16s+64，所以 k_ω=4、k_θ=25.81。仍有两个平移方向未被管住，初始五度起步的最终速度不会自动归零。纯比例 20 使倾角特征式的 s 项为零，模态不会衰减。'],
      ['四阶把期望多项式的系数逐个对齐','写 a=Aθ+Bθ′+Cx+Dv。由 x″=a 与 lθ″=gθ−a 消去 x，归一后的闭环多项式是 s⁴+(B/l−D)s³+[(A−g)/l−C]s²+(gD/l)s+gC/l。目标 (s²+4s+6.25)(s+7)(s+8) 展得 [1,19,122.25,317.75,350]。先由常数与一次项求 C、D，再由三次和二次求 B、A；代回得到相同系数。代入数值：C=350l/g≈8.92，D=317.75l/g≈8.10，B=(19+D)l≈6.77，A=g+(122.25+C)l≈42.60。'],
      ['起步向后退是为了让车身前倾','给正向位置目标时，用 x−x_ref 参与反馈。起步在 x=0、倾角与速度都为零，位置命令为负，轮子先后退；倾角方程中 −a/l 变正，建立前倾。随后其余状态改变合成命令，轮子才能往前赶并稳定在目标附近。图上的第一段负位置标记来自真实仿真。'],
      ['为什么秩可拆成可推与可分辨','能控矩阵的四列代表同一个加速度输入经过不同次的状态联动产生的方向；列满秩就能张成四维线性状态空间。能观矩阵的行代表 y=Cx_s 及其导数在去除已知输入后能认出的各个独立组合。只量 θ 时平移两列为零；只量 x 时姿态两列为零；两者都量得到秩 4。'],
      ['观测器把预测与读数差相加','模型按已知 a 先推一步，再把 θ 与 x 的实测减估计值送入两个观测误差通道，估出 θ′ 与 v。本例每对用重复实极点 −p，初始估计置零。线性、模型准确且能控能观时，分离原理允许分别定控制与观测极点。若执行器饱和或传感器偏置，回实际模型验证。'],
      ['离散化要保留加速度在拍间的作用','对小角模型，A_d=exp(AT)，B_d 是 exp(Aξ)B 从 0 到 T 的积分。计算每拍的全状态反馈，闭环矩阵 A_d+B_dK。若晚整拍，额外保存上次实际出力，增广矩阵的上排为 [A_d,B_d]，下排为 [K,0]。一个根出单位圆，原点附近便不再线性渐近稳定。'],
      ['从理论上界回到实际可救范围','倾斜时要满足 a_max cosθ 至少抗住 g sinθ，故静止可救的必要上界为 atan(a_max/g)。从 0.25 m 车身的实际状态出发，还要给角速度和位置回程留出力；本章只检查 6 s 内是否倒下。若要判定已经恢复，还需检查倾角、角速度、位置和车速能否同时回到允许范围。'],
      ['为什么四状态反而够不到理论上界','只管倾角（系数 25.81、4）时，6 s 内扶得住的起步角在上限 4、3、2 时是 22.2°、17.0°、11.5°，与 atan(a_max/g) 一致。加上位置和车速两项后缩到 18.1°、13.8°、9.3°：它们要在有限的出力里分一份，把车往回拉，扶车身的力就少了。所以多管两个数不是免费的。'],
      ['接下来还有不同的目标与工具','LQR 用状态偏差和控制出力的二次代价挑反馈。自适应控制会随已辨认的设备变化调整参数。模型预测控制在未来窗口内带约束地优化命令。模糊控制用带程度的规则合成动作。神经网络控制用数据学习系统或控制律，还需按实际边界验证。']
    ],
    ex:{t:'手算一对倾角根，再说明轮子为什么还跑',stem:'摆长 0.25 m，令倾角闭环根都为 −8。求只管倾角的两个系数，再说明是否能让车回到原位。',
      sol:['倾角分母是 s²+(k_ω/l)s+(k_θ−g)/l；根都在 −8 给出 s²+16s+64。',
        '角速度系数 16l=4，角度系数 g+64l=25.81。',
        '两项会扶正上半部分，但没有检查 x 与 v 的偏差。实测轨迹即使姿态回到零，也可能继续平移。',
        '要回原地，可以测车身倾角和车轮位置，再用观测器估计角速度与车速，把四个状态一起用于反馈。']},
    mis:[
      ['估计器量到一个位置，就能凭空补出所有状态',['只能恢复可观方向；只装倾角传感器时看不到车相对原点的偏移。','这只表不告诉车在哪，记得再加那只。'],'hard'],
      ['控制调得够猛，歪多大都扶得回来',['执行器有界，大斜角时可用加速度甚至不能抗住重力，必须另外验证。','没有足够抓地力，再快的命令也无法把轮子送到身体下面。']],
      ['立直就等于整车稳定在目标',['只有倾角反馈的闭环还可能保有平移模式，位置和速度要一起检查。','车身已经直了，轮子可能还在跑。']]
    ],
    flow:[['挑状态','角度与速度都记下来','眼前表的数要够用'],['先配倾角再看平移','每个系数都进真实出力','扶直以后还得停回原地'],
      ['查能控和能观','列方向与从输出可区分的方向分别核对','看得出变化，轮子还得推得动'],
      ['对采样和上限制做实测','看极点、连续状态和实际命令','过圈、出限、倒下分开读']],
    refs:{cn:'状态空间、极点配置、能控性、能观性、全阶观测器。',de:'Zustandsraum、Polvorgabe、Steuerbarkeit、Beobachtbarkeit、Zustandsbeobachter。',en:'State space、pole placement、controllability、observability、state observer。',
      diff:'角度公式内用 rad，界面显示 °。车的绝对位置 x 与整组状态 x_s 分开。若教材按 a=−Kx_s 记反馈系数，本章显示的带符号行要整体取反才能照写。'},
    key:[['同角度不同速度','w0'],['四状态与极点配置','w2'],['采样或晚一拍的边界','w6']],
    sum:'当前状态和输入足以推进模型。四状态配置同时扶直并稳住位置；先验能控能观，再按采样、限幅和实际车身复核。',
    sumS:'不只看歪多少，还要看正往哪边倒、倒得多快。歪太多，力不够就扶不回来。',
    cheat:[['电机记角度与速度','平衡车还分姿态和平移'],['只扶倾角可能继续滑','真实位置速度都要画'],
      ['只量 θ 或只量 x：秩 2','一起量角度和位置：秩 4'],['晚一拍输出会改变闭环','用实际更新矩阵查单位圆']],
    quiz:[quiz('同一倾角的两辆车，一辆还在往前滑。只量倾角能看出差别吗？',['看不出平移速度','一定可以','能看出准确位置'],0,'两车姿态可以相同而平移状态不同。'),
      quiz('只管倾角的车扶直了，还要核对什么？',['位置与车速','只核对倾角的单位','只查轮子颜色'],0,'平移不是倾角反馈固定的目标。'),
      quiz('车歪得太多，轮子的力又有上限，会怎样？',['扶不回来，倒下','一定能扶回','车身自己弹回'],0,'要的力超过上限，轮子赶不到车身下面。'),
      {...quiz('已有准确的线性模型，加入晚一拍输出要做什么？',['增广一个保存旧命令的状态','直接使用原极点','把摆长减半'],0,'延迟是额外的状态。'),hard:true}]
  });
})();
