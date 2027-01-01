(() => {
  const { graph, worked:{numeric:q,plot,line,f} }=ControlLesson;
  const A='闭环极点与稳定', B='劳斯表与临界增益', C='劳斯特殊行与Hurwitz', D='开闭环与测量动态';
  const main=K=>[.05,.6,1,K], marker=(p,from=0,color='blue')=>({x:p.re,y:p.im,from,color});
  function plane(el,roots,guide) {
    const marks=roots.flatMap(({points,from,color})=>points.map(p=>marker(p,from,color)));
    const lo=Math.min(-2,...marks.map(p=>p.x)),hi=Math.max(2,...marks.map(p=>p.x)),h=Math.max(1,...marks.map(p=>Math.abs(p.y)))+.7;
    return plot(el,{xr:[lo-.5,hi+.5],yr:[-h,h],xlabel:'实部',ylabel:'虚部', equal:true,
      traces:[{points:[[0,-h],[0,h]],color:'mut',dash:[4,4]},...(guide?[guide(h,hi)]:[])],marks});
  }
  function pstep(el, models, end=6) {
    const traces=models.map(({g,from,color})=>({points:Ctl.step(g,{end,dt:.01}),from,color}));
    return plot(el,{xr:[0,end],ylabel:'阶跃输出',traces:[...traces,line(end,1,'mut',1)]});
  }
  function sensorPath(K,t=.1) {return Ctl.closedPaths(Ctl.motor(),Ctl.gain(K),Ctl.tf([1],[t,1]));}

  Drill.add('ch7',[
    q('axis',1,[A],'虚轴两个点',{a:[3,2,5],w:[2,3,4]},
      v=>({n:2,period:2*Math.PI/v.w}),
      v=>$t`闭环含一个极点 −${v.a} 和一对 ±j${v.w} 单根，振荡模态已被激发。求虚轴根数和振荡周期。`,
      [['虚轴根数','n'],['周期','period','s']],
      [['先分清在轴上与在左半边的点',v=>$t`−${v.a} 的模态会衰减，±j${v.w} 有 ${v.n} 根留在虚轴。`],
        ['再把虚部角速度换成每一轮的用时',v=>$t`用 2π 除以 ${v.w} rad/s，得到 ${f(v.period)} s。`]],
      '把所得周期乘虚部绝对值，应得到 2π；实部为零的这对点应恰落在竖轴。','先判右侧，再查虚轴。','把实部为零当作负。',
      (el,v)=>plane(el,[{points:[{re:-v.a,im:0}],from:-1,color:'blue'},
        {points:[{re:0,im:v.w},{re:0,im:-v.w}],from:0,color:'red'}],()=>({points:[[0,0],[0,v.w],[1,v.w]],color:'gold',dash:[4,4],from:1}))),
    q('changes',1,[B],'用首列计数',{K:[4,14,18]},
      v=>{const row=Ctl.routh(main(v.K));return {first:row.first,changes:row.changes};},
      v=>$t`某三阶回路首列读作 ${v.first.map(x=>f(x,2)).join('，')}。无零行，求符号变号数与右半平面根数。`,
      [['变号数','changes'],['右半平面根数','changes']],
      [['只取符号，沿首列比较相邻两项',v=>$t`依序为 ${v.first.map(x=>x>0?'+':'−').join('、')}，符号变了 ${v.changes} 次。`],
        ['再把变号数换成根的计数',v=>$t`所以右半平面根数也是 ${v.changes}。`]],
      '将首列逐对标记，再数从正到负或从负到正的箭头；与右半平面图中点数应一致。','只数相邻符号变化。','直接数负号个数。',
      (el,v)=>plane(el,[{points:Ctl.roots(main(v.K)).filter(p=>p.re<0),from:0,color:'blue'},
        {points:Ctl.roots(main(v.K)).filter(p=>p.re>0),from:1,color:'red'}],(h,x)=>({points:[[0,-h],[x,-h],[x,h],[0,h]],color:'red',dash:[4,4],from:1}))),
    q('sensor',1,[D,A],'用快慢两种读数',{H:[1,2,4],tau:[.1,.2,.05]},
      v=>({read:v.H*(1-Math.exp(-1)),remaining:v.H*Math.exp(-1)}),
      v=>$t`真实位置由零突然到 ${v.H} rad，传感器一阶时间常数 ${v.tau} s。求一个时间常数时读数及余差。`,
      [['读数','read','rad'],['余差','remaining','rad']],
      [['先按一阶已完成比例读位置',v=>$t`乘 ${v.H} rad 的总变化量，读数约为 ${f(v.read)} rad。`],
        ['用真实值减去此刻读数',v=>$t`余差约 ${f(v.remaining)} rad。`]],
      '读数加余差应等于最终真实位置；余差除以真实位置应约为 36.8%。','用真实位置作传感器输入。','误当纯延迟之后的突然跳变。',
      (el,v)=>{const end=4*v.tau;return plot(el,{xr:[0,end],ylabel:'位置 / rad',traces:[
        line(end,v.H,'mut',-1),{points:Ctl.step(Ctl.tf([v.H],[v.tau,1]),{end,dt:v.tau/40}),from:0},
        line(end,v.read,'gold',1)],marks:[{x:v.tau,y:v.read,from:1}]});}),
    q('third',2,[B],'算主算例第三行',{K:[6,3,9]},
      v=>({first:(.6-.05*v.K)/.6,changes:Ctl.routh(main(v.K)).changes}),
      v=>$t`特征式 0.05s³+0.6s²+s+K，K=${v.K}。求 s¹ 行首项和右半平面根数。`,
      [['第三行首项','first'],['右半平面根数','changes']],
      [['按奇偶幂次正确摘系数',v=>$t`s³ 行 [0.05,1]，s² 行 [0.6,${v.K}]。`],
        ['做交叉差并看首列符号',v=>$t`(0.6×1−0.05×${v.K})/0.6≈${f(v.first)}，随后末行是正 K，变号 ${v.changes} 次。`]],
      '将第三行首项乘 0.6，应恢复交叉差。用图检查右半平面的点数是否相符。','先排系数，后算交叉。','最后除以 0.05。',
      (el,v)=>plane(el,[{points:Ctl.roots(main(v.K)).filter(p=>!p.im),from:0,color:'blue'},
        {points:Ctl.roots(main(v.K)).filter(p=>p.im),from:1,color:'gold'}])),
    q('critical',2,[A,B,C],'临界点用辅助方程',{tau:[.1,.2,.25]},
      v=>{const a=.5*v.tau,b=.5+v.tau,K=b/a,w=1/Math.sqrt(a);return {a,b,K,w,period:2*Math.PI/w};},
      v=>$t`对象为本课定位电机，传感器时间常数 ${v.tau} s。求临界增益、辅助式的振荡角频率和周期。`,
      [['临界增益','K'],['角频率','w','rad/s'],['周期','period','s']],
      [['先用一对行系数找整行零条件',v=>$t`第三行的交叉差为 ${f(v.b)}−${f(v.a)}K，令它为零得 K≈${f(v.K)}。`],
        ['从上一行取辅助式，读出虚根',v=>$t`辅助式为 ${f(v.b)}s²+${f(v.K)}，角频率约 ${f(v.w)} rad/s，周期约 ${f(v.period)} s。`]],
      '将对应虚根代回辅助式应得零；量两次相邻正峰的横向差，应接近所求周期。','临界用辅助式再查根。','把 rad/s 当 Hz。',
      (el,v)=>pstep(el,[{g:sensorPath(.7*v.K,v.tau).sensed,from:-1,color:'mut'},
        {g:sensorPath(v.K,v.tau).sensed,from:0,color:'blue'},{g:sensorPath(1.2*v.K,v.tau).sensed,from:1,color:'red'}])),
    q('zero-pivot',2,[B,C],'首元为零与整行零',{c:[3,4,5]},
      v=>{const d=2*v.c-2, p=Ctl.mul([1,2,v.c],[1,-1,d]);return {d,p,remaining:v.c*d,changes:Ctl.routh(p).changes};},
      v=>$t`四阶多项式系数为 [${v.p.join('，')}]，由 (s²+2s+${v.c})(s²−s+${v.d}) 相乘得到。求 s² 行剩余的非零格与右半平面根数。`,
      [['第二格','remaining'],['右半平面根数','changes']],
      [['先保留首元为零的那一行',v=>$t`该行首格为 0、第二格仍为 ${v.remaining}，因此只用正 ε 替代首元。`],
        ['找后续首列的极限符号',v=>$t`下一首项被 −${v.remaining}/ε 主导，之后末行又正，故 ${v.changes} 次变号。`]],
      '分别求两个二次因子的根；只有带负一次项的因子应给出右半平面的一对根。','先区分零首元与全零行。','把零首元的行整个求导替换。',
      (el,v)=>plane(el,[{points:Ctl.roots([1,2,v.c]),from:0,color:'blue'},{points:Ctl.roots([1,-1,v.d]),from:1,color:'red'}])),
    q('hurwitz',2,[B,C],'用 Hurwitz 复算一档',{K:[8,4,14]},
      v=>{const d2=.6-.05*v.K;return {d2,d3:v.K*d2};},
      v=>$t`主算例 K=${v.K}。求二阶、三阶 Hurwitz 顺序主子式。`,
      [['Δ₂','d2'],['Δ₃','d3']],
      [['先算左上二阶行列式',v=>$t`0.6×1−0.05×${v.K} = ${f(v.d2)}。`],
        ['利用三阶矩阵第三列的两个零',v=>$t`三阶主子式为 K 乘刚求出的二阶结果，得到 ${f(v.d3)}。`]],
      '将三阶结果除以 K 应回到二阶结果；再和劳斯首列第三行的符号比较，应一致。','按顺序取左上主子式。','只看第一阶为正。',
      (el,v)=>plot(el,{xr:[0,16],yr:[-.25,.65],xlabel:'K',ylabel:'二阶主子式',traces:[{points:[[0,.6],[16,-.2]]},
        {points:[[0,0],[16,0]],color:'mut',from:0}],marks:[{x:v.K,y:v.d2,from:1}]})),
    q('bound',3,[A,B,C],'带参数三阶稳定范围',{a:[5,4,6],b:[4,3,2]},
      v=>({lo:0,hi:v.a*v.b,w:Math.sqrt(v.b)}),
      v=>$t`闭环特征式 s³ + ${v.a}s² + ${v.b}s + K。求严格稳定 K 的下界和上界（端点排除）。`,
      [['下界','lo'],['上界','hi']],
      [['先排含未知量的前两行',v=>$t`两行分别为 [1,${v.b}] 与 [${v.a},K]。`],
        ['后两行写成要同号的条件',v=>$t`第三首项分子 ${v.hi}−K，末项 K，故 ${v.lo} < K < ${v.hi}。`],
        ['边界回到原多项式排除',v=>$t`下界有原点根，上界有 ±j${f(v.w)}，都不在严格左半平面。`]],
      '取区间中点，首列应全正；代上下界分别验出原点和纯虚根；再试略高于上界，首列应有变号。','用同号写不等式，端点单独求。','把临界端点算作严格稳定。',
      (el,v)=>pstep(el,[{g:Ctl.tf([v.hi/2],[1,v.a,v.b,v.hi/2]),from:-1,color:'blue'},
        {g:Ctl.tf([v.hi],[1,v.a,v.b,v.hi]),from:0,color:'gold'},
        {g:Ctl.tf([v.hi*1.3],[1,v.a,v.b,v.hi*1.3]),from:2,color:'red'}])),
    q('reclose',3,[A,D],'让不稳定对象接回去',{a:[1,2,.5],g:[2,3,2]},
      v=>({open:v.a,closed:v.a-v.g,dc:v.g/(v.g-v.a)}),
      v=>$t`开环通道 ${v.g}/(s−${v.a})，接单位负反馈。给出两个极点和闭环单位阶跃终值。`,
      [['开环极点','open'],['闭环极点','closed'],['闭环终值','dc']],
      [['先从开环分母读原来会增长的根',v=>$t`令开环分母为零，根为 +${v.open}。`],
        ['再从闭环比较点重写分母',v=>$t`负反馈后常数项增加 ${v.g}，新极点为 ${f(v.closed)}。`],
        ['先确认左半边，再取直流增益',v=>$t`阶跃最终输出是 ${f(v.dc)}。`]],
      '将闭环极点代回闭环分母应为零；将终值代入闭环稳态等式应恢复单位给定。','开环和闭环分别写分母。','用开环不稳直接否定所有闭环。',
      (el,v)=>{
        const time=6, points=Ctl.step(Ctl.tf([v.g],[1,-v.closed]),{end:time,dt:.02});
        return graph(el,i=>i>=2?{xr:[0,time],yr:[0,v.dc*1.12],ylabel:'阶跃输出',traces:[{points},line(time,v.dc,'gold')]}:
          {xr:[-3,3],yr:[-1,1],xlabel:'实部',ylabel:'虚部', equal:true,traces:[{points:[[0,-1],[0,1]],color:'mut',dash:[4,4]}],
            marks:[...(i>=0?[{x:v.open,y:0,color:'red'}]:[]),...(i>=1?[{x:v.closed,y:0,color:'blue'}]:[])]},184);
      }),
    q('zero-row',2,[A,C],'全零行的辅助方程',{w:[2,3,4],a:[1,2,1.5]},
      v=>{const p=Ctl.mul([1,2*v.a,v.a*v.a],[1,0,v.w*v.w]);return {p,axis:2,period:2*Math.PI/v.w};},
      v=>$t`多项式 (s+${v.a})²(s²+${v.w*v.w}) 的劳斯表出现全零行。求辅助式给出的虚轴根数和相应周期。`,
      [['虚根个数','axis'],['周期','period','s']],
      [['分出关于原点对称的因子',v=>$t`全零行对应本例的 s²+${v.w*v.w}，它给出 ${v.axis} 个纯虚根。`],
        ['把两个虚根对应到同一种振荡',v=>$t`角速度 ${v.w} rad/s，周期为 ${f(v.period)} s。`]],
      '把虚根代回辅助式和原式，均应得到零；再检查负实重根没有跑到虚轴。','读辅助式，不把全正误认成渐近稳定。','替换之后忽略虚根。',
      (el,v)=>plane(el,[{points:[{re:-v.a,im:0}],from:0,color:'blue'},
        {points:[{re:0,im:v.w},{re:0,im:-v.w}],from:1,color:'red'}]))
  ]);
})();
