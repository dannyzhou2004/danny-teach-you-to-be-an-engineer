(() => {
  const { values, worked: { numeric:q, choose, plot, line, f } } = ControlLesson;
  const A='一阶与二阶参数', B='阶跃响应指标', C='增益与极点位置', D='主导极点和近似';
  const end=9, dt=0.005, motor=K=>Ctl.feedback(Ctl.series(Ctl.gain(K),Ctl.motor()));
  const sample=K=>Ctl.step(motor(K),{end,dt});
  const metrics=(points,band=0.02)=>Ctl.responseMetrics(points,1,band);
  const mark=(x,y,from=1,color='red')=>({x,y,from,color});
  function settling(el,v) {
    const points=sample(v.K), m=metrics(points,v.band/100);
    return plot(el,{xr:[0,end],ylabel:'转角 / rad',traces:[{points},line(end,1,'mut',0),line(end,m.lower,'gold',0),line(end,m.upper,'gold',0)],
      marks:[mark(m.peak[0],m.peak[1],1),mark(v.measured,Math.abs(m.lower-ControlLesson.at(points,v.measured))<1e-4?m.lower:m.upper,1)]});
  }
  Drill.add('ch6',[
    q('one',1,[A],'一阶百分比读数',{end:[2,4,1.5],tau:[.4,1,.6]},
      v=>({y:v.end*(1-Math.exp(-1)),remaining:v.end*Math.exp(-1)}),
      v=>$t`一阶阶跃从零到 ${v.end}，时间常数 ${v.tau} s。求一个时间常数时的输出和还差多少。`,
      [['输出','y'],['余差','remaining']],
      [['取一个时间常数的完成比例',v=>$t`总变化 ${v.end} 乘约 63.2%，得到输出 ${f(v.y)}。`],
        ['再用平台减当前量',v=>$t`余差 ${f(v.remaining)}，约占总变化的 36.8%。`]],
      '把输出和余差相加 应回到题给的平台；把余差除以平台，应接近 0.368。','先找全段变化，再套比例。','把 63.2% 当输出量。',
      (el,v)=>{const t=4*v.tau;return plot(el,{xr:[0,t],traces:[{points:values(t,s=>Ctl.firstOrder(0,v.end,v.tau,s))},
        line(t,v.y,'gold',0),line(t,v.end,'mut',1)],marks:[mark(v.tau,v.y,1)]});}),
    q('rise',1,[B],'用两个时刻读上升时间',{K:[1,2,4]},
      v=>{const m=metrics(sample(v.K));return {t10:m.t10,t90:m.t90,rise:m.rise};},
      v=>$t`定位电机 K=${v.K}。图中可读取 10% 时刻 ${f(v.t10)} s、90% 时刻 ${f(v.t90)} s；求上升时间。`,
      [['上升时间','rise','s']],
      [['先找第一次通过两个高度的时刻',v=>$t`由图分别读到 ${f(v.t10)} s 与 ${f(v.t90)} s。`],
        ['只量两个读数之间的间隔',v=>$t`后一个时刻减前一个，得到 ${f(v.rise)} s。`]],
      '把所得上升时间加到 10% 时刻，应回到 90% 时刻。','先说明 10%–90% 口径。','从零时刻直接计到 90%。',
      (el,v)=>plot(el,{xr:[0,5],traces:[{points:sample(v.K)},line(5,.1,'mut',0),line(5,.9,'gold',1)],
        marks:[mark(v.t10,.1,0),mark(v.t90,.9,1)]})),
    choose('settle',1,[B],'首次进带还是最后进带','曲线进带后又离开，再次进入后始终留在里面。哪一次才决定调节时间？',
      ['第一次','两次取平均','最后一次'],2,['还会出带。','调节时间有具体时刻。','后续一直满足带宽条件。'],
      [['明确从什么时候起要持续满足条件','第一次进带之后还有一段在带外。'],['沿时间查最后一次进带','只有第二次进入之后没有再次出带。']],
      '从选出的时刻沿曲线往右检查，应找不到任何带外读数。','以最后一次进带为准。','只看第一个交点。'),
    q('triangle',2,[A,C],'由极点读三角形',{a:[3,5,8],b:[4,12,15]},
      v=>({wn:Math.hypot(v.a,v.b),z:v.a/Math.hypot(v.a,v.b)}),
      v=>$t`极点为 −${v.a} ± j${v.b}，求自然角频率与阻尼比。`,
      [['自然角频率','wn','rad/s'],['阻尼比','z']],
      [['找原点到极点的距离，先算斜边',v=>$t`直角边 ${v.a}、${v.b}，所以距离为 ${v.wn} rad/s。`],
        ['用向左的投影除以斜边',v=>$t`阻尼比约为 ${v.a}/${v.wn} = ${f(v.z)}。`]],
      '把自然频率乘阻尼比，应等于实部绝对值。','距离与投影分别读。','用虚部代替距离。',
      (el,v)=>plot(el,{xr:[-v.wn-1,1],yr:[-1,v.b+2],xlabel:'实部',ylabel:'虚部', equal:true,traces:[
        {points:[[0,0],[-v.a,v.b]]},{points:[[0,0],[-v.a,0],[-v.a,v.b]],color:'gold',from:0}],
        marks:[mark(-v.a,v.b,-1),mark(-v.a,0,1,'blue')]})),
    q('first-peak',2,[B,C],'由极点算第一峰',{K:[2,1,4]},
      v=>{const w=Math.sqrt(2*v.K-1),t=Math.PI/w;return {w,t,os:100*Math.exp(-t),y:1+Math.exp(-t)};},
      v=>$t`这台标准二阶电机只用比例 K=${v.K}。求第一峰时刻和单位阶跃超调百分比。`,
      [['峰时','t','s'],['超调','os','%']],
      [['先用分母算半圈时间',v=>$t`虚部绝对值 ${f(v.w)} rad/s，从起点转半圈要 ${f(v.t)} s。`],
        ['再用衰减率求峰到平台的差',v=>$t`实部为 −1，第一峰为 ${f(v.y)}；换成百分比是 ${f(v.os)}%。`]],
      '把峰时代回标准二阶响应，应得到所求峰高；向前、向后略取时间，读数应都更小。','用虚部定峰时，用包络算峰差。','用一整圈作首峰时刻。',
      (el,v)=>plot(el,{xr:[0,6],traces:[{points:sample(v.K)},line(6,1,'mut',0),line(6,v.y,'gold',1)],
        marks:[mark(v.t,v.y,1)]})),
    q('tolerance',2,[B,D],'量近似的误差',{K:[4,2,1],band:[2,5,2]},
      v=>{const measured=metrics(sample(v.K),v.band/100).settled,estimate=v.band===2?4:3;return {measured,estimate,diff:estimate-measured};},
      v=>$t`K=${v.K}，用 ${v.band}% 带，最后进带读作 ${f(v.measured)} s。求包络近似及近似减实测。`,
      [['近似','estimate','s'],['差','diff','s']],
      [['先按公差选便算式的分子',v=>$t`此档衰减率是 1 s⁻¹，${v.band}% 带对应近似 ${v.estimate} s。`],
        ['与同一公差下的实际读数相减',v=>$t`${v.estimate} − ${f(v.measured)} = ${f(v.diff)} s。`]],
      '把所求差加回实测时间，应恢复估计；若差为负，近似比曲线读数短。','统一公差，再作差。','把估计当准确时刻。',settling),
    q('dominance',2,[D],'评估附加极点',{tau:[0.02,0.03,0.05],allowed:[5,4,8]},
      v=>{const a=sample(4),b=Ctl.step(Ctl.series(motor(4),Ctl.tf([1],[v.tau,1])),{end,dt});
        const gap=b.reduce((g,p,i)=>Math.max(g,100*Math.abs(p[1]-a[i][1])),0);
        return {gap,flag:Number(gap<=v.allowed),pole:-1/v.tau};},
      v=>$t`K=4 的原二阶对象多串一个时间常数 ${v.tau} s 的环节，图上可实测最大差 ${f(v.gap)}%。求新增极点；按 ${v.allowed}% 公差填是否可省（1 可，0 不可）。`,
      [['新增极点','pole'],['是否可省','flag']],
      [['由一阶分母读新增极点',v=>$t`由负的时间常数倒数，得到 ${f(v.pole)}。`],
        ['按整个轨迹的最大差验收',v=>$t`实差 ${f(v.gap)}%，公差 ${v.allowed}%，可省判定为 ${v.flag}。`]],
      '用同一输入重画有、无附加环节的曲线，逐点相减，最大绝对差除以总变化后应得到题中读值。','先选输出和公差，再量全程。','只比较平台。',
      (el,v)=>{
        const a=sample(4),b=Ctl.step(Ctl.series(motor(4),Ctl.tf([1],[v.tau,1])),{end,dt});
        const idx=b.reduce((best,p,i)=>Math.abs(p[1]-a[i][1])>Math.abs(b[best][1]-a[best][1])?i:best,0);
        return plot(el,{xr:[0,6],traces:[{points:a},{points:b,color:'red',from:0}],
          marks:[mark(a[idx][0],a[idx][1],1,'blue'),mark(b[idx][0],b[idx][1],1)]});
      }),
    q('tradeoff',3,[B,C,D],'选一个满足双指标的增益',{peak:[5,20,35],time:[4,4.15,3.95]},
      v=>{const all=[1,2,4].map(K=>({K,...metrics(sample(K))}));
        const accepted=all.filter(m=>m.overshoot<=v.peak&&m.settled<=v.time);
        return {all,eligible:accepted.length,K:accepted[0]?.K??0};},
      v=>$t`候选 K 为 1、2、4。超调不超过 ${v.peak}%，2% 实测调节时间不超过 ${v.time} s。求合格档数及最小合格 K（无则填 0）。`,
      [['合格档数','eligible'],['最小合格增益','K']],
      [['先按超调筛，再进入时间比较',v=>$t`三档超调为 ${v.all.map(m=>f(m.overshoot,1)).join('、')}%，只有不超过 ${v.peak}% 的档位先保留。`],
        ['用实际曲线查最后进带时刻',v=>$t`三档实测依次约 ${v.all.map(m=>f(m.settled,2)).join('、')} s，再比上限 ${v.time} s。`],
        ['取两个条件的交集，读最小档位',v=>$t`合格 ${v.eligible} 档；按题目口径，填写最小增益 ${v.K}。`]],
      '逐一代回合格档位的两条不等式；对每个剔除的档，至少有一条应失败。','用已指定公差作真实进带读数，再取交集。','拿包络近似代替实测。',
      (el,v)=>plot(el,{xr:[0,end],traces:[{points:sample(1)},{points:sample(2),color:'gold'},{points:sample(4),color:'red'},
        line(end,1+v.peak/100,'mut',0),{points:[[v.time,.8],[v.time,1.38]],color:'ink',dash:[4,4],from:1}],
        marks:v.all.map(m=>mark(m.settled,ControlLesson.at(sample(m.K),m.settled),2))})),
    q('recover',3,[A,B,C],'由超调与进带时间反求增益',{seed:[2,1,4]},
      v=>{const m=metrics(sample(v.seed)), ratio=100*Math.exp(-Math.PI/Math.sqrt(2*v.seed-1));
        const first=-Math.log(ratio/100), w=Math.PI/first;return {ratio,ts:m.settled,first,w,K:(w*w+1)/2};},
      v=>$t`电机族中实部固定 −1，测得超调约 ${f(v.ratio,2)}%，2% 进带约 ${f(v.ts,2)} s。求首峰时刻和 K。`,
      [['首峰时刻','first','s'],['增益','K']],
      [['先用超调反解指数的时间',v=>$t`把百分比还原成比例，再取负对数，得峰时 ${f(v.first)} s。`],
        ['由半圈时间求虚部并反推增益',v=>$t`π 除以峰时得 ${f(v.w)} rad/s，令其平方为 2K−1，解得 K=${f(v.K)}。`],
        ['把反解的档位返回响应核对',v=>$t`按该档实际最后进带约 ${f(v.ts,2)} s。加大 K 会缩短首峰时间，并增加超调。`]],
      '把所求 K 代回极点式和超调式，应恢复原峰值；再次量最后进带，应回到题给时间。','用峰差反推峰时，再用模型族关系解 K。','用固定的包络估计单独反求 K。',
      (el,v)=>plot(el,{xr:[0,7],traces:[{points:sample(v.K)},line(7,1+v.ratio/100,'gold',0),
        {points:[[v.first,0],[v.first,1+v.ratio/100]],color:'mut',dash:[4,4],from:1},line(7,1.02,'mut',2),line(7,.98,'mut',2)],
        marks:[mark(v.first,1+v.ratio/100,0),mark(v.ts,ControlLesson.at(sample(v.K),v.ts),2)]})),
    q('percent',2,[B],'用实际阶跃幅度归一',{start:[2,1,4],end:[6,5,8],peak:[7,7,9]},
      v=>({delta:v.end-v.start,over:100*(v.peak-v.end)/(v.end-v.start)}),
      v=>$t`输出起于 ${v.start}，稳态 ${v.end}，最高 ${v.peak}。求输出净变化和超调百分比。`,
      [['净变化','delta'],['超调','over','%']],
      [['先扣稳态找峰差',v=>$t`超过稳态的量为 ${v.peak-v.end}。`],
        ['用稳态减起点作为尺度',v=>$t`净变化 ${v.delta}，超调是 ${f(v.over)}%。`]],
      '用超调比例乘净变化，再加稳态，应恢复原峰值。','读起点、平台和峰值。','用平台值直接作超调的分母。')
  ]);
})();
