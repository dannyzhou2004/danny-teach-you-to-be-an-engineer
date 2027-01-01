/* 控制实验台：从同一个模型生成回路、波形、极点和任务读数。 */
const ControlBench=((C)=>{
  const PI=Math.PI,tf=.02,balanceK=C.balanceGain();
  const base={object:'motor',controller:'P',T:0,late:false,tau:.5,delay:5,kp:4,ki:2,kd:1,lead:.5,
    limit:false,cap:1,anti:false,load:0,target:1};
  const sat=(x,L)=>Math.max(-L,Math.min(L,x));
  const combine=(a,b)=>({re:a.re+b.re,im:a.im+b.im});
  const multiply=(a,b)=>({re:a.re*b.re-a.im*b.im,im:a.re*b.im+a.im*b.re});
  const polar=a=>({...a,mag:Math.hypot(a.re,a.im),phase:Math.atan2(a.im,a.re)});
  const scale=(a,k)=>({re:a.re*k,im:a.im*k});
  function controller(o){
    const T=o.T,k=o.kp,i=['PI','PID','smith'].includes(o.controller)?o.ki:0,
      d=o.controller==='PID'?o.kd:0, L=o.lead;
    if(o.controller==='lead')return T?C.tf([k*(T+L),-k*L],[T+L/3,-L/3]):C.tf([k*L,k],[L/3,1]);
    let g=C.gain(k);
    if(i>0)g=C.parallel(g,T?C.tf([i*T,0],[1,-1]):C.tf([i],[1,0]));
    if(d>0)g=C.parallel(g,T?C.tf([d,-d],[tf+T,-tf]):C.tf([d,0],[tf,1]));
    return g;
  }
  function heatPlant(T,L){
    const a=Math.exp(-T/20),d=Math.floor(L/T+1e-10),r=Math.max(0,L-d*T),c=Math.exp(-(T-r)/20);
    const den=[1,-a,...Array(d).fill(0)];
    return r<1e-9?C.tf([1-a],den):C.tf([1-c,c-a],[...den,0]);
  }
  function smithPlant(T,L){
    const entries=[heatPlant(T,0),heatPlant(T,L),heatPlant(T,5)],n=Math.max(...entries.map(p=>p.den.length));
    const num=entries.map((p,j)=>p.num.map(x=>j===2?-x:x).concat(Array(n-p.den.length).fill(0))).reduce(C.add);
    const den=[...entries[0].den,...Array(n-2).fill(0)];
    while(den.at(-1)===0&&Math.abs(num.at(-1))<1e-14&&num.length>1){den.pop();num.pop();}
    return C.tf(num,den);
  }
  function balanceLoop(T,late){
    const empty=[0,0,0,0];
    const open=T?C.balanceSample(T,empty,late):C.balancePoly(empty);
    const closed=T?C.balanceSample(T,balanceK,late):C.balancePoly(balanceK);
    return {transfer:C.tf(C.add(closed,open.map(x=>-x)),open),closed};
  }
  function shape(o){
    const {object,T,late}=o;
    if(object==='balance'){
      const {transfer,closed}=balanceLoop(T,late);
      return {at:(x,y)=>C.evalAt(transfer,x,y),closed,openUnstable:true};
    }
    const c=controller(o),smith=o.controller==='smith';
    if(object==='heat'&&!T){
      const h=C.tf([1],[20,1]);
      return {at(x,y){
        const measured=C.evalAt(h,x,y,o.delay);
        const estimate=combine(C.evalAt(h,x,y),scale(C.evalAt(h,x,y,5),-1));
        return polar(multiply(C.evalAt(c,x,y),smith?combine(measured,estimate):measured));
      },integral:o.ki>0&&['PI','PID','smith'].includes(o.controller)};
    }
    const p=object==='heat'?(smith?smithPlant(T,o.delay):heatPlant(T,o.delay)):
      T?C.motorDiscrete(T,o.tau):C.tf([1],[o.tau,1,0]);
    const l=C.series(c,T&&late?C.tf(p.num,[...p.den,0]):p);
    return {at:(x,y)=>C.evalAt(l,x,y),closed:C.feedback(l).den};
  }
  function responseData(o,model){
    const low=o.object==='heat'?.001:.04, high=o.T?PI/o.T:o.object==='heat'?3:65;
    const axis=w=>polar(o.T?model.at(Math.cos(w*o.T),Math.sin(w*o.T)):model.at(0,w));
    let old;
    const turn=(p,b)=>p+2*PI*Math.round((b-p)/(2*PI));
    const point=(w,anchor)=>{
      const p=axis(w),rad=anchor==null?p.phase:turn(p.phase,anchor);
      return {w,base:rad,db:C.db(p.mag),phase:rad*180/PI,mag:p.mag};
    };
    const curve=C.logGrid(low,high,280).map(w=>{const p=point(w,old);old=p.base;return p;});
    const marks=[];
    function crossings(key,targets){
      const out=[];
      for(let j=1;j<curve.length;j++){
        const a=curve[j-1],b=curve[j];
        const from=a[key],to=b[key];
        for(const target of targets)if((from-target)*(to-target)<=0&&from!==to&&from!==target){
          let l=a.w,h=b.w;
          for(let k=0;k<23;k++){
            const mid=Math.sqrt(l*h);
            if((point(mid,a.base)[key]-target)*(from-target)>0)l=mid;else h=mid;
          }
          out.push(point(Math.sqrt(l*h),a.base));
        }
      }
      return out;
    }
    const amp=crossings('db',[0]),phase=crossings('phase',Array.from({length:36},(_,i)=>180-360*i));
    const wrapAngle=z=>180+z.phase-360*Math.round((z.phase+180)/360);
    const gm=phase.sort((a,b)=>Math.abs(a.db)-Math.abs(b.db));
    const gainPick=amp.reduce((p,x)=>!p||Math.abs(wrapAngle(x))<Math.abs(wrapAngle(p))?x:p,null);
    const phasePick=gm[0]||null;
    if(gainPick)marks.push({w:gainPick.w,color:'gold'});
    if(phasePick)marks.push({w:phasePick.w,color:'red'});
    return {curve,xr:[low,high],marks,levels:{db:0,phase:-180},
      pm:gainPick?wrapAngle(gainPick):null,gm:phasePick?1/phasePick.mag:null,nGain:amp.length,nPhase:phase.length};
  }

  /* Exact-delay Nyquist count on the right half plane. The high arc is inside unit gain. */
  function delayStable(o,model){
    const eps=1e-5,hi=Math.max(4,4*(o.kp+o.ki+o.kd/tf)/20),samples=C.logGrid(eps,hi,620);
    let sum=0,last=null,distance=Infinity,previous=null;
    const visit=(x,y)=>{
      const q=model.at(x,y),re=q.re+1,im=q.im,r=Math.atan2(im,re);
      if(last!=null)sum+=Math.atan2(Math.sin(r-last),Math.cos(r-last));
      if(previous){
        const [u,v]=previous, dx=re-u,dy=im-v,L=dx*dx+dy*dy;
        const part=L?Math.max(0,Math.min(1,-(u*dx+v*dy)/L)):0;
        distance=Math.min(distance,Math.hypot(u+part*dx,v+part*dy));
      }
      last=r;previous=[re,im];
    };
    samples.slice().reverse().forEach(w=>visit(0,-w));
    if(model.integral){for(let j=0;j<=32;j++){const a=(j/32-.5)*PI;visit(eps*Math.cos(a),eps*Math.sin(a));}}
    else visit(0,0);
    samples.forEach(w=>visit(0,w));
    for(let j=0;j<=48;j++){const a=(.5-j/48)*PI;visit(hi*Math.cos(a),hi*Math.sin(a));}
    return distance<.002?'临界附近':Math.round(sum/(2*PI))===0?'稳定':'不稳定';
  }
  function motorBench(o){
    const end=20,time=o.T||.005,limit=o.limit?o.cap:Infinity,loadTime=5,target=o.target;
    let memory={y:0,d:0,I:0},filtered=0,prior=0;
    const rows=[],points=[[0,0]];
    let state={y:0,v:0};
    for(let k=0;k*time<end-1e-10;k++){
      const t=k*time,y=state.y;
      const e=target-y;
      let raw;
      if(o.controller==='lead'){
        const s=o.lead/3;
        filtered=(s*filtered+time*e)/(s+time);
        raw=o.kp*(3*e-2*filtered);
      }else{
        memory=C.digitalPidStep(memory,y,target,time,{kp:o.kp,ki:o.controller==='P'?0:o.ki,kd:o.controller==='PID'?o.kd:0,tf,limit,anti:o.anti&&o.limit});
        raw=memory.u;
      }
      const applied=o.T&&o.late?prior:sat(raw,limit);prior=sat(raw,limit);
      rows.push({t,y,e,u:applied,raw,r:target,sense:y});
      const stop=Math.min(end,(k+1)*time), cuts=t<loadTime&&loadTime<stop&&o.load?[loadTime,stop]:[stop];
      let start=t;
      for(const finish of cuts){
        const span=finish-start,u=applied+(start>=loadTime-1e-10?o.load:0), n=Math.ceil(span/.015);
        const ratio=-u/(state.v-u), root=ratio>0&&ratio<1?-o.tau*Math.log(ratio):Infinity;
        const offsets=Array.from({length:n},(_,j)=>span*(j+1)/n);
        if(root<span){offsets.push(root);offsets.sort((a,b)=>a-b);}
        for(const h of offsets)points.push([start+h,C.motorHold(state,u,h,o.tau).y]);
        state=C.motorHold(state,u,span,o.tau);start=finish;
      }
    }
    const holds=rows.map(x=>[x.t,x.u]);holds.push([end,rows.at(-1).u]);
    return {points,rows,holds,end,loadTime};
  }
  function heatBench(o){
    const end=150,loadTime=65;
    const out=C.heatRun({mode:o.controller==='smith'?'smith':o.controller==='lead'?'lead':'pi',leadTime:o.lead,
      dt:.05,T:o.T,end,delay:o.delay,load:o.load,loadTime,kp:o.kp,ki:['PI','PID','smith'].includes(o.controller)?o.ki:0,
      kd:o.controller==='PID'?o.kd:0,tf,limit:o.limit?o.cap:Infinity,anti:o.anti,late:o.late});
    return {points:out.points,rows:out.history,end,loadTime,holds:out.holds,...(out.stopped?{stopped:true}:{})};
  }
  function balanceBench(o){
    const end=14, loadTime=5, r=C.balanceRun({T:o.T,late:o.late,angle:5,end,
      limit:o.limit?o.cap:Infinity,target:.16,push:o.load,pushAt:loadTime});
    return {points:r.frames.map(q=>[q.t,q.s[2]]),rows:r.frames.map(q=>({t:q.t,y:q.s[2],u:q.u,theta:q.s[0]*180/PI,r:q.ref,sense:q.s[2]})),
      holds:r.frames.map(q=>[q.t,q.u]),end,loadTime,fallen:r.fallen};
  }
  function evaluate(p={}){
    const o={...base,...p},m=shape(o), lines=responseData(o,m);
    const poles=m.closed?C.allPoles(m.closed):[];
    const radius=o.T?Math.max(...poles.map(q=>Math.hypot(q.re,q.im))):null;
    let stability=m.closed?(o.T?C.schur(m.closed):poles.every(p=>p.re<0))?'稳定':'不稳定':delayStable(o,m);
    if(o.T&&Math.abs(radius-1)<.00025)stability='临界附近';
    const data=o.object==='heat'?heatBench(o):o.object==='balance'?balanceBench(o):motorBench(o);
    const r=o.object==='balance'?.16:o.object==='heat'?1:o.target;
    const metrics=C.responseMetrics(data.points,r),error=r-data.points.at(-1)[1];
    if(data.fallen!=null||data.stopped)stability='不稳定';
    return {o,lines,poles,stability,radius,data,r,metrics,error,isExactPoles:!!m.closed};
  }
  // 对数滑块的 1001 个位置通常碰不到给定周期。仅把最邻近的那一格对齐到实验值。
  const clockOptions={
    motor:[.01,.60,.1], heat:[.50,10,2], balance:[.005,.12,.035]
  };
  function snapPeriod(object,T){
    if(object!=='motor'||!T)return T;
    const [min,max]=clockOptions.motor;
    const tick=t=>Math.round(1000*Math.log(t/min)/Math.log(max/min));
    return [.1,.2,.474].find(t=>tick(t)===tick(T))??T;
  }
  // 同一台电机上只改控制方案。不能靠换电机、加外力或减小给定来过关。
  const sameMotor=(o,target=1,load=0)=>o.object==='motor'&&o.tau===base.tau&&o.target===target&&o.load===load;
  const task=(label,lead,goal,start,solution,pass)=>({label,lead,goal,start,solution,pass});
  const tasks=[
    task('压住电机超调','连续电机，比例 4，单位给定。','稳定，超调不超过 5%。',
      {},{kp:1},r=>sameMotor(r.o)&&r.o.controller==='P'&&!r.o.T&&!r.o.limit&&r.stability==='稳定'&&r.metrics.overshoot<=5),
    task('找到停不下来的周期','比例 5，每 0.20 s 算一次，算完立刻输出。','只增大采样周期，找出从衰减变为增长的分界。最大极点模与 1 的差小于 0.00025。用微调按钮逐格找。',
      {kp:5,T:.2},{kp:5,T:.474},r=>sameMotor(r.o)&&r.o.controller==='P'&&r.o.kp===5&&r.o.T>.2&&!r.o.late&&!r.o.limit&&r.stability==='临界附近'),
    task('消掉输入扰动的静差','连续电机，比例 4，5 s 起加 −1。','保持连续控制，末误差绝对值小于 0.02 rad，且稳定。',
      {load:-1},{load:-1,controller:'PI',kp:4,ki:1.5},r=>sameMotor(r.o,1,-1)&&!r.o.T&&r.stability==='稳定'&&Math.abs(r.error)<.02),
    task('把相位裕度抬高','连续电机，比例 4，不换电机。','稳定，相位裕度达到 50°，而且不变慢：交越频率不低于 2.49 rad/s。',
      {},{controller:'lead',lead:.5},r=>sameMotor(r.o)&&!r.o.T&&!r.o.limit&&r.stability==='稳定'&&r.lines.pm>=50&&r.lines.marks[0]?.w>=2.49),
    task('限幅下别冲过头','数字 PID，T=0.01 s，给定 5 rad，执行上限 1。','保持数字 PID 和原限幅，线性回路稳定，超调不超过 5%，8 s 内进入 2% 带。',
      {controller:'PID',T:.01,target:5,limit:true,cap:1},{controller:'PID',T:.01,target:5,limit:true,cap:1,anti:true},
      r=>sameMotor(r.o,5)&&r.o.controller==='PID'&&r.o.T===.01&&r.o.limit&&r.o.cap===1&&r.stability==='稳定'&&r.metrics.overshoot<=5&&r.metrics.settled!=null&&r.metrics.settled<=8),
    task('一分钟内把热水调好','水管滞后 5 s，连续 PI，Kp=4。','稳定，60 s 内进入 2% 带，超调不超过 15%。',
      {object:'heat',controller:'PI',ki:.2},{object:'heat',controller:'smith',ki:.2},
      r=>r.o.object==='heat'&&r.o.delay===5&&!r.o.load&&r.stability==='稳定'&&r.metrics.settled!=null&&r.metrics.settled<=60&&r.metrics.overshoot<=15),
    task('水管变长后救回来','连续 PI，水管滞后变成 10 s。若换用史密斯预估，模型仍按 5 s 算。','稳定，90 s 内进入 2% 带，超调不超过 25%。',
      {object:'heat',delay:10,controller:'PI',kp:4,ki:.2},{object:'heat',delay:10,controller:'smith',kp:2,ki:.1},
      r=>r.o.object==='heat'&&r.o.delay===10&&!r.o.load&&r.stability==='稳定'&&r.metrics.settled!=null&&r.metrics.settled<=90&&r.metrics.overshoot<=25),
    task('0.2 s 算一次也要稳','连续时调好的比例 4，改成每 0.2 s 算一次。','稳定，超调不超过 15%，9 s 内进入 2% 带。',
      {T:.2},{controller:'PID',T:.2,kp:3,ki:.8,kd:1},
      r=>sameMotor(r.o)&&r.o.T===.2&&r.stability==='稳定'&&r.metrics.overshoot<=15&&r.metrics.settled!=null&&r.metrics.settled<=9)
  ];
  return {evaluate,base,tasks,heatPlant,clockOptions,snapPeriod};
})(typeof module!=='undefined'&&module.exports?require('../../../assets/kit/ctl.js'):Ctl);
if(typeof module!=='undefined'&&module.exports)module.exports=ControlBench;

