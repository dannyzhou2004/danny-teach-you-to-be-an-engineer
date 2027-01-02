(() => {
  const {quiz,lessonStep,values,line3,xyRange}=ControlLesson;
  const keys=['四种非线性','工作点与切线','回差、相平面与极限环','描述函数预测'];
  const use=[
    ['非线性输入输出','推力有上限，或者换向时有空行程时，同一输入倍率不再带来同一输出倍率。','对照输入输出图与同时刻波形，定位哪一段受约束。',['油门到底后继续用力，踏板不能再开。','先辨伺服驱动的死区、限幅和齿隙，再选补偿。']],
    ['切线近似','需要先用简单模型预测工作点附近的小变化。','量工作点的斜率，用它替代附近一小段输入输出关系。',['只轻动一次有弹性的手柄，局部手感可近似固定。','在偏置点附近的晶体管小信号放大用局部斜率。']],
    ['回差','阈值附近含噪时，单一阈值会让开关不断反复。','用上下两条不同阈值，来回摆过一段距离才切换一次。',['家用恒温器在一段温区内保留上一次的开关状态。','继电加热用回差减少机械触点动作。']],
    ['相平面','时间曲线很难同时看到位置和速度怎样互相追赶。','把同一瞬间的两项放在同一个点，沿时间顺序读箭头。',['来回推动带弹簧的摆件时，过中间最快。','定位设备的极限环可由位置与速度记录识别。']],
    ['描述函数','有持续振荡时，先估计大致频率和摆幅再做精确仿真。','用基波的复增益配合线性对象的频响，之后检查高次与轨迹。',['看加热器摆幅是否粗略落在可接受区间。','用继电试验的幅值和周期作为整定与现场复核的起点。']]
  ];
  const plant=Ctl.series(Ctl.motor(),Ctl.tf([1],[.1,1]));
  const wpi=Math.sqrt(20), prediction=4/(12*Math.PI);
  const K=16, stop=1, equivalent=12/K, inAmp=Ctl.clipAmplitude(equivalent,stop);
  const relay=Ctl.nonlinearMotor({dt:.0001}), hysteresis=Ctl.nonlinearMotor({hysteresis:.05,dt:.0001}), clipped=Ctl.nonlinearMotor({kind:'clip'});
  const inside=Ctl.nonlinearMotor({initial:.025}), outside=Ctl.nonlinearMotor({initial:.50});
  const linear=Ctl.nonlinearMotor({kind:'linear',K:4,initial:.27,end:12});
  const f=U.f;
  const tr=(points,color='blue',dash)=>({points,color,dash});
  const data=(r,axis,start=0,end=Infinity)=>r.rows.filter(q=>q.t>=start&&q.t<=end).map(q=>[q.t-start,q[axis]]);
  const stats=(el,rows)=>U.stats(el,rows.map(([l,v])=>({l,v})));
  const pick=(el,names,cb)=>U.chips(el,names.map((label,i)=>({k:String(i),label})),k=>cb(+k),'0');
  function arrowHeads(points){
    const paths=[];
    for(const i of [Math.floor(points.length*.22),Math.floor(points.length*.54),Math.floor(points.length*.82)]){
      const a=points[i-3],b=points[i];
      if(!a||!b)continue;
      const dx=b[0]-a[0],dy=(b[1]-a[1])*.4,r=Math.hypot(dx,dy);
      if(r<.005)continue;
      const l=.022,h=.011;
      paths.push(tr([[b[0]+(-l*dx+h*dy)/r,b[1]+(-l*dy-h*dx)/r/.4],b,
        [b[0]+(-l*dx-h*dy)/r,b[1]+(-l*dy+h*dx)/r/.4]],'ink'));
    }
    return paths;
  }

  M3D.story('phase-time',{
    title:'把相平面铺平，再让时间往上走',cam:{th:.41,ph:.51},
    steps:[
      lessonStep('把同一瞬间的两条读数标成一点','过中间时位置是零，速度也一定是零吗？',
        '横向是位置 θ，前后是速度 v。将线性主电机同一求解步的 θ、v 组成横向坐标。相平面保留状态关系，运动方向由采样顺序给出；两个坐标单位不同。',
        '挑一刻，看指针在哪、跑多快，把这两个数点在桌面上。一刻一点连起来，就看出往哪走。','一点同时给位置与速度。',use[3],
        {note:'位置与速度使用各自的刻度，地图角度不是物理角度。'}),
      lessonStep('让时间从桌面往上长','摆动变小以后，空间线会靠哪里？',
        '同一段线性衰减，将时间设为高度。两个主导根为欠阻尼复共轭极点，振幅逐渐衰减。蓝色轨迹向上绕时逐渐靠近基准；俯视的灰色脚印为收拢的螺旋。',
        '越晚的点抬得越高。摆动变小时，蓝线越往上越靠中间。','蓝线走了多久，看高度。',use[3],
        {g:quiz('如果最后收成中心，俯视会看到怎样的脚印？',['逐渐向内收','每圈同样大','每圈向外扩张'],0,'位置和速度都趋近于零。')}),
      lessonStep('换成继电后，线还会收拢吗','开关每次用固定力度推，会留下什么脚印？',
        '对象换成 ±1 继电控制但保留 0.1 s 测量环节。取稳态后的一截轨迹。金线随时间升高仍绕同一个范围，脚印落到一条闭合轨迹附近。这是包含传感器内部状态的系统在 θ、v 平面的投影。',
        '换成只会开和关的控制，金线一直绕着同样大的圈，停不下来。','角度、速度会周期性重复。',use[3],
        {qs:'换成只会开和关的，线还会收拢吗？',note:'三维选择晚期约三圈；完整初始过程在下方实验。'}),
      lessonStep('从两个起点试同一圈','一开始摆得小一点，最后还会这么大吗？',
        '初始位置分别为 0.025 rad 和 0.50 rad，初始速度与表状态均为零。两条真实仿真轨迹从不同起点趋近同一个周期运动。这里展示前五秒从内部向外与从外部向内的变化。',
        '轻推一下、重推一下，两条线最后走到差不多同一圈上。','起始偏差不同，晚期圈趋同。',use[4],
        {g:quiz('两条线都趋向同一条闭合路线，这支持哪种判断？',['这圈能吸引附近轨迹','任何起点都必定发散','这是静止点'],0,'不同初值在附近被拉向同一周期运动。')}),
      lessonStep('从上看时间藏到哪里','只看桌面，怎么知道朝哪边走？',
        '灰线是空间轨迹的水平投影，移动标记沿采样时序同步走过来。相平面不直接带时间刻度，要读周期应回到时间曲线取相邻同向穿越或峰距。',
        '从顶上看没了高度，跑动的点仍指出先后。想知道一圈多久，要去有时间刻度的图上量。','运动方向还在，周期要回时间图量。',use[3],
        {note:'俯视只读状态轨迹，同一个位置可能在多次经过时重复。'})
    ],
    build(W){
      const lines=[line3(W,0x68a6ff),line3(W,0xeab45f)], shadows=[line3(W,0x808d9b),line3(W,0x8795a5)];
      lines.forEach(l=>{l.line.userData.nofit=false;});
      const ref=[line3(W,0x8192a5,2),line3(W,0x8192a5,2)];
      const marks=[0x2362b0,0x8e5711].map(c=>W.add(new W.T.Mesh(new W.T.SphereGeometry(.09,14,9),W.mat(c))));
      const stages=[[[linear,0,4]],[[linear,0,5]],[[relay,46,51]],[[inside,0,5],[outside,0,5]],[[relay,46,51]]];
      const extent=[[ -2.35,2.38],[.01,2.78],[-2,2]];
      let step=0,t=0,data=[];
      const pos=(r,h)=>[4.4*r.y,.08+h,2.55*r.v];
      ref[0].draw([[-2.25,.04,0],[2.25,.04,0]]);
      ref[1].draw([[0,.04,-1.7],[0,.04,1.7]]);
      function animate(){
        const k=Math.round((t%1)*160);
        data.forEach((rows,j)=>{marks[j].position.set(...pos(rows[k],step===0||step===4?0:2.55*k/160));});
        const r=data[0][k];
        W.hud(M3D.rows([['时刻',f(r.t,2,'s')],['位置',f(r.y,3,'rad')],['速度',f(r.v,3,'rad/s')]]));
      }
      return {step(i){
        step=i;t=0;
        data=stages[i].map(([m,a,b])=>{
          const rows=m.rows;
          return values(1,u=>rows[Math.min(rows.length-1,Math.round((a+(b-a)*u)/(rows[1].t-rows[0].t)))],160).map(p=>p[1]);
        });
        lines.forEach((l,j)=>{
          const rows=data[j]||[];
          l.line.visible=!!rows.length;
          shadows[j].line.visible=i>0&&!!rows.length;marks[j].visible=!!rows.length;
          l.draw(rows.map((p,k)=>pos(p,i===0||i===4?0:2.55*k/160)));
          shadows[j].draw(rows.map(p=>pos(p,0)));
        });
        if(i===2||i===4)lines[0].line.material.color.setHex(0xeab45f);
        else lines[0].line.material.color.setHex(0x68a6ff);
        W.extent=[extent[0],i===0||i===4?[.01,.26]:extent[1],extent[2]];
        W.label('position','位置',[-2.18,.06,.10]);
        W.label('speed','速度',[.04,.06,-1.65]);
        if(i>0&&i!==4)W.label('time','时间向上',[.07,2.66,-.16]);
        if(i===3){W.label('inner','蓝 · 从内侧出发',[-1.78,1.9,-1.49]);W.label('outer','金 · 从外侧出发',[1.45,.64,1.43],'cur');}
        animate();
      },update(dt){if(dt>0){t=(t+.16*dt)%1;animate();}}};
    }
  });

  function scope(el,read,end,label,fallback=[0,0]){
    return Ctl.plot(el,()=>{
      const traces=read();
      return {xr:[0,end],yr:xyRange(traces,fallback),traces,ylabel:label};
    });
  }
  const bank=[['clip','饱和'],['dead','死区'],['play','间隙'],['relay','继电']];
  function wave(kind,a,h){
    const u=[],y=[],xy=[],T=4*Math.PI;
    let state=kind==='relay'?-1:0;
    for(let i=0;i<=480;i++){
      const t=T*i/480,x=a*Math.sin(t);
      state=Ctl.nonlinearity(kind,x,h,state);
      if(i>=240){u.push([t-2*Math.PI,x]);y.push([t-2*Math.PI,state]);xy.push([x,state]);}
    }
    return {u,y,xy};
  }

  Course.chapter({
    id:'ch14',n:14,lite:true,t:'非线性（进阶）',de:'Nichtlineare Regelung',s:'从油门踩到底，读到开关造成的持续摆动',
    h:'油门踩到底以后，推两倍还能不能照原来算',
    lede:[
      '先识别输入输出关系中哪一处失去比例。小范围可以沿切线工作；更大的往返可能由开关和设备动力共同维持周期运动。用相平面辨轨迹，再以基波近似估计振荡。',
      '油门到底，继续踮脚也不会让它再开一倍。热得太多或转向要掉头时，装置有时会碰限、有时会卡住一小段。先看实际动作，再选可以用的模型。'],
    open:{q:['加热开关只会全开和全关。温度在设定上下反复，哪些信息能说明它是不是已经进入稳定的一圈？','加热开关只会全开和全关，温度在设定值上下来回。怎么知道它已经在走固定的一圈？'],
      o:['只看当前温度','比较多个周期的峰谷、周期以及起始位置改变后的轨迹','只看开关第一次亮起'],a:1,
      ans:['有重复的峰谷和周期，还需比较相邻初始状态的演化。趋向同一条闭合轨迹支持存在吸引极限环；单个峰不能区分暂态与周期。',
        '先量一圈的最高、最低和用时，再量后面几圈。换一个起点，如果最后仍走回这条路，说明装置自己维持住了这种摆动。'],
      can:['真实设备碰到哪类非线性时会变形？','什么时候还能用工作点切线？','怎样由相图、基波和时域对照极限环？']},
    kp:keys,pre:['ch3','ch5','ch10','ch11','ch12'],story:'phase-time',
    intu:{p:[
      ['在零初值下，线性系统会把两倍输入变成两倍响应。试给上限为 1 的执行器下达 0.8 和 1.6 两个命令，实际输出分别只有 0.8 和 1。到了限幅区，按比例放大原来的响应就会算错。',
       '油门踩到底以后，再使两倍劲也不会快两倍。先看清输入和输出从哪里开始不成比例。'],
      ['切线近似只在小扰动且工作点附近斜率存在时成立。持续周期运动可用相图和时域同时核对；描述函数只保留输出的一个频率成分。',
       '小范围里曲线几乎是直的，可以当尺子用。只会开和关的，停不到正中间，只能一直来回。']],why3:[use[0][0],[use[0][1],'推力有上限，按比例算就会算错。'],[use[0][2],'看出是哪一段被卡住了。'],use[0][3]]},
    eq:[
      ['Δy≈f′(x₀)Δx','工作点为 (x₀,f(x₀))。近似关系用于偏差量，不能把绝对位置直接当零。'],
      ['N(A)=4M/(πA)','对称理想继电输出 ±M，输入正弦幅值 A；这是输出基波相量除以输入相量。'],
      ['N_sat(A)=2[arcsin r+r√(1−r²)]/π','斜率为 1，限幅 ±M，输入 A>M 且 r=M/A；A≤M 时 N=1。'],
      ['G(jω)=−1/N(A)','描述函数谐波平衡候选条件；去非线性块后剩余部分 G 包含它之外的增益和测量。']
    ],
    w:[
      {title:'同一条正弦，看哪一段被削掉',ui:'chips / ctls / plot + plot2 / stats',
        how:['左图在实际状态随时间演进时记录输入输出关系，右图用蓝色实线画输出、灰虚线画输入。拨幅度、拖阈值。间隙和有回差的继电都保留上一时刻的内部状态。','油门有个尽头。灰虚线是想要的，蓝线是实际给出的。拖幅度，看超过上限后蓝线怎样被削平。'],
        after:['饱和超过阈值后输出固定，死区内保持零。有间隙的机械传动在掉头后要走完空程才重新咬合，输入输出成有方向的回路。继电输出只有两档，回差内保留之前的那一档。','没超过上限时两条线重合；超过以后，再使劲也只有这么多。'],
        try:[['先让幅度超过阈值，再慢慢减到阈值以下。','饱和回到近似正弦，死区可能整段为零。'],
          ['间隙与继电来回切换，追踪正负两个换向点。','这两种关系的输出需要知道之前走向哪边，不能只看现在的输入。']],lite:{hide:['chips','plot'],ctl:['a'],stat:['输入峰值','最大输出绝对值']},
        guess:quiz('实际最多能给 0.6。把想要的幅度从 1.2 加到 2.4，实际输出的最大值会怎样？',['跟着翻倍','还是 0.6','掉到零'],1,'拖滑块看读数：“最大输出绝对值”一直是 0.60。'),
        why3:use[0],
        init(ui){
          let i=0, signal=wave('clip',1.6,.6);
          const s=U.controls(ui.ctls,ui.id,[{k:'a',label:'正弦幅度',min:.2,max:2.4,v:1.6,step:.05},
            {k:'h',label:'限值、空程半宽或回差半宽',min:.1,max:1.4,v:.6,step:.05}],refresh);
          const a=Ctl.plot(ui.plot,()=>({xr:[-2.6,2.6],yr:[-2.6,2.6],xlabel:'输入',ylabel:'输出',equal:true,
            traces:[tr([[-2.6,-2.6],[2.6,2.6]],'mut',[4,4]),tr(signal.xy)]}));
          const b=scope(ui.plot2,()=>[tr(signal.u,'mut',[5,4]),tr(signal.y)],2*Math.PI,'同一圈的输入和输出');
          pick(ui.chips,bank.map(x=>x[1]),j=>{i=j;refresh();});
          function refresh(){
            signal=wave(bank[i][0],s.a,s.h);
            a.redraw();b.redraw();
            stats(ui.stats,[['输入峰值',f(s.a,2)],['最大输出绝对值',f(Math.max(...signal.y.map(([,y])=>Math.abs(y))),2)],
              ['当前环节',bank[i][1]]]);
          }
          refresh();
        }},
      {title:'把尺子贴到一个工作点',only:'hard',ui:'ctls / plot / stats',
        how:['模型选平滑饱和 y=tanh x。拖工作点和小试探步长。蓝线是完整特性，金线是通过工作点的切线，两个红点标记实际试探到的位置。','小范围试一试，尺子贴住的这段曲线看起来很直。把工作点往上移，再把试探拨得更大。看红点怎样慢慢离开那条直线。'],
        after:['近零斜率接近 1，越靠饱和端斜率越小。若工作点落在硬限幅拐角，左右导数不同，跨越两侧不能用一条小信号切线描述。','尺子贴在平的地方时，小幅调输入几乎没有变化。跨过拐角时，尺子只能顾到一边。能否用小信号，要看这一趟动作实际走了多远。'],
        try:[['试探宽度先取 0.1，再向 1 拉。','越远离工作点，切线预测通常越偏。'],['工作点挪到 2 附近。','完整特性已接近顶，斜率比中心小很多。']],why3:use[1],
        init(ui){
          let rows=[],marks=[];
          const s=U.controls(ui.ctls,ui.id,[{k:'x',label:'工作点',min:-2,max:2,v:.8,step:.05},{k:'d',label:'试探半宽',min:.05,max:1.4,v:.3,step:.05}],refresh);
          const a=Ctl.plot(ui.plot,()=>({xr:[-3.6,3.6],yr:xyRange(rows,[-1,1]),xlabel:'输入',ylabel:'输出',traces:rows,marks}));
          function refresh(){
            const y=Math.tanh(s.x),m=1-y*y, u=s.x-s.d,v=s.x+s.d;
            const t=x=>y+m*(x-s.x);
            rows=[tr(values(7.2,x=>Math.tanh(x-3.6)).map(([x,y])=>[x-3.6,y])),tr([[u,t(u)],[v,t(v)]],'gold')];
            marks=[{x:s.x,y,color:'ink'},{x:u,y:Math.tanh(u),color:'red'},{x:v,y:Math.tanh(v),color:'red'}];
            a.redraw();stats(ui.stats,[['切线斜率',f(m,3)],['正端预测与实测之差',f(t(v)-Math.tanh(v),3)]]);
          }
          refresh();
        }},
      {title:'让恒温器的开关区间变宽',ui:'ctls / plot + plot2 / stats',
        how:['恒温器初始为 24°C。加热开时以 32°C 为最终平衡，关时以 18°C 为平衡，时间常数都取 20 s。左图蓝线温度，金线是开关阈值；右图是开关序列。拖回差半宽，比较完整来回的周期。','加热只会开和关，蓝线温度在两根金线间来回。拖滑块把两根线拉远（回差变宽），看一圈要多久、开关几次。'],
        after:['回差变宽时温度摆幅和每周期时间都增大。读数表给出分段指数的过阈时间以及整段采样的切换次数。对象允许冷却到下阈值、加热到上阈值才有这种周期。','两条线拉得越远，开关次数越少，温度晃得越大。只会开和关的停不下来，只能一直来回。'],
        try:[['从半宽 0.4°C 拉到 1.6°C。','幅值增加，周期变长，窗口内的开关次数减少。'],
          ['把半宽设成 1°C。升温和降温都走 2°C，哪段更长？','从 23°C 升到 25°C 约用 5.03 s，从 25°C 降回 23°C 约用 6.73 s。降温时离 18°C 的平衡值更近，降得慢。']],lite:{hide:['plot2'],stat:['模型周期','100 s 内切换次数']},
        guess:quiz('把开关的两条线拉得更远，100 秒里开关次数会怎样？',['变多','变少','不变'],1,'线拉远，走一圈更久，次数就少。比较半宽 0.4 和 1.6。'),
        why3:use[2],
        init(ui){
          const end=100;let heat=[],sw=[];
          const s=U.controls(ui.ctls,ui.id,[{k:'h',label:'回差半宽',min:.2,max:2,v:.7,step:.1,fmt:x=>f(x,1,'°C')}],refresh);
          const a=scope(ui.plot,()=>heat,end,'出水温度',[23,25]),b=scope(ui.plot2,()=>sw,end,'开关状态',[0,1]);
          function refresh(){
            const q=Ctl.thermostat(s.h,{end}), h=s.h;
            heat=[tr(q.rows.map(v=>[v.t,v.y])),...[24-h,24+h].map(v=>tr([[0,v],[end,v]],'gold',[4,4]))];
            const seq=q.rows.flatMap((v,i)=>i?[[v.t,q.rows[i-1].u],[v.t,v.u]]:[[v.t,v.u]]);
            sw=[tr(seq,'red')];a.redraw();b.redraw();
            const count=q.rows.filter((v,i)=>i&&v.u!==q.rows[i-1].u).length;
            stats(ui.stats,[['设定摆幅',f(h,1,'°C')],['模型周期',f(q.period,2,'s')],['100 s 内切换次数',String(count)]]);
          }
          refresh();
        }},
      {title:'相图上找出靠拢的一圈',only:'hard',ui:'chips / plot + plot2 / stats',
        how:['左图按时间先后描实际位置与速度，右图用同一段轨迹描实际位置对时间。蓝线从小初值出发，金线从较远初值出发。选择线性衰减、继电最初几秒或继电晚期。','左边横着看位置，竖着看速度，箭头指下一步走向。右边用老办法按时间看位置。小推和大推各看一遍，再跳到后段看是不是走进同一圈。'],
        after:['线性模式逐渐回到平衡点。继电模式从内外两侧靠近同一圈。左图只画位置和速度，少了慢表读数这个状态。要验证重复运动，还须检查慢表读数是否也重复。相图没有时间轴，周期去右图量相邻峰的间隔。','线性装置的脚印越走越紧。继电那一档的脚印最后大小差不多。要量走一圈多久，回到有时间刻度的图。'],
        try:[['先点继电初段，再点晚期。','大小起点的轨迹逐渐靠拢，晚期位置曲线可相差一个时间偏移。'],
          ['点线性，比较箭头最后去哪。','扰动后收回原位，且速度趋近零。']],why3:use[3],
        init(ui){
          const end=[6,6,6];let i=0, p=[],t=[];
          const a=Ctl.plot(ui.plot,()=>({xr:[-.57,.57],yr:[-.95,.95],xlabel:'实际位置 / rad',ylabel:'速度 / (rad/s)',traces:p}));
          const b=scope(ui.plot2,()=>t,6,'实际位置',[0,0]);
          pick(ui.chips,['线性衰减','继电 · 起步','继电 · 晚段'],j=>{i=j;refresh();});
          function refresh(){
            const start=i===2?47:0, cases=i?[inside,outside]:[linear];p=[];t=[];
            for(const [k,q] of cases.entries()){
              const rows=q.rows.filter(a=>a.t>=start&&a.t<=start+end[i]),color=k?'gold':'blue';
              const xa=rows.map(a=>[a.y,a.v]);
              p.push(tr(xa,color),...arrowHeads(xa));t.push(tr(data(q,'y',start,start+end[i]),color));
            }
            a.redraw();b.redraw();
            stats(ui.stats,[['选中段',''+start+'–'+(start+end[i])+' s'],['晚期表读数幅值',i?f(relay.peak,3,'rad'):'衰减到 0']]);
          }
          refresh();
        }},
      {title:'只留下基波，试着预报一圈',only:'hard',ui:'chips / ctls / plot + plot2 / stats',
        how:['左图蓝线为对象正频轨迹，红点在实轴上标当前试探幅值的 −1/N，金点为 ω=√20 的反向交点。可以拖输入幅度，或者跳到描述函数预测值。右图画直接仿真的慢表输出，金线给预测的正、负振幅。','左边把蓝线想成不同节奏试过的脚印。拖幅度，红点会在横线上跑。红点碰到蓝线的地方给一个预报，再去右边用实际摆动量一遍。'],
        after:['无回差继电预测 4.47 rad/s、表读数约 0.106 rad；直接仿真约 4.33 rad/s、0.111 rad。回差 0.05 让继电响应多落后，直接仿真约 3.13 rad/s、0.208 rad。限幅档 K=16 需要 N 约 0.75，非线性块入口的预测幅值约 1.58；图中表读数须再除 K。','预报和实测会差一点，因为波形里还留着较快成分。把回差加上去，摆得更大、转得更慢。限幅档的入口是表读数再放大后的量，读数时要分清。'],
        try:[['先用无回差继电跳到预计值。','红点在负实轴交点附近，右图的峰略高于金线。'],
          ['切到限幅，把试探幅度拖过限幅值。','超过限幅值后，振幅越大，有效倍率越小。']],
        why3:use[4],
        init(ui){
          let i=0,A=prediction;
          const g=[plant,Ctl.series(Ctl.gain(K),plant)], xy=g.map(q=>Ctl.logGrid(.10,70,260).map(w=>{
            const x=Ctl.evalAt(q,0,w);return [x.re,x.im];
          }));
          const choices=['无回差继电','限幅 ±1、K=16','到预测幅值'];const target=()=>i?inAmp:prediction;
          const n=()=>i?Ctl.clipFundamental(A):Ctl.relayFundamental(A);
          const s=U.controls(ui.ctls,ui.id,[{k:'a',label:'非线性入口的试探幅值',min:.035,max:2.4,v:A,log:true,fmt:x=>f(x,3)}],
            ()=>{A=s.a;refresh();});
          const a=Ctl.plot(ui.plot,()=>({...(i?{xr:[-2.1,.22],yr:[-1.54,.48]}:{xr:[-.5,.08],yr:[-.36,.12]}),xlabel:'实部',ylabel:'虚部',equal:true,traces:[tr(xy[i])],
            marks:[{x:i?-K/12:-1/12,y:0,color:'gold'},{x:-1/n(),y:0,color:'red'}]}));
          const end=6;
          const b=scope(ui.plot2,()=>{
            const pred=i?inAmp/K:prediction;
            return [tr(data(i?clipped:relay,'m',48,54)),tr([[0,pred],[end,pred]],'gold',[4,4]),tr([[0,-pred],[end,-pred]],'gold',[4,4])];
          },end,'慢表的实际振荡');
          pick(ui.chips,choices,k=>{if(k<2)i=k;A=target();s.set({a:A},true);refresh();});
          function refresh(){
            a.redraw();b.redraw();const q=i?clipped:relay,pred=i?inAmp/K:prediction;
            stats(ui.stats,[['试探增益 N',f(n(),3)],['预测角频率',f(wpi,3,'rad/s')],
              ['仿真角频率',f(q.w,3,'rad/s')],['预测 / 仿真表幅值',f(pred,3)+' / '+f(q.peak,3)],
              ['继电加 0.05 回差后',f(hysteresis.w,2,'rad/s')+' · '+f(hysteresis.peak,3,'rad')]]);
          }
          refresh();
        }}
    ],
    derive:[
      ['在全幅与换向下检查线性假设：','线性要求响应可以叠加，倍率不影响波形形状。饱和上限把输入峰削成平顶；死区在一定范围切掉输出；间隙在换向后先消除空程；继电只在几个固定值间切换。同样的瞬时输入，如果一路从上方与从下方来到某位置，间隙和有回差的开关可有不同输出。'],
      ['先清楚回差与死区的区别：','死区给一段输入范围内的确定零输出。带回差的继电在上下阈值之间保留原档，两个不同历史因而可以给出不同结果。机械间隙也有记忆：输出只有越出宽度后才随同一方向输入移动；换向后先穿过全空程再咬住。'],
      ['在哪一段还能沿切线计算：','考察工作点附近可微的静态非线性，作一阶泰勒展开，把所有变量写成偏移量。y=tanh x 在原点斜率为 1，靠近端部斜率趋小；图中的探针能够量到偏差。正好落在硬饱和转折或继电阈值处时，单一导数解释不了跨越两侧。这个想法与模电的偏置点小信号是一回事。'],
      ['恒温器的周期来自走完两段指数：','开时温度从下阈加到上阈，离 32°C 的距离按时间常数 20 s 衰减。关时从上阈冷却到下阈，离 18°C 的距离也按指数衰减。分别用两端距离的对数比求用时，再相加。变宽回差会提高振幅并减少开关动作，代价是容许温度摆动更大。'],
      ['周期怎么随回差变：直接算出来：','T=20 ln[(8+h)/(8−h)]+20 ln[(6+h)/(6−h)] 秒。h=0.7 得约 3.51+4.69=8.20 s，h=1.6 得约 19.04 s。h 很小时 ln[(a+h)/(a−h)]≈2h/a，于是 T≈40h(1/8+1/6)，周期与回差几乎成正比；h=0.7 近似得 8.17 s，只差 0.03 s。想让开关少一半，回差要大约加一倍。'],
      ['相平面和三维里的时间分开读：','实际对象的位置满足 θ̇=v。从右侧偏离中心时，若速度向负，轨迹向左走；速度为零时，位置切到极大或极小。彩线有时间方向。带慢表时系统有第三个状态，图只是 (θ,v) 的投影；两个轨迹视觉相交也不代表完整状态相同。时域峰间距可用来核对该闭合路线的频率。'],
      ['先以无回差继电估幅值：','无回差输出 ±M 的方波，基波幅度为 4M/π，与输入同相。除输入幅值 A 得 N=4M/(πA)。在本例 ω=√20 实部 G=−1/12，因此 N=12、A≈0.106 rad。独立时间仿真用真实继电和慢表，以晚段正穿越量周期并统计最大表读数，得到约 4.33 rad/s、0.111 rad。约相差 3% 和 4–5%。'],
      ['预报为什么差几个百分点：','方波里还有三次谐波，幅度是基波的 1/3。对象在 3ω≈13.4 rad/s 的倍率只有基波处的约 7.9%，所以三次分量到对象输出约剩基波的 2.6%，五次更小。这个残余改变了过零时刻和峰值，正是 4.47 对 4.33 rad/s、0.106 对 0.111 rad 这点差别的来源。对象滤波越弱，差别越大。'],
      ['有回差时还会多出相位落后：','若正弦峰值 A 超过回差半宽 h，触发滞后角为 arcsin(h/A)，继电的 N 为 (4M/πA) 乘 exp[−j arcsin(h/A)]。同一个对象要在新的频率上满足相位平衡；本章直接仿真 h=0.05 后约 3.13 rad/s、0.208 rad。若幅度不足以跨过阈值，开关不会照原来的周期切换。'],
      ['限幅器增益怎样从输入振幅读出来：','本例把 K=16 留在线性部分，把限幅 ±1 留在非线性块。线性回路反向时的幅值是 16/12，故要求 N=12/16=0.75。对削顶后的正弦在一周期乘基波，积分得到饱和描述函数。反解幅值约 1.58，除 K 得预测慢表幅值约 0.0988 rad。若输入没有越过限幅，则 N=1。'],
      ['−1/N 只提供可能的周期运动：','把不同输入幅值的 −1/N 画出来，与线性对象 G(jω) 的频率曲线相交。交点的 ω 给预测频率，产生对应 −1/N 的 A 给输入幅值。要求对象能压下三次、五次等高次谐波，基波才可能主导；继电这个例子依靠积分、电机惯性和慢表。遇到几个交点、轻阻尼高阶模态或强高次时应回时间图验证。'],
      ['怎样判断这圈扰动后能回来：','在本章单交越的继电与限幅例中，有效增益随入口幅值增加而下降。试探幅值偏小时，反向附近的回路增益大于一，扰动趋于长大；偏大时有效增益下降，振幅趋于减小。这只给局部的幅值趋势。直接用较小与较大的初值跑同一模型，两条轨迹渐近同一圈，再检查持续的相位和周期。更一般的系统可以用李雅普诺夫等工具分析。']
    ],
    ex:{t:'估计限幅回路的稳定振幅并复核',stem:'K=16 的主电机，慢表 0.1 s，执行器限幅 ±1。已知慢表模型在 √20 rad/s 的倍率为 1/12。估算入口正弦幅值，再说明怎么查极限环。',
      sol:['把限幅器留为 N，其余包括 K 合为线性频率响应。在反向点单位幅值要求 16N/12=1，所以 N=0.75。',
        '用削顶正弦的基波增益反查 A≈1.58；慢表的振幅是入口振幅除 16，约 0.099 rad。',
        '把实际限幅器代回状态方程，从小、大两组初始角度运行。比较后段周期、幅值和轨迹，同时检查不同步长下结果是否接近。']},
    mis:[
      ['间隙就是在零附近没有输出',['间隙的输出取决于前一状态和最后一次换向。死区可以只凭当前输入求值。','齿轮回头有空程：先走完空程，输出才跟着动。只看现在的输入判断不出来。']],
      ['描述函数交上了就一定有稳定的极限环',['谐波平衡要验证时域和幅值扰动后的趋势；高次成分可能明显。','预报出来的一圈要用两种起点跑一下，再量它是不是能自己回来。'],'hard'],
      ['相图里交叉就一定算错了',['带慢表或更多状态时，二维图是投影。投影重合的时刻可能具有不同内部状态。','桌面图只是影子，两条线交叉不代表两个时刻完全一样。']]
    ],
    flow:[['先识别变形','用输入输出和时间图定位','先找动作在哪一段变了'],['缩小到工作点','用切线近似并量误差','只在尺子贴住的小段用它'],
      ['画相图量一圈','比较内、外不同起点','找能不能绕回同一条路'],['基波估计及时域验证','在负倒数交点取幅值和频率','算一次，再到波形量峰和周期']],
    refs:{cn:'自动控制原理常用饱和、死区、间隙、继电特性、相平面与描述函数。',de:'Sättigung、Totzone、Spiel、Relaiskennlinie、Phasenebene、Beschreibungsfunktion。',en:'Saturation、dead zone、backlash、relay、phase plane、describing function。',
      diff:'这里的回差半宽 h 对应两个阈值间距的一半。相图用实际位置与速度，描述函数例的入口幅值用表读数或其 K 倍。'},
    link:[['游戏模电第 4 章：偏置点附近的小信号','../电子过山车/index.html#ch4']],
    key:[['四种环节喂同一条正弦','w0'],['从两边看是不是靠到同一圈','w3'],['把基波预报与仿真并排','w4']],
    sum:'先认出比例关系失效的位置，再决定用局部斜率还是周期分析。描述函数的交点给候选振幅和频率，轨迹及时间仿真验证。',
    sumS:'油门踩到底，再使劲也没用。只会开和关的，会一直来回，量那一圈的高度和用时。',
    cheat:[['死区看当前，间隙看历史','区分两种没有跟上的情况'],['相图两轴是位置与速度','箭头按时间走'],
      ['−1/N(A) 与 G(jω)','一个交点提供候选振幅和频率'],['从内外各试一次','看同一周期轨迹能不能吸引附近的运动']],
    quiz:[quiz('油门已经踩到底，再使两倍劲，车会怎样？',['快两倍','不会更快','停下来'],1,'执行器有上限，超过的命令给不出来。'),
      quiz('只会全开全关的加热器，温度会怎样？',['停在设定值不动','在设定值上下来回','一直升高'],1,'开着会冲过头，关了又掉下去，只好来回。'),
      quiz('带回差的开关在两个阈值之间怎么做？',['保持上一档','总是关','总是开'],0,'回差内的状态由先前切换决定。'),
      {...quiz('描述函数为什么需要对象能滤去较快分量？',['因为只用基波对平衡','为了让所有相位变为零','因为输入不允许是正弦'],0,'高次贡献较强会使基波近似偏离真实波形。'),hard:true},
      {...quiz('相图闭合后，若从里面和外面起步都向同一圈靠拢，说明什么？',['有吸引该附近轨迹的极限环','回路的静差一定零','瞬时速度总为零'],0,'不同初值的轨迹趋向同一周期。'),hard:true}]
  });
})();
