/* 复用四行赋值解释器。每一拍先交出实测值，只有四条都校验成功才接收命令并推进对象。 */
const PiTrial=((C)=>{
  const choices=['空载 · 0.1 s','加负载 · 0.1 s','空载 · 0.4 s'];
  const f=(v,d=4)=>String(+v.toFixed(d));
  function run(text,j,checkAgainst){
    const T=j===2?.4:.1,params={r:.75,Kp:4,Ki:2,I:0,T};
    const samples=[];
    function* read(rows){
      let motor={y:0,v:0};
      for(let k=0;k<Math.round(12/T);k++){
        const d=j===1&&k*T>=2?-.4:0;
        yield [k,motor.y];
        const cmd=rows[k].u;
        const state=C.motorHold(motor,cmd+d,T);
        samples.push({t:k*T,angle:motor.y,speed:motor.v,d,cmd,next:state.y});
        motor=state;
      }
    }
    const result=checkAgainst(text,[{...params,read}]);
    return {...result,params,samples};
  }
  function chart(host,trial,sample,applied){
    // 本图只连采样点。和相邻的连续响应图分开，避免把连线当作拍间解。
    const {samples,params:{T,r}}=trial;
    const series=[[0,0],...samples.map((q,k)=>[(k+1)*T,q.next])];
    const top=Math.max(r,...series.map(p=>p[1]))+.08,base=Math.min(0,...series.map(p=>p[1]))-.08;
    const X=t=>38+t*30,Y=v=>154-119*(v-base)/(top-base);
    const path=a=>'M'+a.map(([t,v])=>f(X(t),2)+' '+f(Y(v),2)).join('L');
    const n=sample+(applied?1:0),point=series[n];
    const ticks=[0,2,4,6,8,10,12].map(t=>`<path d="M${X(t)} 32V154" stroke="var(--line)"/><text x="${X(t)}" y="171" text-anchor="middle">${t}</text>`).join('');
    const levels=[0,r,Math.max(...series.map(p=>p[1]))].map(y=>`<text x="33" y="${Y(y)+4}" text-anchor="end">${f(y,2)}</text><path d="M38 ${Y(y)}H398" stroke="${y===r?'var(--red)':'var(--line)'}" stroke-dasharray="4 3"/>`).join('');
    host.innerHTML=`<svg viewBox="0 0 416 182" aria-hidden="true" style="display:block;width:100%;max-width:720px" font-size="13" fill="currentColor">
      <text x="6" y="17">y / rad</text><text x="396" y="17" text-anchor="end">t / s</text>
      ${ticks}${levels}<path d="${path(series)}" stroke="var(--mut)" stroke-dasharray="3 4" stroke-width="1.5" fill="none"/>
      <path d="${path(series.slice(0,n+1))}" stroke="var(--blue)" stroke-width="2.8" fill="none"/>
      <circle cx="${X(point[0])}" cy="${Y(point[1])}" r="4.3" fill="var(--gold)" stroke="var(--bg)" stroke-width="1"/>
    </svg>`;
  }
  function attach({button,field,clear,msg,host,check,checkAgainst,debug}){
    const launch=button('接入模拟电机',()=>{
      clear();
      const text=field.value,base=check(text);
      if(!base.ok){
        field.setAttribute('aria-invalid','true');
        if(base.trace)debug(base,base.trace.length-1);
        else msg.textContent=$t('先修正四行程序。')+' '+$t(base.message);
        return;
      }
      const make=(tag,cls,label)=>{
        const el=document.createElement(tag);host.appendChild(el);
        if(cls)el.className=cls;
        if(label)el.textContent=$t(label);
        return el;
      };
      const bar=make('div','chips');bar.dataset.pi='trial';
      const params=make('p');
      const controls=make('div','chips');
      const range=make('label','ctl-slider ctl-step');
      const label=document.createElement('span');label.textContent=$t('选择采样拍');
      const input=document.createElement('input');input.type='range';input.min=1;input.step=1;
      input.setAttribute('aria-label',label.textContent);
      const time=document.createElement('output');
      range.append(label,input,time);
      const listing=make('div','pi-state');
      const explain=make('div','pi-calc');explain.setAttribute('aria-live','polite');
      const graph=make('div','pi-curve');
      const caption=make('p','cap','红虚线是目标，灰虚线为本程序完整的十二秒记录，蓝线只连已经走过的采样点。计算到第 4 行后才推进电机，金点移到下次采样。连线只帮助读表。');
      const goal=make('p');
      let trial,index=0;
      function action(el,label,fn){
        const b=document.createElement('button');
        b.type='button';b.textContent=$t(label);b.onclick=fn;
        el.appendChild(b);return b;
      }
      const tabs=choices.map((s,j)=>action(bar,s,()=>choose(j)));
      const back=action(controls,'退一行',()=>show(index-1));
      const next=action(controls,'执行下一行',()=>show(index+1));
      const write=action(controls,'执行到本拍末',()=>show(index-index%4+3));
      const jump=action(controls,'看最后一拍',()=>show(trial.trace.length-1));
      input.oninput=()=>show((+input.value-1)*4+index%4);
      function choose(j){
        trial=run(text,j,checkAgainst);
        tabs.forEach((b,k)=>b.setAttribute('aria-pressed',String(j===k)));
        const {r,Kp,Ki,T}=trial.params;
        params.textContent=$t`从静止开始，r = ${r} rad，Kp = ${Kp}，Ki = ${Ki}，T = ${T} s，初始积分为 0。`+
          (j===1?$t('从 2 s 起，电机输入持续减去 0.4 V。'):$t('没有外加扰动。'));
        for(const el of [controls,range,graph,caption,goal])el.hidden=!trial.ok;
        if(!trial.ok){
          const step=trial.trace.at(-1);
          field.setAttribute('aria-invalid','true');
          msg.textContent=$t`九拍通过，但换到电机后，第 ${step.beat} 拍第 ${step.line} 行未通过。没有发出本拍命令。`;
          DigitalLesson.listing(listing,trial.lines,step.line-1);
          explain.textContent=$t(step.error)+(step.expected==null?'':$t`当前写法得到 ${f(step.value)}，应为 ${f(step.expected)}。`);
          graph.replaceChildren();return;
        }
        field.removeAttribute('aria-invalid');
        input.max=trial.rows.length;
        goal.textContent=[
          '先看第 1 拍命令为何大于 3 V，再拖到后面，看看保持角度时还需要多少电压。',
          '从第 21 拍看负载加入。再到最后一拍，比较误差与积分。负载一直在，积分留下的命令可以抵消它。',
          '只把采样周期拉长到四倍，控制器会更久才知道上次动作的后果。比较末段的来回摆动。'
        ].map(x=>$t(x))[j];
        show(0);
      }
      function show(n){
        index=n;
        const row=Math.floor(n/4),s=trial.trace[n],q=trial.samples[row],last=s.line===4;
        const a={...s.before,[s.name]:s.value};
        input.value=row+1;
        time.value=$t`第 ${row+1} / ${trial.rows.length} 拍`;
        back.disabled=n===0;next.disabled=n===trial.trace.length-1;write.disabled=last;jump.disabled=next.disabled;
        msg.textContent=$t`模拟电机 · 第 ${s.beat} 拍，第 ${s.line} 行，采样时刻 ${f(q.t,2)} s。`;
        const keys=['y','I','e','I_next','u'];
        DigitalLesson.listing(listing,trial.lines,n%4,keys.map(k=>[k,a[k]==null?'—':f(a[k])]));
        listing.querySelectorAll('.ctl-vars div')[keys.indexOf(s.name)].classList.add('pi-write');
        const detail=[
          $t`角度 ${f(q.angle)} rad 来自电机。用给定值减去它，得到误差 ${f(a.e)}。`,
          $t`旧积分仍是 ${f(s.before.I)}。新积分先放进 I_next，等到第 4 行才写回。`,
          $t`命令已算好。当前扰动是 ${f(q.d)} V，等本拍代码结束再一起送进电机。`,
          $t`保持 ${f(q.cmd)} + (${f(q.d)}) V，经过 ${trial.params.T} s，读到 ${f(q.next)} rad。`
        ];
        explain.textContent=s.name+' = '+f(s.value)+' · '+detail[n%4];
        chart(graph,trial,row,last);
      }
      choose(0);
    });
    launch.parentElement.children[1].after(launch);
  }
  return {run,attach};
})(typeof module!=='undefined'&&module.exports?require('../../../assets/kit/ctl.js'):Ctl);
if(typeof module!=='undefined'&&module.exports)module.exports=PiTrial;