if(typeof Course!=='undefined')(() => {
  const B=ControlBench,f=U.f;
  const {traces:trace,stat}=DigitalLesson;
  const {xyRange,values}=ControlLesson;
  const finite=(v,n,unit)=>v==null||!Number.isFinite(v)?'—':f(v,n,unit);
  const objectNames={motor:'指针电机',heat:'热水器',balance:'平衡车'};
  const names={P:'P',PI:'PI',PID:'PID',lead:'超前 + P',smith:'PI + 史密斯',state:'状态反馈'};
  const flags=[['late','晚一拍输出'],['limit','执行器限幅'],['anti','条件积分'],['dist','加入扰动']];
  const displayController=o=>o.object==='balance'?'state':o.controller;
  const ctrlList=o=>o.object==='balance'?['state']:o.object==='heat'?['P','PI','PID','lead','smith']:['P','PI','PID','lead'];
  const tracking=(p,seconds)=>{
    const step=Math.max(1,Math.ceil(p.length/680));
    return p.filter((a,j)=>j%step===0||j===p.length-1||(seconds!=null&&Math.abs(a[0]-seconds)<.009));
  };
  function sampleAt(rows,t){
    let lo=0,hi=rows.length;
    while(lo+1<hi){const j=(lo+hi)>>1;if(rows[j].t<=t)lo=j;else hi=j;}
    return rows[lo];
  }
  const {clockOptions}=B;
  const extent=(points,fallback)=>xyRange([trace(points)],fallback);
  const ring=trace(values(2*Math.PI,t=>[Math.cos(t),Math.sin(t)],128).map(p=>p[1]),'mut',[4,4]);
  const wire=(points,label)=>({points,label});
  const box=(x,y,label,size)=>({x,y,label,size});
  function liveDiagram(o,x,r){
    const from=x.r??r, error=from-(x.sense??x.y);
    const object=objectNames[o.object], name=names[displayController(o)], smith=o.controller==='smith';
    const nodes=[{kind:'sum',x:.14,y:48,label:'Σ'},box(.36,48,name,.25),box(.72,48,object,.26),
      box(.47,140,smith?'预估 + 修正':'测量返回',.28)];
    const wires=[wire([[.018,48],[.108,48]],['r '+f(from,2),.067,24]),wire([[.174,48],[.235,48]],['e '+f(error,2),.21,72]),
      wire([[.486,48],[.59,48]],['u '+f(x.u,2),.535,25]),wire([[.85,48],[.983,48]],['y '+f(x.y,2),.927,24]),
      wire([[.929,48],[.929,140],[.611,140]],[$t('实际量 ')+f(x.y,2),.79,155]),
      wire([[.33,140],[.14,140],[.14,58]],['− '+f(x.sense??x.y,2),.129,108])];
    if(o.load&&o.object!=='balance'){
      wires.push(wire([[.58,92],[.72,92],[.72,62]],['d '+f(x.t>=(o.object==='heat'?65:5)?o.load:0,2),.54,104]));
    }
    return {nodes,wires};
  }
  function duplicateLines(p,o){
    if(o.object==='balance'||!o.T)return tracking(p);
    return Ctl.staircase(p);
  }
  function buttonBar(el,pick){
    el.addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(b)pick(b.dataset.k);});
    return rows=>{
      el.innerHTML=rows.map(([key,label,yes])=>'<button type="button" data-k="'+key+'" aria-pressed="'+Boolean(yes)+'">'+$t(label)+'</button>').join('');
    };
  }
  function outputControls(ui){
    Wiring.menu(ui);
    let o={...B.base},state=null,cursor=0,ctl=null,seek=null,epoch=0,group=0,copies=[],requested=false,modelAt=0;
    let taskId=0;
    ui.tasks.classList.add('chips');
    const timeLabel=()=>o.object==='heat'?'温升':o.object==='balance'?'位置 / m':'位置 / rad';
    const taskView=B.tasks;
    ui.row.setAttribute('role','status');
    const out1=ui.waves.appendChild(document.createElement('div'));
    const out2=ui.waves.appendChild(document.createElement('div'));
    const gainPlot=ui.freq.appendChild(document.createElement('div'));
    const phasePlot=ui.freq.appendChild(document.createElement('div'));
    const marker=()=>{
      const rows=state.data.rows, points=state.data.points, sample=sampleAt(rows,cursor);
      let lo=0,hi=points.length;
      while(lo+1<hi){const j=(lo+hi)>>1;if(points[j][0]<=cursor)lo=j;else hi=j;}
      const [t,y]=points[lo], next=points[lo+1];
      const position=next&&next[0]>t?y+(next[1]-y)*(cursor-t)/(next[0]-t):y;
      return {...sample,t:cursor,y:position};
    };
    const diagram=Ctl.diagram(ui.board,()=>liveDiagram(o,marker(),state.r),168);
    const y=Ctl.plot(out1,()=>{
      const d=state.data,end=d.end,p=tracking(d.points,d.loadTime), range=extent(p,[0,state.r]);
      const copy=copies.filter(i=>i.kind===o.object).map(s=>trace(s.points,'mut',[5,4]));
      const guide=[[0,o.object==='balance'?0:state.r],...(o.object==='balance'?[[.4,0],[.4,state.r]]:[]),[end,state.r]];
      const traces=[...copy,trace(p),trace(guide,'gold',[4,4]),trace([[cursor,range[0]],[cursor,range[1]]],'red',[4,4])];
      if(o.load)traces.push(trace([[d.loadTime,range[0]],[d.loadTime,range[1]]],'mut',[3,4]));
      const x=marker();
      return {xr:[0,end+.01],yr:xyRange(traces,[0,state.r]),ylabel:timeLabel(),traces,marks:[{x:cursor,y:x.y,color:'red'}]};
    });
    const motorU=Ctl.plot(out2,()=>{
      const d=state.data,end=d.end,notes=duplicateLines(d.holds,o),range=extent(notes,[-.5,1.1]);
      return {xr:[0,end+.01],yr:range,ylabel:'实际执行量',traces:[trace(notes),
        trace([[cursor,range[0]],[cursor,range[1]]],'red',[4,4])],marks:[{x:cursor,y:marker().u,color:'red'}]};
    },184);
    const freq=Ctl.bode(gainPlot,phasePlot,()=>state.lines);
    const poles=Ctl.plot(ui.poles,()=>{
      const marks=state.poles.map(z=>({x:z.re,y:z.im,color:'red'}));
      const d=!!o.T, R=Math.max(d?1.18:.25,...marks.map(p=>Math.max(Math.abs(p.x),Math.abs(p.y))*1.12));
      const yr=d?[-R,R]:[-Math.max(.4,...marks.map(p=>Math.abs(p.y)*1.25)),Math.max(.4,...marks.map(p=>Math.abs(p.y)*1.25))];
      const xr=d?[-R,R]:[-R,Math.max(.30,...marks.map(p=>p.x*1.17))];
      return {xr,yr,equal:true,xlabel:d?'z 实部':'s 实部',ylabel:state.isExactPoles?'闭环极点 · 虚部':'连续纯滞后 · 以绕行判稳',
        marks,traces:d?[ring]:[]};
    });
    function updateCursor(t){
      cursor=Math.min(state.data.end,Math.max(0,t));seek.set({t:cursor},true);
      y.redraw();motorU.redraw();diagram.redraw();
    }
    function drag(e){
      const rect=y.cv.getBoundingClientRect(),width=y.cv.clientWidth||out1.clientWidth;
      updateCursor((e.clientX-rect.left-43)*state.data.end/(width-61));
    }
    y.cv.tabIndex=0;
    y.cv.setAttribute('aria-label',$t('阶跃曲线时间游标'));
    y.cv.addEventListener('pointerdown',e=>{y.cv.focus();y.cv.setPointerCapture(e.pointerId);drag(e);});
    y.cv.addEventListener('pointermove',e=>{if(y.cv.hasPointerCapture(e.pointerId))drag(e);});
    y.cv.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();updateCursor(cursor+Math.sign(e.key==='ArrowRight'?1:-1)*state.data.end/80);}});
    const showObjects=buttonBar(ui.chips,key=>{
      const obj=key,controller=obj==='balance'?'state':obj==='heat'?'PI':'P';
      replace({object:obj,controller,ki:obj==='heat'?.2:2,kp:4});
    });
    const showControllers=buttonBar(ui.chips2,key=>{
      o.controller=key;buildControls();refresh();
    });
    const showClock=buttonBar(ui.chips3,key=>{
      o.T=key==='digital'?(o.T||clockOptions[o.object][2]):0;
      if(!o.T)o.late=false;
      buildControls();refresh();
    });
    const showFlags=buttonBar(ui.chips4,key=>{
      if(key==='dist')o.load=o.load?0:o.object==='heat'?.3:o.object==='balance'?1:-1;
      else o[key]=!o[key];
      if(!o.limit)o.anti=false;
      buildControls();refresh();
    });
    const actions=buttonBar(ui.chips5,key=>{
      if(key==='start')replace(taskView[taskId].start);
      if(key==='answer')replace(taskView[taskId].solution);
      if(key==='keep'){
        copies.push({kind:o.object,points:tracking(state.data.points)});
        if(copies.length>2)copies.shift();
        y.redraw();status();
      }
      if(key==='clear'){copies=[];y.redraw();status();}
    });
    const showTasks=buttonBar(ui.tasks,key=>{
      taskId=+key;replace(taskView[taskId].start);
    });
    function status(){
      const r=state, m=r.metrics, d=r.data,check=taskView[taskId], pass=check.pass(r);
      const pm=d.fallen!=null?'—':finite(r.lines.pm,1,'°');
      const gm=r.lines.gm==null?'不穿 −180°':f(r.lines.gm,2)+' × · '+f(20*Math.log10(r.lines.gm),1,'dB');
      const qualified=o.limit?'（线性裕度，没算限幅）':o.object==='balance'?'（开环不稳，不能单看它判稳）':'';
      const error=r.stability==='稳定'&&d.fallen==null?f(r.error,4):$t('末点 ')+f(r.error,3);
      stat(ui.stats,[['稳定性',$t(r.stability)+(o.limit?$t('（线性判据）'):'')],['超调',d.stopped?'超过观察范围':finite(m.overshoot,1,'%')],
        ['2% 调节',m.settled==null?'观察内未收住':f(m.settled,2,'s')],['最后的误差',error],
        [$t('相位裕度')+$t(qualified),pm],[$t('幅值裕度')+$t(qualified),gm],
        ['扰动时刻',o.load?f(d.loadTime,1,'s'):'未加入'],['留下的旧线',String(copies.length)],
        ...(o.T?[['最大极点模',finite(r.radius,6)],['主导模态每秒倍率',finite(Math.pow(r.radius,1/o.T),4)]]:
          r.lines.pm!=null?[['增益交越频率',finite(r.lines.marks[0]?.w,3,'rad/s')]]:[])]);
      const start={...B.base,...check.start};
      let note='';
      if(o.object!==start.object)note='请先切回任务指定的装置。';
      else if(o.object==='motor'&&(o.tau!==start.tau||o.target!==start.target||o.load!==start.load))
        note='电机时间常数、给定或扰动变了。请恢复任务的起始工况。';
      else if(o.object==='heat'&&(o.delay!==start.delay||o.load))
        note='请恢复题目给的水管滞后，关闭额外扰动。';
      else if(taskId===1){
        if(o.controller!=='P'||o.kp!==5||o.late||o.limit||!o.T)note='恢复比例 5、立即输出，关闭限幅，只调采样周期。';
        else note=$t('最大极点模')+' '+f(r.radius,6)+' · '+$t(pass?'已接近分界。再向两侧各走一格，对比振幅。':
          r.radius<1?'振幅还在缩小。增大周期，观察它何时开始增长。':'振幅正在变大。把周期调小一点。');
      }else if(taskId===7&&o.T!==.2)note='这道题要求每 0.2 s 更新。切到离散后，点“恢复任务周期”可保留调好的参数。';
      else if(taskId===0&&(o.controller!=='P'||o.T||o.limit))note='请用连续比例控制，关闭限幅。';
      else if(taskId===3&&(o.T||o.limit))note='请切回连续，关闭限幅，再比较交越频率。';
      else if(taskId===4&&(o.controller!=='PID'||o.T!==.01||!o.limit||o.cap!==1))note='请恢复数字 PID、0.01 s 周期和上限 1。';
      ui.row.innerHTML='<p><b>'+$t(check.label)+'</b> · <b class="'+(pass?'ok':'hot')+'">'+$t(pass?'达标':'未达标')+'</b></p><p>'+
        $t('起始设置')+$t('：')+$t(check.lead)+'</p><p>'+$t('目标')+$t('：')+$t(check.goal)+'</p>'+(note?'<p>'+ $t(note)+'</p>':'');
      actions([['start','载入起始设置'],['answer','看一种做法'],['keep','记下这条线'],['clear','清除灰线']]);
    }
    function repaint(){
      cursor=Math.min(cursor,state.data.end);
      if(!seek||modelAt!==state.data.end){
        modelAt=state.data.end;
        seek=U.controls(ui.cursor,ui.id+'-scan'+(++group),[
          {k:'t',label:'同一时刻读方框与曲线',min:0,max:modelAt,v:cursor,fmt:x=>f(x,2,'s')}
        ],()=>updateCursor(seek.t));
      }else seek.set({t:cursor},true);
      showObjects(Object.keys(objectNames).map(k=>[k,objectNames[k],k===o.object]));
      showControllers(ctrlList(o).map(k=>[k,names[k],k===displayController(o)]));
      showClock([['continuous','连续',!o.T],['digital','离散',!!o.T]]);
      showFlags(flags.filter(([k])=>(k!=='late'||o.T)&&(k!=='anti'||o.limit&&o.object!=='balance'&&['PI','PID','smith'].includes(o.controller))).map(
        ([k,label])=>[k,label,k==='dist'?!!o.load:!!o[k]]));
      showTasks(taskView.map((v,k)=>[String(k),(k+1)+' · '+$t(v.label),k===taskId]));
      y.redraw();motorU.redraw();diagram.redraw();freq.redraw();poles.redraw();status();
    }
    function refresh(){state=B.evaluate(o);repaint();}
    function schedule(key){
      if(key==='T')ctl.set({T:B.snapPeriod(o.object,ctl.T)},true);
      Object.keys(o).forEach(k=>{if(Object.hasOwn(ctl,k))o[k]=ctl[k];});
      if(typeof requestAnimationFrame!=='function'){refresh();return;}
      if(requested)return;
      requested=true;
      requestAnimationFrame(()=>{requested=false;refresh();});
    }
    function buildControls(){
      const [min,max]=clockOptions[o.object], defs=[];
      const knob=(k,label,min,max,step,extra={})=>({k,label,min,max,step,v:o[k],...extra});
      if(o.object==='motor')defs.push(knob('tau','电机时间常数',.25,1.2,.01,{fmt:x=>f(x,2,'s')}),knob('target','位置给定',1,5,.1));
      if(o.object==='heat')defs.push(knob('delay','实际管滞后',2.5,12,.25,{fmt:x=>f(x,2,'s')}));
      if(o.object!=='balance'){
        defs.push(knob('kp','Kp · 比例',.2,8,.1));
        if(['PI','PID','smith'].includes(o.controller))defs.push(knob('ki','Ki · 积分',0,o.object==='heat'?.5:4,o.object==='heat'?.01:.05));
        if(o.controller==='PID')defs.push(knob('kd','Kd · 微分',0,2,.05));
        if(o.controller==='lead')defs.push(knob('lead','超前零点时间',.1,4,.02,{fmt:x=>f(x,2,'s')}));
      }
      if(o.T)defs.push(knob('T','采样周期（对数）',min,max,undefined,{log:true,fmt:x=>f(x,4,'s')}));
      if(o.limit)defs.push(knob('cap','实际出力上限',.5,o.object==='heat'?8:6,.1));
      ctl=U.controls(ui.ctls,ui.id+'-bench'+(++epoch),defs,schedule);
      if(o.T){
        const row=document.createElement('div');
        row.className='chips';
        const slider=ui.ctls.querySelector('input[id$="-T"]');
        function add(label,fn){
          const button=document.createElement('button');
          button.type='button';button.textContent=$t(label);
          button.addEventListener('click',fn);row.appendChild(button);
        }
        for(const [label,step] of [['周期减一格',-1],['周期加一格',1]]){
          add(label,()=>{slider.stepUp(step);slider.dispatchEvent(new Event('input',{bubbles:true}));});
        }
        const initial=taskView[taskId].start;
        if(initial.T&&o.object===(initial.object||B.base.object))
          add('恢复任务周期',()=>ctl.set({T:initial.T}));
        ui.ctls.appendChild(row);
      }
    }
    function replace(conf){
      o={...B.base,...conf};cursor=0;
      buildControls();refresh();
    }
    replace(taskView[0].start);
  }

  Course.chapter({
    id:'lab',t:'控制实验台',nav:'实验台',de:'Regelungslabor',
    s:'选对象和控制器，同步看实际波形、开环与极点',
    h:'改一个参数，把它在四张图上对照回来',
    lede:[
      '用同一个模拟器试连续与数字反馈。按对象刷新参数，选实验任务可载入共同起点；达标只按当前读数判断。用时间游标对照方框图、实际输出和回路状态。',
      '先选一台装置，拧一个旋钮，再看指针和它用的力怎样变。想比较两次，可以把上次的线留在图里。每道小任务都能随时重新试。'],
    w:[{
      title:'装置、曲线和八个练习',
      ui:'tasks / row / chips5 / chips / chips2 / chips3 / chips4 / ctls / stats / cursor / waves + freq / board + poles',
      how:[
        '先点一道任务，或直接选对象、控制器和更新方式。方框图和两张时间曲线共用一个游标。蓝线为当前响应，记下的旧线画成灰线，换回同一种装置时还在。波特图上金虚线是放大 1 倍的地方，红虚线是慢 180° 的地方；有好几处时，标最接近边界的一处。离散时只画到采样频率的一半。',
        '先点上面一道任务，再拧旋钮，直到它显示达标。做不出来就点“看一种做法”。拖时间尺，看看这一刻方框里的数字。想比较前后两次，就先记下这条线，再只改一件事。'],
      after:[
        '热水器连续纯滞后用包含真实运输时间的开环绕行判稳，没有画有限阶近似极点。离散热过程考虑不足一拍的运输，极点来自对应闭环特征式。电机与平衡车的极点以对应的线性反馈模型计算。限幅开启时裕度只读线性回路，是否撞限或倒下请看时域。',
        '有些图只能告诉装置在目标附近会不会收住。推到头时，再去实际曲线看是不是还能回来。带长水管的连续模型用另一种判稳办法。'],
      try:[
        ['先做“压住电机超调”，再试“找到停不下来的周期”。','每个任务有一组起始值和可行做法。只要同样达到目标，不必照抄参数。'],
        ['拖游标到扰动之后，比较输出线上正在用的命令。','方框图与红游标同步显示。最多留两条旧线，切回同种对象可继续对照。']],
      why3:['控制实验台','改变参数往往会同时改变速度、出力和余量。','用同一模型把四处读数连起来，并用同条件实验验证目标。',['观察定速修正是否按时到位。','在伺服、温控和采样回路中验证参数。']],
      init:outputControls
    },Wiring.block,ControlStreet.block]
  });
})();
