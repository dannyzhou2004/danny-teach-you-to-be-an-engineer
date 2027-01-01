(() => {
  const { values, worked: { numeric:q, choose, plot, line, f } } = ControlLesson;
  const A='电机转矩平衡', B='时间常数辨识', C='转速积分成转角', D='工作点线性化';
  const curve = (el,end,traces,marks=[],ylabel='转速 / (rad/s)') => plot(el,{xr:[0,end],ylabel,traces,marks});
  const first = (t,y,tau,x=0) => Ctl.firstOrder(x,y,tau,t);
  const fraction = 1-Math.exp(-1);
  function timeFig(el, v) {
    const end=4*v.tau;
    return curve(el,end,[{points:values(end,t=>first(t,v.end,v.tau,v.start))},line(end,v.end,'mut',0),line(end,v.read,'gold',1)],
      [{x:v.tau,y:v.read,from:1},{x:v.t95,y:v.start+0.95*(v.end-v.start),color:'red',from:2}]);
  }
  function dragFig(el,v) {
    const min=v.x0*0.55,max=v.x0*1.55, actual=x=>(x/v.x0)**2, tangent=x=>1+2*(x-v.x0)/v.x0;
    const points=values(max-min,t=>actual(t+min)).map(([t,y])=>[t+min,y]);
    const bounds=v.lo ? [{x:v.lo,y:actual(v.lo),from:1},{x:v.hi,y:actual(v.hi),from:2}] :
      [{x:v.x,y:actual(v.x),from:1},{x:v.x,y:tangent(v.x),color:'red',from:1}];
    return plot(el,{xr:[min,max],xlabel:'车速 / (km/h)',ylabel:'归一阻力',traces:[
      {points},{points:[[min,tangent(min)],[max,tangent(max)]],color:'red',from:0}],marks:bounds});
  }
  Drill.add('ch2',[
    q('net',1,[A],'求轴上净转矩',{u:[6,8,7],b:[2,2,4],J:[2,3,1.5]},
      v=>({net:v.u-v.b,a:(v.u-v.b)/v.J}),
      v=>$t`驱动转矩 ${v.u} N·m，反向摩擦 ${v.b} N·m，惯量 ${v.J} kg·m²。求净转矩和加速度。`,
      [['净转矩','net','N·m'],['加速度','a','rad/s²']],
      [['先统一方向，判定净转矩的符号',v=>$t`沿驱动取正，净转矩为 ${v.u} − ${v.b} = ${v.net} N·m。`],
        ['再除以惯量，把转矩换成斜率',v=>$t`${v.net} / ${v.J} = ${f(v.a)} rad/s²。`]],
      '把所得加速度乘惯量，再加回反向摩擦的大小，应恢复驱动转矩。','先画方向，再写平衡。','把反向摩擦加到正向驱动上。',
      (el,v)=>curve(el,2,[line(2,v.u,'blue',-1),line(2,-v.b,'red',0),line(2,v.net,'gold',1)],
        [{x:1,y:v.net,from:1}],'转矩 / (N·m)')),
    choose('heavy',1,[A,B],'只改惯量','同样驱动和摩擦，只把惯量加倍。末速会变吗？',
      ['末速减半','末速不变','末速加倍'],1,['只有起步斜率减半。','长期平衡只剩驱动与摩擦。','增加惯量并不会增加驱动力。'],
      [['先看起步','静止时摩擦项为零，同样转矩除以更大惯量，斜率更小。'],['再看停止加速后的条件','加速度为零，惯量从平衡式消去，末速不变。']],
      '分别令起始转速与最终加速度为零，应在两条式子中只看到起点斜率受惯量影响。','起点、终点分别算。','把到得慢当作终速低。'),
    q('angle',1,[C],'读恒速段的角度',{rate:[2,1.5,4],end:[3,2,1.5],start:[1,2,0.5]},
      v=>({travel:v.rate*v.end,finish:v.start+v.rate*v.end}),
      v=>$t`指针以 ${v.rate} rad/s 转 ${v.end} s，起始角 ${v.start} rad。求转角增量和末角。`,
      [['增量','travel','rad'],['末角','finish','rad']],
      [['积速度求这一段的增量',v=>$t`恒速对应矩形面积 ${v.rate} × ${v.end} = ${v.travel} rad。`],
        ['保留已经走到的初始角',v=>$t`加回 ${v.start} rad，末角为 ${v.finish} rad。`]],
      '末角减去初角，再除以这段时间，应得到题给的恒定速度。','先积增量，再加初值。','漏掉起始角。',
      (el,v)=>curve(el,v.end,[{points:[[0,v.start]],color:'gold'},{points:[[0,v.start],[v.end,v.finish]],from:0}],
        [{x:v.end,y:v.finish,from:1}],'转角 / rad')),
    q('tau-read',2,[B],'从非零起点认时间常数',{start:[2,1,1.5],end:[6,3,4],t:[0.75,0.4,1.2]},
      v=>({read:v.start+(v.end-v.start)*fraction,tau:v.t,t95:-v.t*Math.log(0.05)}),
      v=>$t`速度由 ${v.start} 到 ${v.end} rad/s，${v.t} s 时首次到总变化的 <b>63.2%</b>（约 ${f(v.read)} rad/s）。求时间常数与达到 95% 的时间。`,
      [['时间常数','tau','s'],['95% 时间','t95','s']],
      [['取相对起点的变化以读时间常数',v=>$t`从 ${v.start} 上升到 ${f(v.read)} 是总变化的约 63.2%，所以 τ = ${v.tau} s。`],
        ['用剩余 5% 反求稍后的时刻',v=>$t`剩余比例为 e^{−t/τ}，故 t_{95} = −τ ln(0.05) ≈ ${f(v.t95)} s。`]],
      '把两段时间分别代回指数，剩余比例应约为 36.8% 和 5%。','从总变化按比例找交点。','直接取终值的 63.2%。',timeFig),
    q('drag',2,[D],'工作点离得远了多少',{x0:[60,50,80],x:[80,40,100]},
      v=>{const y=(v.x/v.x0)**2,a=1+2*(v.x-v.x0)/v.x0;return {y,a,error:100*(y-a)/y};},
      v=>$t`在 ${v.x0} km/h 用切线逼近平方阻力。求 ${v.x} km/h 时的归一化真实阻力、切线值及相对误差。`,
      [['真实阻力','y'],['切线值','a'],['误差','error','%']],
      [['分别代入原模型和工作点切线',v=>$t`速度比平方得 ${f(v.y)}；工作点值加斜率修正得 ${f(v.a)}。`],
        ['用真实值归一化相差的量',v=>$t`从真实值扣切线，再除以真实值，得到 ${f(v.error)}%。`]],
      '再用速度偏差除以实际速度后平方，应得到同一相对误差。','先分出曲线与切线，再定误差分母。','把近似值当真值。',dragFig),
    q('faster',2,[A,B],'同一飞轮换摩擦',{u:[2,3,4],J:[0.8,1.5,2],old:[2,1,2],b:[4,3,4]},
      v=>({before:v.u/v.old,end:v.u/v.b,tau:v.J/v.b,a:v.u/v.J}),
      v=>$t`恒转矩 ${v.u}、惯量 ${v.J}，摩擦系数由 ${v.old} 改成 ${v.b}。求调整后末速、时间常数和起步斜率。`,
      [['末速','end','rad/s'],['时间常数','tau','s'],['起步斜率','a','rad/s²']],
      [['取加速度为零，先看最终平衡',v=>$t`驱动 ${v.u} 除以新摩擦系数 ${v.b}，末速为 ${f(v.end)} rad/s。`],
        ['再分开动态快慢和瞬时斜率',v=>$t`惯量除以新摩擦系数得 ${f(v.tau)} s。静止时无黏性摩擦，驱动除以惯量得 ${f(v.a)} rad/s²。`]],
      '把新末速乘新摩擦系数，应得到驱动；把起步斜率乘惯量，也应得到同一驱动。','分别用起点条件和终点条件。','认为摩擦变大，零速时也必然拖慢斜率。',
      (el,v)=>{const end=4*Math.max(v.tau,v.J/v.old);return curve(el,end,[{points:values(end,t=>first(t,v.before,v.J/v.old))},
        {points:values(end,t=>first(t,v.end,v.tau)),color:'red',from:0},line(end,v.end,'gold')],
        [{x:v.tau,y:v.end*fraction,from:1}]);}),
    q('position-channel',2,[A,C],'把速度通道积成角度通道',{tau:[0.5,1,0.25],terminal:[1,2,4],time:[1,2,0.5]},
      v=>({speed:v.terminal*(1-Math.exp(-v.time/v.tau)),angle:v.terminal*(v.time+v.tau*Math.expm1(-v.time/v.tau))}),
      v=>$t`单位输入下的速度通道末速 ${v.terminal} rad/s，时间常数 ${v.tau} s。零初速、零初角，求 ${v.time} s 时的速度和角度。`,
      [['速度','speed','rad/s'],['转角','angle','rad']],
      [['先写速度的指数上升',v=>$t`用终速 ${v.terminal} 乘已完成比例，指定时刻读到 ${f(v.speed)} rad/s。`],
        ['用速度的面积得到角度',v=>$t`对于零初角，角度通道多除一个 s；等价地积速度曲线，得到 ${f(v.angle)} rad。`]],
      '转角除以用时得到平均转速，应比该时刻的瞬时速度小。','先写速度，再从零累积。','末速乘全段时长。',
      (el,v)=>{const end=2*v.time;return curve(el,end,[{points:values(end,t=>first(t,v.terminal,v.tau))},
        {points:values(v.time,t=>first(t,v.terminal,v.tau)),color:'gold',from:0}],
        [{x:v.time,y:v.speed,from:1}]);}),
    q('identify',3,[A,B,C],'用两个读数恢复电机参数',{end:[2,1,4],voltage:[1,2,2],time:[0.4,0.5,0.25]},
      v=>({B:v.voltage/v.end,J:v.voltage*v.time/v.end,angle:v.end*v.time/Math.E,read:v.end*fraction}),
      v=>$t`电机接 ${v.voltage} V，转矩换算系数 1，末速 ${v.end} rad/s，${v.time} s 到总变化的 63.2%。求 B、J 和该时刻转角。`,
      [['摩擦系数','B'],['惯量','J'],['转角','angle','rad']],
      [['先用末速消去加速度',v=>$t`驱动 ${v.voltage} 除以末速 ${v.end}，摩擦系数 B = ${f(v.B)}。`],
        ['用比例点找时间常数',v=>$t`τ = ${v.time} s，所以 J = Bτ = ${f(v.J)}。`],
        ['积转速而非用末速乘全段时间',v=>$t`从零积分到一个时间常数，面积为末速乘 τ 再除以 e，得到 ${f(v.angle)} rad。`]],
      '把结果代回原方程：末速乘 B 应等于驱动，J/B 应等于题给的比例点时间。','末值定静态，比例点定动态，再求积分。','用末速代替整段速度。',
      (el,v)=>curve(el,4*v.time,[{points:values(4*v.time,t=>first(t,v.end,v.time))},line(4*v.time,v.end,'mut',0),
        line(4*v.time,v.read,'gold',1),{points:values(v.time,t=>first(t,v.end,v.time)),color:'red',from:2}],
        [{x:v.time,y:v.read,from:1}])),
    q('operating',3,[D],'从公差求切线有效区间',{x0:[60,50,72],p:[4,1,4]},
      v=>{const h=Math.sqrt(v.p/100);return {h,lo:v.x0/(1+h),hi:v.x0/(1-h)};},
      v=>$t`在 ${v.x0} km/h 作空气阻力切线，要求以真实阻力作分母的相对误差不超过 ${v.p}%。求允许速度上下界。`,
      [['下界','lo','km/h'],['上界','hi','km/h']],
      [['先把误差改写成速度差的平方',v=>$t`平方余项除以真值后，条件为速度相对差的绝对值不超过 ${f(v.h)}。`],
        ['先对低速侧求界',v=>$t`工作点减实际速度，小于等于 ${f(v.h)} 倍实际速度，低端为 ${f(v.lo)} km/h。`],
        ['再对高速侧求界',v=>$t`实际速度减工作点，同样受限，高端为 ${f(v.hi)} km/h。`]],
      '把两个边界速度各代回原曲线和切线，所得相对误差都应正好等于题给公差。','先写真分母，再分左右两种。','用工作点作误差分母。',dragFig),
    q('time-scale',2,[B],'换幅度不换时间常数',{tau:[0.5,0.7,1.2],low:[1,2,1.5],gain:[2,3,2]},
      v=>({end:v.low*v.gain,t95:-v.tau*Math.log(0.05),level:0.95*v.low*v.gain}),
      v=>$t`一阶对象零初值，τ 为 ${v.tau} s，原平台 ${v.low}。同一线性区内将阶跃乘 ${v.gain}，求新平台、新 95% 读数与所需时间。`,
      [['平台','end'],['95% 读数','level'],['95% 时间','t95','s']],
      [['先按线性关系更新平台',v=>$t`幅度乘 ${v.gain}，平台变为 ${f(v.end)}，其中 95% 是 ${f(v.level)}。`],
        ['再用同一个衰减比例求时间',v=>$t`留下 5% 对应 −τ ln(0.05)，得到 ${f(v.t95)} s。`]],
      '将新曲线除以倍数或归一到各自末值，两条曲线应在同一时刻穿过 95%。','幅度与比例时间分开算。','把输入倍数乘进时间常数。',
      (el,v)=>curve(el,4*v.tau,[{points:values(4*v.tau,t=>first(t,v.low,v.tau))},
        {points:values(4*v.tau,t=>first(t,v.end,v.tau)),color:'red',from:0},line(4*v.tau,v.level,'gold')],
        [{x:v.t95,y:v.level,from:1}]))
  ]);
})();
