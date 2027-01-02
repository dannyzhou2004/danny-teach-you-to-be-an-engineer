(() => {
  const { values, stat, quiz, lessonStep, box, at, xyRange }=ControlLesson;
  const unity=Ctl.gain(1), P=()=>Ctl.motor(), end=10;
  const refs=[() => 1,t=>t,t=>t*t/2];
  const typeNames=['0 型','1 型','2 型'], inputNames=['阶跃','斜坡','抛物线'];
  const loops=[()=>Ctl.tf([1],[1,1]),()=>Ctl.tf([1],[1,0]),()=>Ctl.tf([2,1],[1,0,0])];
  // null 表示误差没有有限终值，本例会持续增长。
  const endings=[[0.5,null,null],[0,1,null],[0,0,1]];
  const uses=[
    ['比例误差','只按眼下的差值补油，差一旦为零，补偿也会消失。','先算稳态要靠多少油门，再估计需要留下多少误差。',['第 1 章的车上坡后从 60 落到 58 km/h。','小电机跟 1 rad/s 的目标坡道时，在 K=4 下落后 0.25 rad。']],
    ['积分记忆','速度已接近目标时，仍可能需要保留刚攒下的补偿。','持续积累带符号偏差，把长期的油门增量记住。',['定速车恢复 60 km/h 后，还要在坡上继续补油。','给转速控制器加积分，抵消恒定负载。']],
    ['终值条件','代数极限可能存在，而真实曲线不肯停在一点。','先查稳定与极点，再对误差变换取极限。',['定速车一直晃时，先不要报最终车速。','对 T_n = 0.5 s 的电机检查虚极点。']],
    ['系统型别','换给定的运动方式后，同一控制器可能跟不上。','对照 0、1、2 型在阶跃、匀速和逐渐加速给定下的误差。',['定速、逐步提速和不断加快提速分别看偏差。','用 1 rad/s 的参考斜坡检查小电机定位跟随误差。']],
    ['扰动与稳定取舍','扰动入口不同，即使是同一个持久负载，补偿结果也会不同。','分开从给定和扰动到误差的路径，再检查积分是否过猛。',['比较上坡造成掉速和速度表自身读数偏差。','同一定位电机比较 T_n 为 1 s 与 0.5 s 的稳定条件。']]
  ];
  const car=(span=end)=>{
    const plant=Ctl.tf([1],[3,1]), p=Ctl.closedPaths(plant,Ctl.gain(4)), pi=Ctl.closedPaths(plant,Ctl.pi(4,3));
    const time={end:span,dt:0.02}, source=()=>-10;
    const uncorrected=Ctl.response(p.plantInput,source,time);
    const corrected=Ctl.response(pi.plantInput,source,time);
    const amount=Ctl.response(Ctl.series(pi.plantInput,Ctl.tf([-4],[3,0])),source,time);
    return {uncorrected,corrected,amount};
  };
  M3D.story('cruise-integral',{
    title:'两辆车一起上坡，看谁能把油门留住',cam:{th:0.16,ph:0.4},
    steps:[
      lessonStep('只按差多少来补油','为什么在坡上稳下来还差一点？',
        '两车都先以 60 km/h 在平路巡航。坡道路面扰动等效为 −10 km/h，只按当前速度误差作比例补偿。K = 4 时稳态误差 2 km/h，模型通过这 2 km/h 产生等效量为 8 的补油。若误差归零，比例补油也归零。',
        '上坡后原油门不够。只按眼下的差来补，得留一点差才有油补，比例车最后停在 58 km/h。',
        '比例补偿需要当前误差。',uses[0],
        {g:quiz('只用比例时，速度差变成零，额外的比例补油会怎样？',['消失','继续增加','跟随原水平不变'],0,'补的量随当前偏差来。'),ks:'只看眼下的差，总会剩一点。',note:'油门指令沿用第 1 章的等效速度单位。第一步右车的积分暂未接入，先对照两辆比例车。'}),
      lessonStep('把每次偏慢留在记账里','如果偏慢一直存在，司机能记住什么？',
        '右车加一项对误差的时间积分。速度低于目标时，带正号的误差在一小段时间内积出一笔油门修正。每一笔与已有余额相加，所以右边的绿柱继续增加，黄线标出抵消坡道要的 10。速度偏高时则从之前的余额里扣减。',
        '右车把一直偏慢的差记进账本。绿柱越攒越高，黄线标出撑住坡要的 10。',
        '积分记住了一段时间里偏差的累计。',uses[1],{note:'图中余额来自误差对时间的累加；真实油门的上下限本模型未加。',ks:'欠得越久，记下的账越多，补得越多。'}),
      lessonStep('误差消失，补偿仍在','到 60 km/h 时右车为什么不再掉速？',
        '当比例加积分车接近目标，当前误差趋于零，积分增长速度也趋于零。已经获得的积分修正并不会一起归零。稳态时该修正用来抵消 −10 的路面扰动，速度可以恢复到 60 km/h。',
        '右车回到 60 km/h，红色缺口合上，绿柱却留着。左车一直差 2 km/h，越落越远。',
        '误差不再累加时，已有余额仍能留着。',uses[1],
        {g:quiz('右车已恢复目标，积分补偿柱怎样？',['一定清零','还可保留已有高度','每秒继续加一样多'],1,'误差为零时只是不再改变累计量。'),gs:{q:'右车回到 60 km/h，攒下的补油怎样？'},ks:'差没了，账还在。'}),
      lessonStep('同样的负载，从哪条线进入','为什么积在对象里和积在控制器里不同？',
        '令恒定扰动加在电机输入。输出稳定时转角不变，转速趋零，所以对象的净输入也要趋零。只用比例时，需要非零位置误差来产生抵消扰动的输入；对象的积分在扰动之后，不能替控制器留下补偿。',
        '车自己往前走，不等于司机记得油门加过多少。账要记在补油的人那里。',
        '先找扰动入口，再找积分位于它前面还是后面。',uses[4],{note:'本步文字切回定位电机，画面继续用车辆负载抵消说明输入端扰动。',qs:'车本来就往前走，为什么还要司机记账？',ks:'账要记在出力的地方。'}),
      lessonStep('积分也会给得太急','能不能为更快消差，把积分直接加到最大？',
        '回到定位电机，PI 让特征式多一个三阶项。积分时间 T_n 越小，同样的误差累积出的动作越快。劳斯表给出严格条件 T_n > 0.5 s（K > 0）；到边界时已不能把振荡压下去。下面另用实际曲线比较三种积分时间。',
        '账记得太急，追上目标时油门来不及退，就又冲过去。积分时间缩到 0.5 s，这台电机就一直来回摆。',
        '先保证稳定，再谈长时间的误差。',uses[2],{note:'边界 0.5 s 属于下面的定位电机，巡航画面采用另一台一阶速度对象。',ks:'记账太急，就来回晃。'})
    ],
    build(W){
      const road=ControlLesson.carChase(W), last=14, o=car(last), FLAT=2, HOLD=1.6;
      // 对实际车速的差累加，得到比影子车少走了多少米
      const lost=pts=>{let s=0;return pts.map(([t,y],i)=>{if(i)s-=(y+pts[i-1][1])/2*(t-pts[i-1][0])/3.6;return[t,s];});};
      const dxP=lost(o.uncorrected), dxI=lost(o.corrected);
      const base=1.1, X=1.35, pole=box(W,[0.5,1.06,0.03],0x2a3a50,[X,base+0.53,-1.42]), bank=box(W,[0.34,1,0.16],0x3fd47c,[X,base,-1.33]);
      const full=box(W,[0.5,0.03,0.2],0xffd866,[X,base+0.88,-1.33]);
      let index,t;
      function paint(){
        const s=Math.max(0,Math.min(last,t-FLAT)), a=at(o.uncorrected,s), b=index?at(o.corrected,s):a, amount=index?at(o.amount,s):0;
        const h=Math.max(0.001,amount/10*0.88), go=60/3.6*Math.min(t,FLAT+last);
        bank.scale.y=h;bank.position.y=base+h/2;bank.visible=pole.visible=full.visible=index>0;
        road.paint({time:t,go,ahead:60/3.6*FLAT-go,dx:[at(dxP,s),at(index?dxI:dxP,s)],v:[60+a,60+b],fuel:[-4*a,-4*b+amount],done:t>=FLAT+last});
        W.hud(M3D.rows([['只用比例',U.f(60+a,2,'km/h')],[index?'比例加积分':'右车',U.f(60+b,2,'km/h')],
          ['右车误差',U.f(-b,2,'km/h')],...(index?[['右车已攒的补偿',U.f(amount,2)]]:[])]));
      }
      return{step(i){index=i;t=0;road.reset(['只用比例',i?'比例加积分':'右车（也只用比例）'],true);
        if(i)W.label('i','已攒的补偿',[X,2.32,-1.35],'ctl-balance');paint();},
      update(dt){if(dt>0){t+=dt;if(t>=FLAT+last+HOLD)t=0;paint();}}};
    }
  });

  Course.chapter({
    id:'ch8',n:8,lite:true,t:'稳态误差',de:'Bleibende Regelabweichung',s:'分开算给定与扰动，再看积分能不能消差',
    h:'上坡以后，车速为什么老是差一点',
    lede:['同一条上坡实验可以让比例车留一点误差，让 PI 车用累计油门把误差压到零。电机定位中，还要区分跟随给定和抵消扰动的两条路径。每次计算终值前先查稳定，再看入口和积分放的位置。',
      '上坡以后，只按眼下的差补油，总会差一点。要补到零，得把欠的记下来。'],
    open:{q:['比例车上坡后稳在 58 km/h，目标仍是 60 km/h。为什么司机不能直接把最后的比例误差调成零？','只按差补油的车上坡后稳在 58 km/h。为什么它回不到 60？'],
      o:['没有偏差就没有比例补油','速度表会立即失灵','坡道只会改变目标值'],a:0,
      ans:['原模型的比例补偿由 K 乘当前误差给出。误差为零时，额外油门也归零，再次出现净扰动。积分可以在误差回到零后保留抵消坡道所需的补偿，但回路要先稳定。',
        '差一没了，多补的油也没了，车又撑不住上坡。所以它只能留着 2 km/h 的差换补油，除非会记账。'],
      can:['怎样先查稳定再读终值？','怎么根据型别和给定的变化方式判断会不会落后？','扰动入口和积分的位置怎样一起影响最后的差？']},
    kp:['终值定理条件','系统型别与给定','扰动入口与残差','比例积分与稳定'],pre:['ch1','ch4','ch7'],story:'cruise-integral',
    intu:{ p:[
      ['积分项读的是误差随时间的带符号累积。如果误差已接近零，积分增长率也接近零，已累计的补偿可以保持。比例项和积分项分别回答眼下差多少、此前累计了多少。',
       '只按眼下的差补油，差没了补油也没了，所以总剩一点。把欠的记下来，差没了补的油还在。'],
      ['先把开环 PC 约分，数分母在原点还剩几个极点。剩一个叫 1 型，剩两个叫 2 型。这一数法用来判断单位反馈下跟随给定的误差。若问扰动造成的误差，还要看扰动从哪儿加进来。',
       '记得太急也不行。车速追上了，多补的油来不及退，就会冲过头。']],why3:[uses[1][0],[uses[1][1],'车速快到了，之前补上的油还得留着。'],[uses[1][2],'把以前欠的记下来，差没了补油还在。'],uses[1][3]]},
    eq:[
      ['C(s) = K(1 + 1/(T_n s))','C 是比例积分控制器，K 是比例增益，T_n 是积分时间，s 为复频率；T_n 越小，同一持续偏差积出的补偿越快。'],
      ['S = 1/(1+PC)，E = SR − PS D_i − S D_o','S 为灵敏度函数，P 是对象，E、R 是误差与给定的变换，D_i、D_o 分别为对象输入端、输出端的扰动，假设理想单位负反馈。'],
      ['e_∞ = lim_{s→0+} sE(s)','先确认内部稳定，并核对 sE(s) 的全部极点（可约项约掉）在严格左半平面。某些增长给定仍会让误差没有有限终值。'],
      ['0.5T_n s³ + T_n s² + KT_n s + K','用 PI 控制本课电机的特征式；K > 0 时首列第三项 K(T_n−0.5)，所以严格稳定要求 T_n > 0.5 s。']
    ],
    w:[
      {title:'1 · 上坡以后，两辆车的车速差',lite:{ctl:['t'],stat:['比例车','PI 车'],hide:['plot2']},guess:quiz('上坡很久以后，会记账的那辆车，车速差回到哪里？',['停在 2 km/h','越来越接近 0','停在 10 km/h'],1,['积分项保留已攒的量，误差回零后它不清零；10 s 时差约 0.12 km/h，还在变小。','它把欠的记下来，差没了补的油还在。']),ui:'ctls / plot + plot2 / stats',
        how:['先回到第 1 章的巡航车。左图画比例车与 PI 车的速度差，右图画 PI 车已积下的油门增量。拖时间点，沿同一时刻读两个量。','拖时间点。金线是只按差补油的车，蓝线是会记账的车（PI）。看谁的差回到 0。'],
        after:['PI 的积分补偿变化率随误差，最终误差为零后它停在一个水平上。此巡航模型扰动等效为 −10 km/h，油门增量最终等效为 +10 km/h。该例的车是速度对象，与用于推稳定边界的定位电机不同。','金线一直停在差 2 km/h，蓝线慢慢回到 0。记账车留着之前补上的油门。'],
        try:[['分别拖到上坡起点和右端。','左图的蓝线逐渐靠近零，右图的补油量却接近 10 km/h。车速追上目标以后，仍要靠这份油门抵消坡度。']],why3:uses[1],
        init(ui){
          const o=car();
          const s=U.controls(ui.ctls,ui.id,[{k:'t',label:'上坡后时间 / s',min:0,max:10,step:0.1,v:4}],refresh);
          const p=o.uncorrected.map(([t,v])=>[t,-v]),i=o.corrected.map(([t,v])=>[t,-v]);
          const error=Ctl.plot(ui.plot,()=>({xr:[0,end],yr:[0,2.4],ylabel:'车速差 / (km/h)',
            traces:[{points:p,color:'gold'},{points:i}],marks:[{x:s.t,y:at(i,s.t)}]}));
          const store=Ctl.plot(ui.plot2,()=>({xr:[0,end],yr:[0,11],ylabel:'等效补油',traces:[{points:o.amount,color:'blue'}],
            marks:[{x:s.t,y:at(o.amount,s.t)}]}));
          function refresh(){
            error.redraw();store.redraw();
            U.stats(ui.stats,[stat('比例车车速差',at(p,s.t),2,'km/h'),stat('PI 车车速差',at(i,s.t),2,'km/h'),
              stat('已攒的油门增量',at(o.amount,s.t),2)]);
          }
          refresh();
        }
      },
      {title:'2 · 拖积分时间：积分太急就会晃',lite:{ctl:['T'],hide:['stats']},guess:quiz('把积分时间从 1 s 调到 0.3 s，指针会怎样？',['更快停稳','越晃越大','完全不变'],1,['T_n < 0.5 s，特征式有右半平面根。','记账太急，追上目标时油门来不及退，一次比一次冲得远。']),ui:'ctls / plot / stats',
        how:['拖动 T_n，看误差随时间的曲线与劳斯首列。K 保持 4，给定是位置阶跃，输入端另加 +1 的恒定扰动。读数只有在满足终值条件时才给终值。',
          '把积分时间从 1 s 慢慢拖短，看针停不停得下来。时间越短，记账越急。'],
        after:['T_n = 0.5 s 时辅助式给出 √8 rad/s 的振荡，周期约 2.22 s。虚轴极点没有消失，所以形式上代 s = 0 得到的零不能当作误差终值。再缩短积分时间，振幅会增长。','时间 1 s 时误差慢慢回到 0。缩到 0.5 s 就一直来回摆，再短越晃越大。'],
        try:[['比较 T_n 为 1、0.5、0.3 s。','稳定、临界振荡、增长依次出现。']],why3:['终值条件',uses[2][1],uses[2][2],[[uses[2][3][0],'热水器补热记账太急，水温会一会儿烫一会儿凉。'],uses[2][3][1]]],
        init(ui){
          let pts=[];
          const s=U.controls(ui.ctls,ui.id,[{k:'T',label:'积分时间 / s',min:0.3,max:2,step:0.05,v:1}],refresh);
          const view=Ctl.plot(ui.plot,()=>{const traces=[{points:pts}];return {xr:[0,end],yr:xyRange(traces,[-1,1]),ylabel:'角度误差 / rad',traces};});
          function refresh(){
            const path=Ctl.closedPaths(P(),Ctl.pi(4,s.T));
            const r=Ctl.step(path.error,{end,dt:0.01}),d=Ctl.step(path.plantInput,{end,dt:0.01});
            pts=r.map(([t,e],i)=>[t,e-d[i][1]]);view.redraw();
            const tab=Ctl.routh([0.5*s.T,s.T,4*s.T,4]);
            U.stats(ui.stats,[{l:'劳斯首列（特殊行已替换）',v:tab.first.map(v=>U.f(v,3)).join('，')},
              s.T>0.5?stat('满足条件的误差终值',0,2,'rad'):{l:'终值条件',v:s.T===0.5?'虚轴有根，不成立':'有右半平面根，不成立'},
              ...(s.T===0.5?[stat('临界振荡周期',2*Math.PI/Math.sqrt(8),2,'s')]:[])]);
          }
          refresh();
        }
      },
      {title:'3 · 类型与给定的九格表，逐格看误差',only:'hard',ui:'row / plot / stats',
        how:['每个格子是一种模型型别和给定。点开以后画单位阶跃、单位斜坡或 t²/2 的误差。三个例子都先检查了闭环稳定。','点一下表格里不同的任务。给定可以突然跳到一个速度、匀速增加，也可以越加越快。比较车速差会回零、留在一档，还是越拖越大。'],
        after:'先固定一列，从上往下看多加一次积分改变了什么。再固定一行，从左往右看目标越来越难跟时会怎样。表中的 1 是这里选的模型算出来的，换增益后有限误差的数值也会变。',
        try:[['在斜坡一列依次点 0 型、1 型和 2 型。','误差依次增长、趋于 1、趋于 0。']],why3:uses[3],
        init(ui){
          let type=1, input=1, pts=[];
          ui.row.innerHTML='<table class="ctl-grid"><thead><tr><th>'+ $t('型别') +'</th>'+
            inputNames.map(n=>'<th>'+$t(n)+'</th>').join('')+'</tr></thead><tbody>'+
            typeNames.map((name,i)=>'<tr><th>'+$t(name)+'</th>'+inputNames.map((_,j)=>
              '<td><button type="button" data-cell="'+(i*3+j)+'" aria-label="'+$t(name)+' · '+$t(inputNames[j])+' · '+$t(endings[i][j]===null?'增长':String(endings[i][j]))+'">'+$t(endings[i][j]===null?'增长':String(endings[i][j]))+'</button></td>').join('')+'</tr>').join('')+
            '</tbody></table>';
          const view=Ctl.plot(ui.plot,()=>{const traces=[{points:pts}];return {xr:[0,end],yr:xyRange(traces),ylabel:'误差 e',traces};});
          function refresh(){
            pts=Ctl.response(Ctl.closedPaths(loops[type](),unity).error,refs[input],{end,dt:0.01});
            ui.row.querySelectorAll('[data-cell]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.cell===type*3+input));
            view.redraw();
            const x=endings[type][input];
            U.stats(ui.stats,[{l:'所选型别',v:typeNames[type]},{l:'所选给定',v:inputNames[input]},
              x===null?{l:'误差终值',v:'增长，无有限值'}:stat('误差终值',x,2),stat('10 s 实际读数',pts.at(-1)[1],3)]);
          }
          ui.row.addEventListener('click',event=>{const b=event.target.closest('button[data-cell]');if(!b)return;
            type=Math.floor(+b.dataset.cell/3);input=+b.dataset.cell%3;refresh();});
          refresh();
        }
      },
      {title:'4 · 匀速目标，比较 K = 1 和 K = 4',only:'hard',ui:'chips / plot / stats',
        how:['参考位置以 1 rad/s 上升，画给定减真实角度。两种增益的闭环都稳定，残差由低频计算得到。','选增益 1 或 4，看指针每秒都在转，这时它比目标落后多远。越过起步那段以后，会看到固定的角度差。'],
        after:['同一台 1 型定位电机跟单位斜坡，K = 1 的恒定位置差为 1 rad，K = 4 的差为 0.25 rad。误差稳定，目标和电机的位置本身仍在增长。','目标每秒转 1 rad。K 从 1 调到 4，指针落后的距离从 1 rad 缩到 0.25 rad。差距固定下来时，两根针仍在转。'],
        try:[['先读 K = 1，再改 K = 4。','角度差从 1 rad 缩到 0.25 rad。']],why3:uses[3],
        init(ui){
          let K=4,p=[];
          const view=Ctl.plot(ui.plot,()=>({xr:[0,end],yr:[-0.1,1.32],ylabel:'角度误差 / rad',traces:[
            {points:p},{points:[[0,1/K],[end,1/K]],color:'gold',dash:[4,4]}]}));
          function refresh(){
            p=Ctl.ramp(Ctl.closedPaths(P(),Ctl.gain(K)).error,{end,dt:0.01});
            view.redraw();U.stats(ui.stats,[stat('稳态位置误差',1/K,2,'rad'),stat('10 s 实算',p.at(-1)[1],3,'rad')]);
          }
          U.chips(ui.chips,[{k:'1',label:'K = 1'},{k:'4',label:'K = 4'}],x=>{K=+x;refresh();},'4');refresh();
        }
      },
      {title:'5 · 扰动加在对象前还是对象后',only:'hard',ui:'chips / chips2 / plot / stats',
        how:['前一排选扰动入口，后一排选比例或比例积分。固定给定为零，仅看恒定扰动 +1 产生的误差。换入口时始终保持另外一项不变。',
          '让指针的目标保持在零。试一次从电机输入端加一份推动，再试一次直接给输出角度加偏移。每次只换一个开关，看看蓝线最后停在哪里。'],
        after:['K = 4 只用比例时，输入端 +1 的扰动让位置误差最后为 −0.25 rad；输出端 +1 在这台电机能被压到零。PI 的积分位于对象输入扰动之前，稳定时两种入口均回零。','只用比例时，输入端多了一份正向推动，控制器要给出反向的一份才能停住。每差 1 rad 能补 4 份，留下的误差就是 −0.25 rad。换到这里调好的 PI，积分记住了反向出力，误差就能回零。'],
        try:[['先选比例加输入扰动，再切到比例积分。','误差终值从 −0.25 rad 回到零。']],why3:uses[4],
        init(ui){
          let k='input', mode='p', pts=[];
          const view=Ctl.plot(ui.plot,()=>{const traces=[{points:pts}];return {xr:[0,end],yr:xyRange(traces,[-1,0.1]),ylabel:'角度误差 / rad',traces};});
          function refresh(){
            const path=Ctl.closedPaths(P(), mode==='p'?Ctl.gain(4):Ctl.pi(4,1));
            const g=k==='input'?path.plantInput:path.plantOutput;
            pts=Ctl.response(g,()=>-1,{end,dt:0.01});view.redraw();
            const target=mode==='p'&&k==='input'?-0.25:0;
            U.stats(ui.stats,[stat('误差理论终值',target,2,'rad'),stat('10 s 实际读数',pts.at(-1)[1],3,'rad')]);
          }
          U.chips(ui.chips,[{k:'input',label:'对象输入扰动'},{k:'output',label:'对象输出扰动'}],x=>{k=x;refresh();},k);
          U.chips(ui.chips2,[{k:'p',label:'只用比例'},{k:'pi',label:'比例加积分'}],x=>{mode=x;refresh();},mode);
          refresh();
        }
      },
      ControlPractice.block('limit','这个误差能不能报终值？',uses[2])
    ],
    derive:[
      ['把两种输入列成两个通道','先写 y=P(C(r−y)+d_i)+d_o。将含 y 的项移到左边并用 e=r−y，得到 E=SR−PS D_i−S D_o。输入扰动经过对象；输出扰动不再经过对象，因此二者一般不同。'],
      ['给定通道和型别','查看单位负反馈开环 PC 在原点尚未约去的净极点数。阶跃、斜坡、单位抛物线的变换分别为 1/s、1/s²、1/s³。用低频主项看 sSR 是零、有限常数，还是无界；还要核对误差的极点条件。'],
      ['对象有积分，为何输入扰动还有差','对比例控制且 P 在低频增大时，PS 趋近 1/K，故输入端幅值 D 的恒定扰动使位置误差趋近 −D/K。也可在静止时看净输入：比例补偿 Ke 加外力 D 必须相抵。从输出端扰动到误差的通道为 −S，S 在频率趋于零时趋于零；若把积分放进控制器并保证稳定，则 PS 趋近零。'],
      ['电机加 PI 后再列劳斯','开环 C·P 的分母来自 T_n s、对象的 s 和 0.5s+1。闭环特征式为 0.5T_n s³ + T_n s² + KT_n s + K。首列为 0.5T_n、T_n、K(T_n−0.5)、K；正参数下要求 T_n>0.5 s。'],
      ['为什么积分能消差而比例不能','积分器的输出要停住，它的输入必须为零。所以只要回路稳定并停下来，误差就只能是零，和 K、T_n、对象参数都无关。比例控制要给出补油，就必须有误差：本课的车上坡后 e = 10/(1+K)，K = 4 时差 2，K = 9 时差 1，K = 99 时还差 0.1。补的油是 K·e = 8 而不是 10，因为车慢了 2 km/h，本身需要的油也少了 2。'],
      ['补到零以后，落后的路追不回来','PI 车最后攒下的补偿是 (K/T_n)∫e dt = 10，K = 4、T_n = 3 s 时 ∫e dt = 7.5 km/h·s，约合落后 2.08 m。速度差回到零只说明不再继续落后；要把距离也追回来，得控制位置，而不是只控制速度。'],
      ['稳态的检查顺序','先查闭环各内部根；再查误差通道乘 s 后的极点。对斜坡和抛物线，虽然闭环可稳定，误差仍可能有原点极点而不收敛。只有这些条件通过，才取代数极限。']
    ],
    ex:{t:'目标匀速移动，同时多一股推力',stem:'电机用比例 K=2，单位负反馈。给定位置每秒增 1 rad，输入端同时出现 +0.4 的恒定扰动。求最后的位置误差。',
      sol:['闭环为 4/(s²+2s+4)，根实部均为 −1。先确认内部稳定，并检查该输入组合在 sE 中抵消了原点极点。',
        '参考斜坡产生正的落后 1/K = 0.5 rad；从输入端加入的正扰动把实际角度往前推，误差为 −0.4/K = −0.2 rad。',
        '线性模型相加得到 0.3 rad。也可看稳速需要净输入为 1：用 2 乘误差，再加 0.4 恰好为 1。'],
      end:'最后追踪误差可以稳定，但给定位置仍在增加。'},
    mis:[
      ['把比例力度加得很大，就能一点差都不剩',['比例控制下坡道车的差是 10/(1+K)，K 有限时不为零；K 太大还会碰到稳定问题。','力度再大，也得先有一点差才出力。K 从 4 加到 9，差从 2 缩到 1 km/h，还是不为零。']],
      ['开环里出现积分，就能消掉所有恒定扰动',['要看扰动入口。输入端干扰在对象积分前，比例环需靠非零 e 生成相抵的输入。','车自己持续向前走，和司机记住需要多踩多少油门是两件事。'],'hard'],
      ['终值公式代出零，就能放心宣称无差',['只在极点条件满足时成立。临界 PI 形式极限也可给零，实际误差仍摆。','车还在来回晃，就不能把某个公式的零报成最后的速度差。'],'hard'],
      ['积分越快越好',['减小 T_n 提高累计速度，同时降低当前模型的稳定余量；K > 0 时有 T_n > 0.5 s 的条件。','补油攒得太急，会在车速回升后仍来不及退，下一轮可能更大。']]
    ],
    flow:[['先找给定和扰动','在信号图分别标 R、D_i、D_o','先问是目标变了，还是路况变了'],
      ['分别写误差路径','辨认型别和扰动入口','两种变化要各算一遍'],
      ['安全通过再取终值','查闭环根、再查 sE 的极点','针没有停住时先别报最后差多少'],
      ['选择积分强度','消差和稳定同时验算','记住需要补多少，也不能记得太急']],
    refs:{cn:'稳态误差、系统型别、静态误差系数。',de:'Bleibende Regelabweichung、stationäre Genauigkeit、Nachstellzeit。',en:'Steady-state error、system type、integral time。',
      diff:'本课程沿用德国控制教材的积分时间 T_n；英美与部分国内教材常写 T_i。给定与扰动继续记 r、d。'},
    key:[['九格型别表可逐格看误差','w2'],['扰动入口和控制器各切一次','w4'],['先查稳定，再报误差终值','w1']],
    sum:'给定误差与扰动误差分通道计算。积分位置决定能消哪种扰动，闭环稳定和终值极点条件决定能否报最终误差。',
    sumS:'只看眼下的差，总会剩一点。把欠的记下来能补到零，记得太急会晃。',
    cheat:[['S = 1/(1+PC)','单位负反馈灵敏度'],['E = SR−PS D_i−S D_o','入口不同，误差不同'],['T_n > 0.5 s','本课 PI 定位电机，K > 0'],['先判稳，再取终值','检查 sE 的极点']],
    quiz:[quiz('只用比例，坡道把车拖慢，误差回到零时当前的比例补油怎样？',['增加','冻结','变为零'],2,['比例输出跟当前误差走。','只按眼下的差补，差没了就不补了。']),
      quiz('会记账的司机把车速开回 60 km/h。他之前补上的油门应该？',['留着','马上清零','继续越加越多'],0,'差没了只是账不再增加，已经记下的还在。'),
      quiz('记账记得太急，最可能怎样？',['一下子就停稳','来回晃','车速永远不变'],1,'追上目标时多补的油来不及退。'),
      {...quiz('电机用 <b>K = 4</b> 追单位斜坡，最后落后多少？',['<b>1 rad</b>','<b>0.25 rad</b>','<b>0 rad</b>'],1,'单位斜坡的比例控制位置误差是 1/K。'),hard:true},
      {...quiz('PI 的 T_n 为 <b>0.5 s</b>，直接代出终值为零，下一步怎么做？',['先查极点，确认是否有持续振荡','直接记零','把 0.5 s 当调节时间'],0,'此处在虚轴有根，形式极限不足。'),hard:true},
      {...quiz('同一辆上坡车，比例增益从 4 加到 9，最后的车速差是多少？',['2 km/h','1 km/h','0 km/h'],1,'稳态差 10/(1+K) = 10/10 = 1 km/h。'),hard:true}]
  });
})();
