(() => {
  const { values, worked:{numeric:q,choose,plot,line,f} }=ControlLesson;
  const A='终值定理条件', B='系统型别与给定', C='扰动入口与残差', D='比例积分与稳定';
  const end=12, opt={end,dt:.02}, unit=Ctl.gain(1);
  const motor=K=>Ctl.closedPaths(Ctl.motor(),Ctl.gain(K));
  function errorPlot(el,components,final,finalStep=1,extra=[]) {
    const traces=components.map(({points,from,color})=>({points,from,color}));
    const target=components.at(-1).points.at(-1);
    return plot(el,{xr:[0,end],ylabel:'误差 e',traces:[...traces,...(final==null?[]:[line(end,final,'gold',finalStep)])],
      marks:[...extra,...(final==null?[]:[{x:target[0],y:target[1],from:finalStep}])]});
  }
  Drill.add('ch8',[
    q('first',1,[A],'先看虚轴再报读数',{w:[3,2,5],amp:[1,2,.5]},
      v=>({n:2,period:2*Math.PI/v.w}),
      v=>$t`误差为幅度 ${v.amp}、角频率 ${v.w} rad/s 的正弦。化简后的 sE(s) 有多少虚轴极点？一轮多久？`,
      [['虚轴根数','n'],['周期','period','s']],
      [['由正弦变换找出真正留下的虚根',v=>$t`分母保留 s²+${v.w*v.w}，所以有 ${v.n} 个非零虚根。`],
        ['用角速度读周期，判断时间终值',v=>$t`一轮为 ${f(v.period)} s；振荡不衰减，形式极限算出零也不能报终值。`]],
      '把所得周期加到任意一个正峰的时刻，应再次读到同一高度。','先看极点，再决定能否取终值。','看到可代入的代数极限就结束。',
      (el,v)=>errorPlot(el,[{points:values(end,t=>v.amp*Math.sin(v.w*t)),from:0},
        {points:values(end,t=>v.amp*Math.sin(v.w*(t+v.period))),from:1,color:'red'}],null)),
    q('type-ramp',1,[B],'定位电机的斜坡误差',{K:[4,2,1],rate:[1,2,.5]},
      v=>({e:v.rate/v.K}),
      v=>$t`只用比例 K=${v.K}，目标角度每秒增加 ${v.rate} rad。闭环稳定，求恒定落后。`,
      [['角度误差','e','rad']],
      [['先认斜坡给定与开环原点积分','每秒固定增量是斜坡，对应的定位电机为 1 型。'],
        ['用实际斜率除以速度误差常数',v=>$t`本模型速度误差常数为 ${v.K}，误差 ${v.rate}/${v.K} = ${f(v.e)} rad。`]],
      '用所得误差乘增益，应恢复目标的恒定速度；从仿真图尾读到的落后应接近所求值。','先判稳，再识别给定与开环型别。','把斜坡当成阶跃或忘了实际斜率。',
      (el,v)=>errorPlot(el,[{points:Ctl.response(motor(v.K).error,t=>v.rate*t,opt),from:0}],v.e)),
    choose('integral-freeze',1,[D],'误差回零之后','车的积分环节以前攒了补油量。此刻速度误差变为零，已有补偿怎样？',
      ['消失','按原速度继续增加','停止增加，保留已有补偿'],2,
      ['清零会丢掉已经抵消坡道所需的量。','新的增长率由当下误差决定。','累计值仍保留。'],
      [['先区分累加器的值和变化率','误差为零时变化率为零。'],['再看过去已经积下的部分','累加器中的值并未自动清空。']],
      '将当前误差设为零并保持，之后每次读积分项，应始终读到设零之前的累计值。','把既有数值和增长速度分开。','一看到误差为零就重置积分器。'),
    q('type-zero',2,[A,B],'无积分的单位位置阶跃',{K:[3,2,4],a:[1,2,1]},
      v=>({pole:-(v.a+v.K),e:v.a/(v.a+v.K)}),
      v=>$t`开环 L=${v.K}/(s+${v.a})，单位负反馈。给单位阶跃，求闭环极点和误差终值。`,
      [['闭环极点','pole'],['误差终值','e']],
      [['先合成闭环，检查能否取终值',v=>$t`闭环分母常数为 ${v.a+v.K}，极点 ${v.pole} 在左半边。`],
        ['对阶跃用灵敏度取低频极限',v=>$t`sE=S=(s+${v.a})/(s+${v.a+v.K})，令 s 趋零得 ${f(v.e)}。`]],
      '将误差终值加上输出的直流增益，应得到单位给定；初始误差从 1 起步。','先稳定性，后灵敏度。','0 型误认为一定无穷误差。',
      (el,v)=>errorPlot(el,[{points:Ctl.step(Ctl.closedPaths(Ctl.tf([v.K],[1,v.a]),unit).error,opt),from:0}],v.e)),
    q('in',2,[C],'对象输入的固定助力',{d:[.8,1.5,-1],K:[4,3,2]},
      v=>({e:-v.d/v.K,u:-v.d}),
      v=>$t`电机固定角度，输入端增加带符号常量 ${v.d}。比例 K=${v.K}，求稳态误差和控制器额外输出量。`,
      [['误差','e','rad'],['补偿量','u']],
      [['用静止条件先定净输入',v=>$t`净输入必须为零，控制器需产生 ${f(v.u)} 来抵消加入的量。`],
        ['由比例补偿反解误差',v=>$t`用所需补偿除以 ${v.K}，得到误差 ${f(v.e)} rad。`]],
      '将比例增益乘所得误差再加题给扰动，应得到零净输入。','先找扰动进哪条线。','认为对象有积分就完全无位置差。',
      (el,v)=>errorPlot(el,[{points:Ctl.response(motor(v.K).plantInput,()=>-v.d,opt),from:0}],v.e)),
    q('out',2,[A,C],'改成输出端负偏置',{d:[-.8,-1.2,-.4],K:[4,2,3],r:[1,2,.5]},
      v=>({e:0,y:v.r,initial:v.r-v.d}),
      v=>$t`同一电机 K=${v.K}。给定保持 ${v.r} rad，实际位置输出端加常量 ${v.d}，反馈可测到。求初始误差、长期实际位置与误差。`,
      [['初始误差','initial','rad'],['末位置','y','rad'],['末误差','e','rad']],
      [['出现在输出端，先影响测量值',v=>$t`初始对象位置为零，加偏置后给定减实际，初值 ${f(v.initial)} rad。`],
        ['长期查灵敏度在低频的极限',v=>$t`S 在零频趋零，误差终值为 ${v.e} rad，测到的实际位置回到 ${v.y} rad。`]],
      '将长期实际位置从给定减掉，应为零；将初始偏置直接加到零初始位置，应恢复所求初始误差。','输出扰动直接走灵敏度。','套输入扰动的 d/K。',
      (el,v)=>errorPlot(el,[{points:Ctl.response(motor(v.K).error,()=>v.r,opt),color:'mut',from:-1},
        {points:Ctl.response(motor(v.K).error,()=>v.r-v.d,opt),from:0}],v.e)),
    q('pi-bound',2,[D,A],'用首列求最小积分时间',{K:[4,2,6],a:[.5,.75,.25]},
      v=>({min:v.a,omega:Math.sqrt(v.K/v.a),strict:0}),
      v=>$t`对象为 1/[s(${v.a}s+1)]，PI 增益 K=${v.K}。求严格可用的 T_n 下边界和边界角频率。边界若可选填 1，否则 0。`,
      [['积分时间下边界','min','s'],['角频率','omega','rad/s'],['边界是否可选','strict']],
      [['用首列第三行定出严格条件',v=>$t`第三项为 K(T_n−${v.a})，所以积分时间必须严格大于 ${v.min} s。`],
        ['边界行零，取上一行辅助式',v=>$t`辅助式为 ${v.a}s²+${v.K}，角频率约 ${f(v.omega)} rad/s。存在虚根，边界填 ${v.strict}。`]],
      '将积分时间代回特征式：边界应有一对纯虚根；取稍大的时间，劳斯首列应全正。','先判稳再看能否消差。','把等号当成可用。',
      (el,v)=>{
        const P=Ctl.tf([1],[v.a,1,0]);
        return errorPlot(el,[{points:Ctl.step(Ctl.closedPaths(P,Ctl.pi(v.K,2*v.a)).error,opt),from:-1},
          {points:Ctl.step(Ctl.closedPaths(P,Ctl.pi(v.K,v.a)).error,opt),from:0,color:'gold'},
          {points:Ctl.step(Ctl.closedPaths(P,Ctl.pi(v.K,.8*v.a)).error,opt),from:1,color:'red'}],null);
      }),
    q('both',3,[A,B,C],'同时有斜坡给定与恒定扰动',{K:[2,4,3],rate:[1,2,1.5],d:[.4,1,-.3]},
      v=>({er:v.rate/v.K,ed:-v.d/v.K,e:(v.rate-v.d)/v.K}),
      v=>$t`比例 K=${v.K}。给定位置每秒增 ${v.rate} rad，电机输入端另加 ${v.d} 恒定扰动。先判稳，再求误差终值。`,
      [['给定贡献','er','rad'],['扰动贡献','ed','rad'],['总误差','e','rad']],
      [['先确认终值条件',v=>$t`归一分母 s²+2s+${2*v.K}，共轭根实部为 −1；对本题输入，sE 没有剩余原点极点。`],
        ['按入口分开计算有符号贡献',v=>$t`给定项 ${v.rate}/${v.K}≈${f(v.er)}；输入扰动项 −(${v.d})/${v.K}≈${f(v.ed)}。`],
        ['再叠加，确认最后净驱动',v=>$t`总误差为 ${f(v.e)}，乘 K 并加扰动得到 ${v.rate}，能跟上给定斜率。`]],
      '用总误差乘 K，再加常量扰动，应得到给定斜率。两条单独误差相加，应与总误差曲线重合。','先判稳，再按入口求两项。','把正输入扰动造成的误差也写正。',
      (el,v)=>{
        const p=motor(v.K),r=Ctl.response(p.error,t=>v.rate*t,opt),d=Ctl.response(p.plantInput,()=>-v.d,opt);
        return errorPlot(el,[{points:r,from:-1},{points:d,from:0,color:'red'},
          {points:r.map(([t,e],i)=>[t,e+d[i][1]]),from:1,color:'ink'}],v.e,2);
      }),
    q('failed-limit',3,[A,D,C],'这次不能报终值',{K:[4,2,6],d:[1,.5,2]},
      v=>({w:Math.sqrt(2*v.K),period:2*Math.PI/Math.sqrt(2*v.K),valid:0}),
      v=>$t`PI 增益 K=${v.K}、积分时间 0.5 s。单位位置阶跃与输入扰动 ${v.d} 同时加入。求持续振荡角频率和周期，判终值是否可用（1 可，0 不可）。`,
      [['角频率','w','rad/s'],['周期','period','s'],['终值可用','valid']],
      [['先把临界特征式因式分解',v=>$t`乘常数归一后，分母为 (s+2)(s²+${2*v.K})，闭环含一对虚根。`],
        ['再检查给定与扰动合成后是否约去虚根',v=>$t`在虚根处，归一前 sE 分子的实部为 −${v.K}，非零，振荡确实被激发。`],
        ['用虚根算振荡，并拒绝形式终值',v=>$t`角频率 ${f(v.w)} rad/s、一轮 ${f(v.period)} s，终值可用性填 ${v.valid}。`]],
      '在响应后段量相邻峰的间隔，应接近所求周期，且峰差没有趋零；该曲线不能报最终误差。','先找边界根，再检查输入是否激发。','只代 s=0。',
      (el,v)=>{
        const p=Ctl.closedPaths(Ctl.motor(),Ctl.pi(v.K,.5)),r=Ctl.step(p.error,opt),d=Ctl.response(p.plantInput,()=>-v.d,opt);
        const sum=r.map(([t,e],i)=>[t,e+d[i][1]]);
        return errorPlot(el,[{points:r,from:-1},{points:d,from:0,color:'red'},{points:sum,from:1,color:'ink'}],
          null,2,[end-v.period,end].map(t=>({x:t,y:ControlLesson.at(sum,t),color:'gold',from:2})));
      }),
    q('quadratic',2,[A,B],'2 型跟抛物线',{b:[1,2,4],a:[2,3,4],rate:[1,3,2]},
      v=>({e:v.rate/v.b}),
      v=>$t`开环 L=(${v.a}s+${v.b})/s²，单位负反馈。r=${v.rate}t²/2。先检查闭环再求误差终值。`,
      [['误差终值','e']],
      [['先用二阶正系数判稳',v=>$t`闭环分母 s²+${v.a}s+${v.b}，各系数全正，极点严格在左半边。`],
        ['把两个原点积分与给定次数对应',v=>$t`sE 的分子为 ${v.rate}，低频除以闭环常数 ${v.b}，得到 ${f(v.e)}。`]],
      '把最终误差乘分母常数，应恢复抛物线的加速度系数；对照图尾应接近所求读数。','按输入次数与积分次数核对。','所有变化给定都套阶跃结论。',
      (el,v)=>errorPlot(el,[{points:Ctl.response(Ctl.closedPaths(Ctl.tf([v.a,v.b],[1,0,0]),unit).error,t=>v.rate*t*t/2,opt),from:0}],v.e))
  ]);
})();
