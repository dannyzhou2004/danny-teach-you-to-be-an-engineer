(() => {
  const {quiz,lessonStep,box,line3,values,xyRange}=ControlLesson;
  const {traces:tr,stat,chips,listing,timer}=DigitalLesson;
  const f=U.f;
  const keys=['离散化与采样周期','位置式和增量式代码','数字抗饱和和测量微分','定时中断与数值精度'];
  const use=[
    ['离散化','控制器只能在固定时刻更新，连续积累必须换成拍内可算的量。','比较前向、后向、双线性的面积近似，并量近似极点。',['按钟声记一段时间的平均速度。','把连续滤波环节换成数字滤波器后核对稳定性。']],
    ['逐行执行','只看最终波形时，往往漏掉保存旧值或写出新量的先后。','逐行查读数、误差、积分、写出与存储，并与真实曲线对齐。',['定速驾驶要记得这次动过多少油门。','用 PLC 的 PID 块监控误差、限幅和实际执行量。']],
    ['抗饱和和微分','限幅后的执行量可能离程序算出的命令很远，噪声还会进入微分。','在程序里分开命令与限幅，必要时冻结积分，从测量值的差变化计算滤波微分。',['想多拧阀门时，阀门可能已经到头。','定位驱动限制电流并防止积分在满载时积累。']],
    ['定时中断','程序执行时间一旦挤满采样间隔，就可能漏掉一次真正的输出。','用时间轴预算读数、运算、写出及空闲，记录实际采样的间隔。',['定速修正如果总在不同时刻做，手感会忽快忽慢。','变频器可以安排 0.1 ms 电流环与 1 ms 速度环，按实际最坏时延验算。']],
    ['量化','每拍的小增量可能低于数值能表示的最小步长。','比较立即舍入和保留残差，观察未消除的偏差。',['小额账目反复按整元取整会丢掉零钱。','定点积分器保留宽精度累加量，再量化送给执行器。']]
  ];
  const Dgain={kp:4,ki:2,kd:1,tf:.02};
  const fixed=(T,other={})=>Ctl.digitalMotor({T,end:12,...Dgain,...other});
  const steady=(a,target=1)=>Ctl.responseMetrics(a.points,target);
  const pts=(rows,key)=>rows.map(q=>[q.t,q[key]]);
  const line=(end,y,color='gold')=>tr([[0,y],[end,y]],color,[5,4]);
  const annotate=(el,read,end,label,bound=[0,1])=>Ctl.plot(el,()=>{
    const {signals,marks=[]}=read();
    return {xr:[0,end],yr:xyRange(signals,bound),ylabel:label,traces:signals,marks};
  });
  const held=(r,key,end)=>Ctl.staircase([...pts(r.rows,key),[end,r.rows.at(-1)[key]]]);
  const rowAt=(rows,t)=>rows.findLast(r=>r.t<=t)||rows[0];

  /* 时间轴教学会把真实的输出写入时刻放在计算之后。其余实验用瞬时更新作基线。 */
  function timedPid(T,end){
    const read=.004, calc=.012, write=.003, latency=read+calc+write;
    const rows=[];
    let state={y:0,v:0}, memory={y:0,I:0,d:0}, previous=0;
    for(let k=0;k*T<end;k++){
      const after=Ctl.motorHold(state,previous,latency);
      const next=Ctl.digitalPidStep(memory,state.y,1,T,Dgain);
      rows.push({t:k*T,at:state,after,u:next.u,previous});
      state=Ctl.motorHold(after,next.u,T-latency);
      memory=next;previous=next.u;
    }
    return {read,calc,write,latency,rows,position(t){
      const q=rows[Math.min(rows.length-1,Math.floor(t/T))], h=t-q.t;
      return h<latency?Ctl.motorHold(q.at,q.previous,h).y:Ctl.motorHold(q.after,q.u,h-latency).y;
    }};
  }

  M3D.story('cpu-motor-ticks',{
    title:'一台单片机的一拍，电机的连续一段',cam:{th:.36,ph:.43},
    steps:[
      lessonStep('先让时钟标出一拍的两端','到了新节拍，谁开始工作？',
        '长轨道上的白竖条是时钟中断刻度。面板三块分别表示读取传感器、算控制、写执行器。每个周期依次读、算、写，然后空闲。读数间隔由时钟决定。',
        '钟一响，电脑开工：先量位置，再算要推多少，最后送出去。白条是钟响的地方。','时钟决定什么时候读取。',use[3],
        {note:'前面那条是时间轨道，白条是时钟响，黄块是读、算、写占掉的时间。灯亮的一小段放慢了播放，红块指现在。'}),
      lessonStep('点亮黄色的计算灯','计算还没结束，命令已经变了吗？',
        '蓝灯读当前角度，金灯以本拍误差、上拍测量和已存积分计算命令。绿灯亮表示写出阶段。三段耗时分别为 4、12、3 ms，灯后命令才在 19 ms 时生效。',
        '黄灯亮时电脑还在算，电机用的还是上一拍的推力。绿灯亮过，新推力才送到。','读、算、写各占一段时间。',use[1],
        {ks:'读、算、写都要花时间。',g:quiz('金灯正在计算时，电机还在用哪一份命令？',['上一拍的','即将写出的','一定是零'],0,'新命令要等写出后才生效。')}),
      lessonStep('绿灯写完，电机还会继续转','两条白线之间，电机是暂停等电脑吗？',
        '电机盘红针按保持命令下的连续方程推进。旧命令保持到写出结束，更新后以相同的解析动力学继续运动。角度轨迹画成连续线，时钟刻度只是新拍的分界。',
        '电脑两次看之间，电机照样在转。灯全灭了，红针还在走。','读数离散，电机运动连续。',use[2],
        {ks:'电脑一眼一眼看，电机一直在转。',note:'红针用连续角度，图约定金目标线为 1 rad。'}),
      lessonStep('把周期拖短，看看格子怎么变','格子缩小时，读、算、写的用时也会自动变短吗？',
        '拖控制周期 T。每格按同一个物理时间比例表示，因此周期缩短时刻度靠拢，读算写三段仍固定为 19 ms。本演示选择 T≥50 ms，都能留出空闲，下方调度实验可以把计算拉到超时。',
        '拖周期，让白条靠近。读、算、写还要那么久，先被挤掉的是空闲。','固定执行时间会占掉更大比例的短拍。',use[3],
        {ks:'拍子越短，空闲越少。',ctl:[{k:'T',label:'周期',min:.05,max:.30,step:.01,v:.10,fmt:v=>f(v,2,'s')}],
          g:quiz('缩短周期而读算写时间不变，先缩短哪段？',['空闲','算术自动变快','电机时间常数'],0,'调度的可用间隔缩小。')}),
      lessonStep('记下最后一次实际写出的数','再快一点就是更好，还是还要看算不算得完？',
        '继续盯住绿灯后保持的控制量。稳定性与响应由采样周期、状态更新、实际延迟共同决定。展示末尾停 1 s，再从零初值重放，比较重复运行的结果。',
        '节拍选多快，既要看电脑来不来得及，也要看指针冲不冲过头。','时序预算与实际波形要一起验。',use[3],
        {ks:'来得及，也要停得稳。',ctl:[{k:'T',label:'周期',min:.05,max:.30,step:.01,v:.20,fmt:v=>f(v,2,'s')}],
          note:'这张 3D 含 19 ms 输出耗时，下方基本超调实验使用瞬时更新，分别说明模型条件。'})
    ],
    build(W,P){
      box(W,[2.52,.16,.80],0x52667b,[-.93,.36,.25]);
      box(W,[4.27,.11,.26],0x596f86,[.0,.10,1.0]);
      const disk=W.add(new W.T.Mesh(new W.T.CylinderGeometry(.63,.63,.17,36),W.mat(0x5b7793)));
      disk.rotation.x=Math.PI/2;disk.position.set(1.59,1.02,.08);
      const yaxis=1.02, center=1.59, pointer=line3(W,0xf57b68,2), goal=line3(W,0xffcb65,2);
      const colors=[0x4ea2ff,0xf6be5c,0x52cf9a];
      const lamps=colors.map((c,i)=>box(W,[.38,.25,.36],c,[-1.85+i*.91,.57,.25]));
      const wires=line3(W,0x62cb9e,4);
      wires.line.userData.nofit=false;
      wires.draw([[0,.55,.3],[.49,.55,.3],[.49,.85,.3],[1.0,.85,.3]]);
      const marks=Array.from({length:26},()=>box(W,[.022,.20,.30],0xc0c7ca,[0,.17,1.0]));
      const busy=marks.map(()=>box(W,[.07,.03,.24],0xf6be5c,[0,.17,1.0]));
      const passed=box(W,[.05,.16,.12],0xf57b68,[-2,.30,1.0]);
      const display=1.13, limit=1.14, scale=3.68;
      const phaseColors=colors.map(c=>new W.T.Color(c)), off=new W.T.Color(0x596879);
      let i=0,t=0,last=0,sim=null;
      /* 灯亮的 19 ms 放慢到 1 s 播放，空闲段按 1/8 速度播放；算出来的仍是真实时刻。 */
      const spread=[[.004,.28],[.012,.44],[.003,.28]];
      const idle=T=>Math.max(0,T-.019)*8, whole=T=>(display/T)*(1+idle(T));
      function clock(t,T){
        const beat=1+idle(T), k=Math.min(Math.floor(t/beat),Math.floor(display/T-1e-9));
        let rest=Math.min(t-k*beat,beat*.9999), phase=0;
        for(const [real,shown] of spread){const part=Math.min(rest,shown);phase+=real*part/shown;rest-=part;}
        phase+=rest/8;
        const now=Math.min(display,k*T+phase);
        return {now,k,phase:now-k*T};
      }
      const tip=(y,r)=>[center+r*Math.cos(2.44-2.00*y),yaxis+r*Math.sin(2.44-2.00*y),.19];
      goal.draw([tip(1,.51),tip(1,.69)]);
      function paint(){
        const T=i<3?.10:(P.T??(i===3?.10:.20));
        if(T!==last){last=T;sim=timedPid(T,limit);}
        const {now,k,phase}=clock(t,T);
        const row=sim.rows[Math.min(sim.rows.length-1,k)], y=sim.position(now);
        const part=phase<sim.read?0:phase<sim.read+sim.calc?1:phase<sim.latency?2:-1;
        lamps.forEach((lamp,j)=>lamp.material.color.copy(j===part?phaseColors[j]:off));
        marks.forEach((m,j)=>{m.visible=j*T<=limit;m.position.x=-2.09+j*T*scale;
          busy[j].visible=m.visible;busy[j].position.x=m.position.x+.045;});
        passed.position.x=-2.09+now*scale;
        pointer.draw([[center,yaxis,.19],tip(y,.53)]);
        W.hud(M3D.rows([['时钟周期',f(T,2,'s')],['第几拍',String(k)],['指针角度',f(y,3,'rad')],
          ['真实保持命令',f(phase<sim.latency?row.previous:row.u,3)],['这一刻',part<0?'空闲并保持':['读取','计算','输出'][part]]]));
      }
      return {step(s){
        i=s;t=0;W.extent=[[-2.25,2.25],[.0,1.90],[-.35,1.2]];
        W.label('meter','电机位置',[1.58,1.73,.18]);
        W.label('goal','给定',[2.17,1.48,.2],'cur');
        W.label('clock','时钟刻度',[-1.75,.0,1.3]);
        ['蓝 · 读数','金 · 计算','绿 · 输出'].forEach((a,j)=>W.label('lamp'+j,a,[-1.85+j*.91,.78,.26]));
        paint();
      },update(dt){if(dt>0)t=(t+dt)%(whole(last)+1);paint();}};
    }
  });

  const codePos=['y = read_angle();','e = r - y;','I_next = I + Ki*T*e;','u = Kp*e + I_next;','write_hold(u);','I = I_next;'];
  const codeInc=['y = read_angle();','e = r - y;','dP = Kp*(e - e_old);','dI = Ki*T*e;','u = u_old + dP + dI;','write_hold(u);','e_old = e;','u_old = u;'];
  const guards=['y = read_angle();  e = r - y;','D = (Tf*D - Kd*(y - y_old))/(Tf+T);','trial = I + Ki*T*e;','raw = Kp*e + trial + D;','clipped = clamp(raw, -limit, limit);',
    'if ((raw-clipped)*e > 0) trial = I;','u = clamp(Kp*e + trial + D, -limit, limit);','write_hold(u);  I = trial;  y_old = y;'];
  function piTrace(incremental){
    const T=.2,end=4,kp=2,ki=1,rows=[];
    let I=0,oldE=0,oldU=0;
    const sim=Ctl.hybrid({T,end,dt:.012,control({y,t}){
      const e=1-y,incP=kp*(e-oldE),di=ki*T*e,plus=I+di,u=incremental?oldU+incP+di:kp*e+plus;
      rows.push({t,y,e,incP,di,oldE,oldU,I,plus,u});
      I=plus;oldU=u;oldE=e;
      return u;
    }});
    return {...sim,rows,end,T};
  }
  const pos=piTrace(false),inc=piTrace(true);

  function scheduling(period,calc,limit){
    const read=.006, out=.008, traces=[],miss=[];
    let available=0;
    const put=(a,b,h,color)=>{if(b>a)traces.push(tr([[a,h],[b,h]],color));};
    for(let j=0;j*period<limit-.00001;j++){
      const t=j*period;
      if(t<available-1e-10){miss.push({x:t,y:3.55,color:'red'});continue;}
      put(available,t,.56,'mut');
      put(t,Math.min(limit,t+read),3,'blue');
      put(t+read,Math.min(limit,t+read+calc),2,'gold');
      put(t+read+calc,Math.min(limit,t+read+calc+out),1,'blue');
      available=t+read+calc+out;
    }
    put(available,limit,.56,'mut');
    return {traces,miss,read,out};
  }

  Course.chapter({
    id:'ch18',n:18,lite:true,t:'数字 PID',de:'Digitaler PID-Regler',
    s:'把控制律变成每拍按时运行的代码',h:'PID 写成十几行后，时间和旧值还对吗',
    lede:[
      '先将同一个一阶环节用三种面积近似改写，再让位置式、增量式各走一遍代码。把抗饱和与测量微分放进可检查的几行，最后把定时、抖动、定点量化加入验证。',
      '单片机每次醒来，读指针，算推力，送出去，再记下下次要用的数。'],
    open:{q:['算到一半，下一次时钟中断就到了。电机已经拿到新命令了吗？','电脑还没算完，下一声钟就响了。电机拿到新命令了吗？'],
      o:['已经拿到，因为时钟到了','还得看写出是否结束，期间可能保持旧命令','一定用新旧命令平均'],a:1,
      ans:['采样时刻、计算完成时刻和命令写出时刻各自不同。实际调度必须保证写出在本拍截止之前完成，或把延迟与漏更计入模型。','还没有。命令没写出去之前，电机一直用旧的那一份。'],
      can:['怎样把连续公式换成一拍的更新？','PI 代码的当前量和保存量分别是什么？','什么时候限幅、抖动与舍入会改变结果？']},
    kp:keys,pre:['ch6','ch12','ch15','ch16','ch17'],story:'cpu-motor-ticks',
    intu:{p:[
      ['要估算过去一拍的积分，先问用哪一次读数。用起点的高度乘宽度 T，得到前向矩形。用终点的高度，得到后向矩形。用两端的平均高度，得到梯形。用同一个 T 对照精确解，才能看出近似带来多大偏差。',
       '电脑只在钟响时看一眼，只好用一个小长方形估这一拍积了多少。一格格加起来，就是积分。'],
      ['位置式每次重算绝对命令，增量式先算相对于已执行命令的变化。两者需要一致的初始状态、限幅与参数，实际运行还须按时更新测量。',null],
      [null,'读、算、写都要花时间。得赶在下一声钟之前送出去，不然电机还在用旧命令。']],
      why3:[use[1][0],[use[1][1],'光看曲线，看不出程序哪一步出了错。'],[use[1][2],'一行行看：读了什么，算了什么，存了什么。'],use[1][3]]},
    eq:[
      ['前向 p=1−T/τ，后向 p=1/(1+T/τ)','双线性 p=(1−T/(2τ))/(1+T/(2τ))。同一单位增益一阶环节、恒定输入和步长，精确保持极点为 exp(−T/τ)。'],
      ['位置 PI：I_k=I_{k−1}+K_i T e_k，u_k=K_p e_k+I_k','电机例 e 用 rad，u 与 I 为执行量，T 为 s。'],
      ['增量 PI：Δu_k=K_p(e_k−e_{k−1})+K_i T e_k','将本拍和上拍位置式相减；保存实际送出的命令和上一拍误差。'],
      ['D_k=(T_f D_{k−1}−K_d (y_k−y_{k−1}))/(T_f+T)','后向差分测量微分；给定跳变不直接登上这一行。']
    ],
    w:[
      {title:'一拍里积了多少：三种方块',lite:{stat:['这一拍估出的增量','准确的增量'],hide:['plot']},
        guess:quiz('取开头的高度画长方形（前向），和蓝线下面的面积比一比，会怎样？',['估多了','估少了','正好一样'],0,['蓝线下降，左端最高。T=0.2 s 时估得 0.4000，准确值 0.3297。','开头是这一拍里最高的地方，整块都按它算，所以估多了。']),
        ui:'ctls / chips / plot + plot2 / stats',
        how:['τ=0.5 s、单位输入、初始为零。左图蓝线始终为真实连续响应，金色样本表示所选数值递推。右图以第一拍为例画速度变化率：前向用左端长方形，后向用右端，双线性用两个端点连成的梯形。',
          '用一个方块估这一拍积了多少。取开头的高度、结尾的高度，或两头取平均。'],
        after:['T=0.2 s 时，三种近似极点依次为 0.600、0.714、0.667，精确值 0.670。把 T 拖过 1 s，前向差分的极点模超过一，算出来自己发散。这里变坏的是近似递推，蓝色实物仍稳定。',
          '方块和蓝线下面的面积越贴近，算得越准。步长拖得越长，差得越多。'],
        try:[['T=0.2 s 逐档比较。','双线性在这组数里最靠近精确极点。'],
          ['前向档拖过 1 s，再换后向。','前向自身发散，后向样本仍收拢。']],why3:use[0],
        init(ui){
          const n=8, tau=.5, fields=['forward','backward','bilinear'];let k=0;
          const s=U.controls(ui.ctls,ui.id,[{k:'T',label:'一拍多长',min:.05,max:1.22,v:.2,step:.01,fmt:v=>f(v,2,'s')}],redraw);
          const pole=()=>Ctl.firstOrderDiscrete(s.T,tau)[fields[k]];
          const a=Ctl.plot(ui.plot,()=>{
            const T=s.T,end=n*T,p=pole(), marks=Array.from({length:n+1},(_,j)=>({x:j*T,y:1-p**j}));
            const actual=values(end,t=>1-Math.exp(-t/tau));
            return {xr:[0,end+.042],yr:xyRange([tr(actual),tr(marks.map(z=>[z.x,z.y]))],[0,1]),
              ylabel:'连续对象与数值样本',traces:[tr(actual)],marks};
          });
          const b=Ctl.plot(ui.plot2,()=>{
            const T=s.T, old=1/tau, next=pole()/tau, left=k===1?next:old, right=k===0?old:next;
            const sample=tr([[0,0],[0,left],[T,right],[T,0]],'gold');
            return {xr:[-T*.07,T*1.12],yr:xyRange([sample],[0,2]),ylabel:'第一拍变化率与面积',
              traces:[tr(values(T,t=>Math.exp(-t/tau)/tau)),sample],marks:[{x:0,y:left},{x:T,y:right}]};
          });
          chips(ui.chips,['前向 · 左端','后向 · 右端','双线性 · 梯形'],i=>{k=i;redraw();});
          function redraw(){
            a.redraw();b.redraw();
            const p=Ctl.firstOrderDiscrete(s.T,tau);
            stat(ui.stats,[['所选极点',f(pole(),4)],['精确极点',f(p.exact,4)],['前向差分是否收敛',Math.abs(p.forward)<1?'是':'否'],
              ['这一拍估出的增量',f(1-pole(),4)],['准确的增量',f(1-p.exact,4)]]);
          }
          redraw();
        }},
      {title:'位置式与增量式，一行行走过同一拍',only:'hard',ui:'chips / chips2 / row / plot + plot2 / stats',
        how:['两份程序都用零初值、T=0.2 s、K_p=2、K_i=1、单位给定，积分采用后向写法。左图蓝线为实际连续角度，金点为已读取的位置；右图画已经写出的阶梯命令。先算、再写出、最后更新旧值。','先选直接算这次油门，或者在上一次出力上添减。点下一行，等到写出那行才看见右图多一档。两种算完以后看它们是不是送出了同样的力。'],
        after:['在无限幅、同初值下，两条代码是同一个 PI；它们的输出每拍重合。增量式的旧命令要与执行器的实际位置一致，不能假设程序上次算出多少就一定执行了多少。',
          '两种写法可以在这一拍给出同样的推力。若手动改过执行器，下次要用真实档位接着算。否则程序还会从没实际用过的旧数开始。'],
        try:[['先逐行走完零拍，再切另一种代码。','两种写出的初始命令都是 2.2。'],
          ['点“走完一拍”，核对两个图所处的时间。','命令从写出后保持，直到下一次真正写出。']],why3:use[1],
        init(ui){
          let mode=0,k=0,lineNo=-1,sent=-1;
          const end=3.2;
          const source=()=>mode?inc:pos, code=()=>mode?codeInc:codePos, count=()=>code().length;
          const write=()=>mode?5:4;
          const a=annotate(ui.plot,()=>{
            const p=source(), t=(sent+1)*p.T;
            return {signals:[tr(p.points.filter(([x])=>x<=t+1e-8)),line(end,1)],marks:p.rows.slice(0,k+1).map(r=>({x:r.t,y:r.y}))};
          },end,'真实角度 / rad');
          const b=annotate(ui.plot2,()=>{
            const p=source(), cut=p.holds.slice(0,sent+1);
            return {signals:[tr(Ctl.staircase(cut.length?[...cut,[(sent+1)*p.T,cut.at(-1)[1]]]:[]))]};
          },end,'实际命令',[0,2.2]);
          const rewind=()=>{k=0;lineNo=-1;sent=-1;};
          function one(){
            if(k===14&&lineNo===count()-1)return;
            if(lineNo===count()-1){k++;lineNo=0;}else lineNo++;
            if(lineNo===write())sent=k;
          }
          chips(ui.chips,['位置式','增量式'],j=>{mode=j;rewind();refresh();});
          chips(ui.chips2,['从头','下一行','走完一拍'],i=>{
            if(i===0)rewind();
            if(i===1)one();
            if(i===2){one();while(lineNo>=0&&lineNo<count()-1)one();}
            refresh();
          });
          function refresh(){
            const r=source().rows[k], see=(value,j)=>lineNo>=j?f(value,4):'—';
            const common=[['拍 k',String(k)],['测量 y · rad',see(r.y,0)],['当前误差 · rad',see(r.e,1)]];
            const terms=mode?[['旧误差 · rad',f(r.oldE,4)],['旧命令',f(r.oldU,4)],['比例变化',see(r.incP,2)],['积分变化',see(r.di,3)]]:
              [['旧积分项',f(r.I,4)],['新积分项',see(r.plus,2)]];
            listing(ui.row,code(),lineNo,[...common,...terms,['待写出命令',see(r.u,write()-1)],['本拍已写出',lineNo>=write()?'✓':'—']]);
            a.redraw();b.redraw();
            const err=Math.max(...pos.rows.map((item,j)=>Math.abs(item.u-inc.rows[j].u)));
            stat(ui.stats,[['两种写法最大差',f(err,13)],['保持到哪一刻',f((sent+1)*source().T,2,'s')]]);
          }
          refresh();
        }},
      {title:'在代码里找到微分滤波与条件积分',only:'hard',ui:'chips / chips2 / plot + plot2 / row / stats',
        how:['固定数字 PID (4,2,1)、T=0.01 s、滤波 0.02 s，给定 5 rad、执行器 ±1。左图是位置，右图为蓝色实际输出、红虚线限幅前候选、金线积累。逐行按钮突出读取、滤波、试积分、判断、写出位置。',
          '先看右边能用的力只有多大，红虚线却会跑到哪里。逐行点到检查上限，找出什么时候应该暂停继续积。再和左图的冲高比较。'],
        after:['目标跳变只使误差突然变化，第二行差分的是 y 本身，初始测量平稳时 D=0。第 6 行在误差会使超限更严重时丢弃试积累，第 7 行用最终积分重算并限幅。不开时本例超调约 77.8%、调节约 19 s；开启约 1.8%、约 5.5 s。',
          '刚下新目标时，测量针没跳，收手那项也不用猛踢。继续攒的那份力会把指针推过头。限制住以后，两条曲线在什么时候开始收手差得很明显。'],
        try:[['先看第 6、7 行，再切开抗饱和。','红虚线仍可能超限，蓝线从来不超过 ±1，金线较早停止同向增长。']],why3:use[2],
        init(ui){
          let mode=0,j=0;
          const end=25,banks=[false,true].map(anti=>fixed(.01,{end,limit:1,target:5,anti}));
          const current=()=>banks[mode];
          const a=annotate(ui.plot,()=>({signals:[tr(current().points),line(end,5)]}),end,'真实位置',[0,5]);
          const b=annotate(ui.plot2,()=>({signals:[tr(held(current(),'u',end)),tr(held(current(),'raw',end),'red',[5,4]),tr(held(current(),'I',end),'gold')]}),end,'执行量、原命令和积分',[-1,1]);
          chips(ui.chips,['继续积分','条件积分'],i=>{mode=i;redraw();});
          chips(ui.chips2,['回到读数','下一行','去抗饱和行'],i=>{j=i===0?0:i===2?5:(j+1)%guards.length;redraw();});
          function redraw(){
            a.redraw();b.redraw();
            const m=steady(current(),5), r=current().rows[0];
            const shown=mode?guards:guards.map((s,k)=>k===5?'// 条件积分关闭，使用 trial':s);
            listing(ui.row,shown,j,[['第 0 拍测量微分',f(r.d,3)],['试积分',f(r.trial,3)],['保存的积分',f(r.I,3)],['执行器写出',f(r.u,3)]]);
            stat(ui.stats,[['超调',f(m.overshoot,1,'%')],['2% 调节',f(m.settled,2,'s')]]);
          }
          redraw();
        }},
      {title:'只改采样周期，看峰值藏在哪两拍之间',only:'hard',ui:'ctls / chips / plot + plot2 / stats',
        how:['同一 PID、单位给定、执行器不限幅，后向差分并对测量微分。左图蓝线是所选数字 PID，灰虚线为 0.01 s 比较档。金点标出部分采样时刻，周期很短时会隔几拍标一个。右图是相应的保持命令。拖周期从 0.01 到 0.30 s。',
          '控制规则没有改，只有电脑抬头的间隔变了。左边看哪条线冲过目标更远，右边看同一份命令要维持多久。慢一点不保证更柔和。'],
        after:['0.01、0.05、0.1、0.2、0.3 s 的真实拍内峰超调约为 25.9%、26.0%、26.4%、31.7%、48.0%。峰值可能出现在采样点之间，要按连续运动的极值或足够密的实测读取。',
          '最慢一档差不多往上多冲了半个目标。若只查看金点，峰顶可能刚好在两次读数中间。请比较真正的蓝线高度。'],
        try:[['切换短周期与 0.30 s。','图中蓝线在慢档冲得更高。'],['把周期放到 0.20 s，峰值位置与超调百分比分别是多少？','目标为 1 rad，峰值约 1.317 rad。超出的 0.317 rad 除以这次目标变化量，得到约 31.7%。']],why3:use[0],
        init(ui){
          const end=8, fine=fixed(.01,{end});let r=fine;
          const s=U.controls(ui.ctls,ui.id,[{k:'T',label:'采样周期',min:.01,max:.30,step:.01,v:.01,fmt:v=>f(v,2,'s')}],refresh);
          const a=annotate(ui.plot,()=>({signals:[tr(fine.points,'mut',[4,4]),tr(r.points),line(end,1)],
            marks:r.rows.filter((_,k)=>k%Math.max(1,Math.ceil(.25/s.T-1e-9))===0).map(q=>({x:q.t,y:q.y}))}),end,'位置 / rad');
          const b=annotate(ui.plot2,()=>({signals:[tr(Ctl.staircase(r.holds))]}),end,'保持命令',[0,1]);
          chips(ui.chips,['0.01 s','0.10 s','0.20 s','0.30 s'],i=>s.set({T:[.01,.10,.20,.30][i]}));
          function refresh(){r=fixed(s.T,{end});a.redraw();b.redraw();stat(ui.stats,[['实际峰值超调',f(steady(r).overshoot,1,'%')],['周期',f(s.T,2,'s')]]);}
          refresh();
        }},
      {title:'一拍里的时间够不够用',lite:{ctl:['calc'],stat:['丢拍数','读算写总计'],hide:['plot2']},
        guess:quiz('读和写一共 14 ms，一拍 100 ms。把计算用时拖到 90 ms，会怎样？',['照常按时写出','下一声钟响时还没做完，这一声漏掉了','电机会停下来'],1,['6+90+8=104 ms，超过 100 ms，下一次中断来时还没写出，被跳过。','合计 104，超过 100。下一声钟响时电脑还在忙。']),
        ui:'ctls / plot + plot2 / stats',
        how:['左图从上到下四行是读数、计算、输出、空闲。红点表示时钟来了但上次仍在忙，按本例的丢拍策略继续用旧命令。右图另做时钟抖动实验，忽略运算耗时，只将实际间隔交替加长和缩短，步长系数仍固定用 0.1 s。',
          '把“计算用时”往右拖，看哪一声钟响时电脑还在忙。'],
        after:['中断截止预算按最坏一次的时间，平均速度不能保证不漏拍。右图灰虚线时钟均匀，蓝线有抖动且平均周期相同；真实采样间隔变化时，积分、滤波和相位都会偏离按固定间隔设计的条件。',
          '算不完的那一拍就漏掉了，电机继续用旧命令。红点就是漏掉的钟声。'],
        try:[['把计算用时从 84 ms 调到 90 ms，左图有什么变化？','读写共用 14 ms，前后总计为 98 ms 和 104 ms。后一档超过 100 ms 的周期，出现红点。'],
          ['抖动从零拖到一半。','两条右图曲线与更新时间会拉开，平均周期仍为 0.1 s。']],why3:use[3],
        init(ui){
          const end=.6,P=.1,base=fixed(P,{end:6});let r=base;
          const s=U.controls(ui.ctls,ui.id,[{k:'calc',label:'计算用时',min:.01,max:.13,v:.052,step:.002,fmt:x=>f(x*1000,0,'ms')},
            {k:'j',label:'间隔交替偏差',min:0,max:.5,v:0,step:.05,fmt:x=>f(x*100,0,'%')}],refresh);
          const a=Ctl.plot(ui.plot,()=>{
            const q=scheduling(P,s.calc,end);
            return {xr:[0,end+.015],yr:[.12,3.8],ylabel:'读数 / 计算 / 输出 / 空闲（上到下）',traces:q.traces,marks:q.miss};
          });
          const b=annotate(ui.plot2,()=>({signals:[tr(base.points,'mut',[4,4]),tr(r.points)],marks:r.rows.map(q=>({x:q.t,y:q.y}))}),6,'抖动时的位置');
          function refresh(){
            r=fixed(P,{jitter:s.j,end:6});a.redraw();b.redraw();
            const q=scheduling(P,s.calc,end);
            stat(ui.stats,[['丢拍数',String(q.miss.length)],['读算写总计',f((q.read+s.calc+q.out)*1000,0,'ms')],
              ['右图实际采样间隔',f((1-s.j)*100,0)+' / '+f((1+s.j)*100,0)+' ms']]);
          }
          refresh();
        }},
      {title:'小的积分增量被一拍拍舍掉',adv:true,ui:'ctls / plot + plot2 / stats',
        how:['使用带符号 16 位 Q8.8 例子，最小档 1/256。把输出当作归一化的慢调量，每拍按当前偏差加 0.1e。对比积分内部每拍取整与保留高精度余数但只量化写出，横坐标为拍号。',
          '想存下一点点新积累，存数格却只按整档记。每次的小变化如果都被舍掉，记忆可能永远不动。另一种办法把小零钱留到够一档再送出。'],
        after:['默认目标 0.012，小于一半量化步长的是第一次积分增量 0.0012。逐拍舍入会一直停在零；保留残差可让可见命令逐档接近。最后精度仍受输出档距限制。',
          '第一条线重复算很多次还是原来的数。保留零头那条慢一点，但会积到跨过一档。到附近仍剩最后半个档的小差。'],
        try:[['默认目标下比较两条积分输出。','逐拍舍入一直为零，保留残差的蓝线会跨出几档。']],why3:use[4],
        init(ui){
          const n=60,round=x=>Math.round(x*256)/256;
          const s=U.controls(ui.ctls,ui.id,[{k:'r',label:'微小补偿目标',min:.006,max:.034,v:.012,step:.001,fmt:v=>f(v,3)}],refresh);
          let a=[],b=[];
          const plots=[ui.plot,ui.plot2].map((el,i)=>Ctl.plot(el,()=>{
            const map=p=>i?p.map(([k,y])=>[k,s.r-y]):p,z=[tr(Ctl.staircase(map(b))),tr(Ctl.staircase(map(a)),'red',[4,4])];
            return {xr:[0,n],yr:xyRange(z,[0,s.r]),xlabel:'拍号',ylabel:i?'未消偏差':'量化写出的命令',traces:z};
          }));
          function refresh(){
            let small=0, precise=0;a=[[0,0]];b=[[0,0]];
            for(let k=1;k<=n;k++){small=round(small+.1*(s.r-small));precise+=.1*(s.r-round(precise));a.push([k,small]);b.push([k,round(precise)]);}
            plots.forEach(p=>p.redraw());
            stat(ui.stats,[['逐拍舍入末偏差',f(s.r-a.at(-1)[1],5)],['保留余数末偏差',f(s.r-b.at(-1)[1],5)],['档距',f(1/256,6)]]);
          }
          refresh();
        }},
      {title:'先手算一拍，分清输出和要保存的数',only:'hard',ui:'row / plot',
        how:'给定 1 rad，当前读数 0.25 rad，这次 T=0.1 s。K_p=4、K_i=2，上一拍保存的积分项为 0.3。把本拍各个变量写进下面的代码练习。',
        after:'代码一拍一拍运行时，测量与旧积分进入这一步，写出到保持器的输出要在下一次才被新的命令替换。',
        try:[['填完误差、积分、出力，再说明要保存的量。','保存 I_next 供下一拍使用，命令单独送给保持器。']],why3:use[1],
        init(ui){
          let k=0;
          const c=(s,v,h)=>[s,v,.0009,h];
          const ready=Ctl.plot(ui.plot,()=>({xr:[0,.13],yr:[0,4],ylabel:'该拍保持的命令',traces:k>=3?[tr([[0,3.45],[.1,3.45]])]:[]}));
          timer(ui.row,[
            ['先从当前测量得到误差。',[c('e / rad',.75,'给定减去这次的实际测量 0.25。')]],
            ['用上一拍积分与当前误差更新。',[c('这一拍新增的积分量',.15,'K_i T e，要把秒一起乘进去。'),
              c('I_next',.45,'把新增量加到旧积分 0.3。')]],
            ['写出命令，保存给下一次的值。',[c('实际命令 u',3.45,'用 K_p e 再加新积分。'),c('保存的 I',.45,'下一拍所读的积分是当前新积分。')]]
          ],n=>{k=n;ready.redraw();});
        }},
      {id:'pi-practice',title:'独立写四行 PI，逐拍追踪积分',only:'hard',ui:'row / chips / note / tbl',
        how:'每拍开始时，传感器已经读好角度 y。给定是 r，周期 T 用秒，比例和积分系数是 Kp、Ki，I 存着上拍的积分贡献。请按顺序给 e、I_next、u、I 赋值。这里用后向矩形积分，不限幅。可用数字、括号和 + - * /。',
        after:'第一组沿用上面的参数，角度依次是 0.25、1、1.2 rad。点“逐行调试”，看第 2 行算出新积分后，I 到第几行才改变。短横线表示这一拍还没算到这个量。点“连跑三组”后可切换各组，看同一段程序怎样处理负误差和不同的采样周期。再点“接入模拟电机”。这次下一拍的读数由你写出的命令决定。',
        try:[['如果误差回到零，为什么命令还在？','这一拍没有新增积分，之前积下的 0.45 还在。若把命令当成积分保存，就会把上一拍的比例项也带进来。']],
        why3:['独立写 PI','第一拍算对了，第二拍仍可能读错旧值。','连续运行几拍，找出写入状态的错误。',['车回到目标速度时，仍可能要给油爬坡。','伺服驱动每次中断都要保留积分状态。']],
        init:PiPractice.mount
      }
    ],
    derive:[
      ['三种面积建立在同一个连续关系上','把 τẏ+y=u 从 kT 积分到 (k+1)T，y 增量就是拍内 ẏ 的面积。用左端得到 y_{k+1}=y_k+(T/τ)(u−y_k)。用右端把未知新值移到左边，得到极点 1/(1+T/τ)。双线性用端点平均，等价 s≈(2/T)(1−z⁻¹)/(1+z⁻¹)。三种方法在本实验中面对同一拍恒定的 u。'],
      ['面积和极点是同一笔账','零初值、单位输入时第一拍样本 y₁=1−p，正是所画的面积。T=0.2 s：前向 0.4000，后向 0.2857，梯形 0.3333，准确值 0.3297。把 T 减半，两种长方形这一格的误差大约降到四分之一，梯形降到约八分之一（T=0.05 s 时分别为 +0.0048、−0.0043、+0.00008），所以步长减半，梯形的改善大得多。'],
      ['只用前向近似也可能造出一个不稳定点','当 τ=0.5 s，前向系数为 1−2T。它在 T=1 s 成 −1，T > 1 s 时模大于 1；实际一阶极点 exp(−2T) 始终在圆内。后向差分和双线性映射此负实极点时保持在圆内，但相位、响应与高频表现另要检查。T=0.2 s 时四个系数为 0.600、0.714、0.667、0.670。'],
      ['位置式点清每一个变量','本拍 y 与给定 r 同为 rad。误差 e=r−y，K_p e 是即时命令；I 是上一次保存的执行量贡献，I_next=I+K_i T e，先累加再与比例相加。write_hold 写绝对命令 u。随后用 I=I_next，这一步只给下一拍存状态。当加 D 后，它的滤波状态和上次的测量也要各存一格。'],
      ['增量式由相减得到，要核对起步状态','对无饱和且参数恒定的 PI，把相邻的两个 u 相减即可消去旧积分，得到比例差与一拍积分。运行时保存 e_old 和 u_old，初次切换自动时可令 u_old 等于真实手动输出、e_old 等于已读误差，并在切换当拍冻结额外积累以实现无扰交接。位置式也可在切换时将积分置为与当前真实输出一致。'],
      ['什么时候增量式保得住，什么时候会丢','能保持位置或带自锁的执行器，在停写或断电时可能留在原位置，恢复后应读回并用实际输出初始化。软件只写增量不会给普通电机带来断电保持能力。反复加小增量可能积累舍入误差；纯 P 的增量只有误差变化，若丢失旧命令或基准偏置，会丢静态工作点。必须校准零偏或从已知绝对档位重建。'],
      ['把测量微分加到代码的第二行','用 T_f 对测量变化滤波。由 T_f Ḋ+D=−K_d ẏ 做后向差分，乘 T 后收集得到 (T_f+T)D_k=T_f D_{k−1}−K_d (y_k−y_{k−1})。只对测量做差，因此阶跃给定不会直接引起微分踢；传感器噪声仍会经差分传到输出。初值 y_old 要以刚读到的实际测量初始化。'],
      ['条件积分在限幅后检查方向','先用试积分算候选 raw，再限幅成 clipped。若 (raw−clipped)e>0，当前误差会让超限更严重，则恢复上一拍 I，之后重算本拍命令并再限幅，最后只保存被允许的积分。若误差反号帮助退出饱和，则允许积累。这与第 12 章的条件积分是同一判断，要核对真实执行器限幅。'],
      ['定时中断从最坏执行预算出发','设 T=100 ms，读取 6 ms，写出 8 ms，则最多留下 86 ms 给计算，否则按本演示跳过忙时来的一次中断。系统也可以选择缓冲或报错，但任何较晚的输出都要重新核验闭环。PLC 的 PID 块要绑到固定节拍，变频器中可见 0.1 ms 电流环和 1 ms 速度环这类分层安排；具体周期由对象与设备预算实测。'],
      ['整数运算要区分积分状态和实际量化','Q8.8 有 8 位小数，增量小于 1/512 会舍到零。若下一拍从这个已舍入状态开始，小偏差会重复被丢。让内部状态保留更高精度或积累未送出的余数，扩位后再做饱和检查；最后只将写到外部的值量化。需同时检查有符号范围和实际的 ADC、PWM 分辨率。'],
      ['实测超调记得写明是连续拍内的峰','本章基线用一台 τ=0.5 s 电机，输出在拍内保持。数字测量微分和积分按每次的 T 计算，固定控制系数，不同设定只改变 T。拍内用指数速度和其面积推进位置，在速度变号处多采一个极值。这样既能复现超调表，也不会漏掉采样点之间的峰。'],
      ['输出晚 19 ms 有多大影响','上面基线假定瞬时写出。把本章 3D 的 19 ms 延迟加进同一回路独立仿真，T=0.1 s 的超调从 26.4% 升到 28.0%。只晚这一点就多冲了约 1.6 个百分点，延迟越接近整拍，影响越大。']
    ],
    ex:{t:'把 PI 实现为可以复核的一拍',stem:'K_p=4、K_i=2、周期 0.1 s，给定 1 rad，现读 0.25 rad，旧积分 0.3。用位置式写一拍，说明输出与保存量。',
      sol:['读取 y=0.25 rad 并从给定里减掉它，得到 e=0.75 rad。',
        '计算 I_next=0.3+2×0.1×0.75=0.45。这里积分项已经换成执行量。',
        'u=4×0.75+0.45=3.45。若执行器有范围，先限幅并按条件处理积累，再把实际命令写进保持器。',
        '保存 I_next=0.45 供下次使用。给定、当前 y、当前 e 是这一次的输入和中间量，不能把它们误当成旧积分。']},
    mis:[
      ['数字 PID 用同一套系数就与连续 PID 完全一样',['采样、保持、差分与执行延迟都会改变响应，较长 T 可能明显增加超调。','同一条规则醒得太迟，也可能来不及收手。']],
      ['少一拍只影响画面，不影响真实电机',['漏写需要保持旧命令更久，实际闭环受到额外等待；先实测最坏执行时间。','电脑少干一拍，电机还是一直在转。']],
      ['发给执行器的数字越精细，积分内部就总能积下来',['若内部状态也每拍截断，低于档距的增量会反复丢失。','先存住零头，等够一档再往外送。'],'hard']
    ],
    flow:[['先算一拍面积','同一环节比三种离散法','先用长方形或梯形量一拍'],
      ['一行行执行','确认当前与上拍的变量','读、算、写、存'],['加执行边界','限幅、微分滤波和余数分别验','推不动就别继续攒'],
      ['量定时与峰值','检查漏拍、抖动和真实拍内峰','在时钟和电机两边都量一次']],
    refs:{cn:'前向差分、后向差分、双线性或梯形法，数字 PID 位置式与增量式。',de:'Vorwärts-/Rückwärtsdifferenz、bilineare Transformation、digitaler PID-Regler。',en:'Forward Euler、backward Euler、Tustin transform、position form、incremental form。',
      diff:'工业软件常把增量式叫 velocity form，此处的 velocity 表示命令变化，与电机实测转速不是一个量。德国 T_n 对应积分时间，代码 Ki 是系数。'},
    key:[['同一环节比三种面积','w0'],['逐行走两段 PI','w1'],['找出什么时候来不及写','w4']],
    sum:'写程序时把本拍、旧状态、候选命令和实际输出分开。离散近似、调度及量化都落到真实拍间响应上复核。',
    sumS:'一格格加起来就是积分。读、算、写要在下一声钟之前做完。',
    cheat:[['前向左端，后向右端，双线性两端平均','从拍内面积得差分'],
      ['位置式写绝对值，增量式加改变量','切自动前以真实执行量初始化'],['条件积分先试再验方向','停在上限还同向时恢复旧积分'],
      ['最坏读算写 ≤ 周期','测实际间隔，不用平均代替']],
    quiz:[quiz('电脑还没写出新命令，电机这时用哪一份？',['上一拍的','零','下一拍的'],0,'新命令没写出之前，旧命令一直保持着。'),
      quiz('一拍 100 ms，读和写一共 14 ms。计算超过多少就会超时？',['86 ms','100 ms','14 ms'],0,'100 减 14 等于 86。'),
      {...quiz('把前向差分的 T 从 0.2 s 拉到 1.2 s，τ=0.5 s 的近似极点会怎样？',['模大于一','总在圆里','变成零'],0,'1−2T 等于 −1.4。'),hard:true},
      {...quiz('测量值没有跳变而给定刚跳变，测量微分会立即由这次给定跳变产生踢吗？',['不会直接产生','一定最大','会变成积分'],0,'微分行比较两拍测量。'),hard:true},
      {...quiz('每次新增积分都小于一半档距，内部每拍四舍五入的可能结果？',['一直没有累积','一拍跳到正确值','档距自己变小'],0,'每次增量在存回旧状态时被舍掉。'),hard:true}]
  });
})();
