/* 课堂用单回路接线板。只对可解释的两种拓扑求解，接错时不沿用旧数值。 */
const Wiring=(()=>{
  const initial={mode:'P',kp:4,ki:.5,kd:.6,T:.1,positive:false,late:false};
  const outputs=['r','e','u','y','m'],inputs=['ref','in','drive','read','back'];
  const standard=Object.fromEntries(outputs.map((p,i)=>[p,inputs[i]]));
  const portNames={r:'给定输出 r',ref:'比较器给定端',e:'误差输出 e',in:'控制器输入',u:'驱动输出 u',drive:'电机输入',y:'角度输出 y',read:'测量输入',m:'测量输出 m',back:'比较器反馈端'};
  const f=(x,n=3)=>String(+x.toFixed(n));
  const isOut=id=>outputs.includes(id);
  function connect(old,p,q){
    if(isOut(p)===isOut(q)||!portNames[p]||!portNames[q])return null;
    const [a,b]=isOut(p)?[p,q]:[q,p];
    const wires={...old};
    for(const src of outputs)if(wires[src]===b)delete wires[src];
    if(old[a]!==b)wires[a]=b;
    return wires;
  }
  function inspect(wires){
    const bad=Object.keys(wires).filter(p=>wires[p]!==standard[p]&&!(p==='y'&&wires.y==='back'));
    const direct=wires.y==='back';
    const missing=outputs.filter(p=>!(direct&&p==='m')&&!wires[p]);
    return {direct,bad,missing,ready:bad.length===0&&missing.length===0};
  }

  // 在每次保持期间解析推进 τv′+v=u，y′=v；导数由相邻测量计算。
  function run(o,wires){
    const check=inspect(wires);
    if(!check.ready)return null;
    const {T,mode,kp,ki,kd,positive}=o,late=o.late&&!check.direct;
    if(!(T>=.01&&T<=.6))throw new RangeError('period');
    const end=12,rows=[],points=[[0,0]];
    let y=0,v=0,previous=0,prevM=0,I=0,cut=false;
    for(let k=0;k*T<end-1e-10;k++){
      const t=k*T,m=late?previous:y,e=1+(positive?m:-m);
      I+=mode==='PI'?ki*T*e:0;
      const D=mode==='PD'?(positive?1:-1)*kd*(m-prevM)/T:0;
      const u=kp*e+I+D;
      rows.push({k,t,y,v,m,e,u,I,D});
      previous=y;prevM=m;
      const length=Math.min(T,end-t),count=Math.ceil(length/.015);
      const offsets=Array.from({length:count},(_,i)=>(i+1)*length/count);
      const zero=-u/(v-u);
      if(zero>0&&zero<1){
        const peak=-.5*Math.log(zero);
        if(peak>1e-10&&peak<length-1e-10){offsets.push(peak);offsets.sort((a,b)=>a-b);}
      }
      for(const dt of offsets){
        const angle=y+u*dt+(u-v)*.5*Math.expm1(-2*dt);
        points.push([t+dt,angle]);
        if(Math.abs(angle)>8){cut=true;break;}
      }
      if(cut)break;
      y=points.at(-1)[1];
      v=u+(v-u)*Math.exp(-2*length);
    }
    const peak=points.reduce((p,x)=>Math.max(p,x[1]),0);
    const last=points.findLastIndex(([,a])=>a<.98||a>1.02);
    const settled=cut||last===points.length-1?null:points[last+1][0];
    const overshoot=Math.max(0,100*(peak-1));
    const pass=!cut&&settled!==null&&settled<=6+1e-9&&overshoot<=10+1e-9;
    return {rows,points,overshoot,settled,pass,cut};
  }
  const svgNS='http://www.w3.org/2000/svg';
  function make(parent,tag,cls,label){
    const a=parent.appendChild(document.createElement(tag));
    if(cls)a.className=cls;
    if(label!=null)a.textContent=$t(label);
    return a;
  }
  function button(parent,label,fn,cls=''){
    const a=make(parent,'button',cls,label);
    a.type='button';a.addEventListener('click',fn);
    return a;
  }
  function menu(ui){
    const root=ui.el.closest('[data-view]'),bar=document.createElement('div');
    bar.className='ctl-actions ctl-jumps';
    root.querySelector('.lede').after(bar);
    for(const [id,title] of [['control-board','方框图工作台'],['street','控制街区试玩'],[ui.el.id,'八个实验']]){
      const target=document.getElementById(id);
      if(!target)continue;
      button(bar,title,()=>jump(target));
    }
    function jump(target){
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start'});
    }
    const id=new URLSearchParams(location.search).get('station');
    if(['control-board','street'].includes(id)){
      const target=document.getElementById(id);
      if(target)requestAnimationFrame(()=>{if(location.hash==='#lab')jump(target);});
    }
  }

  function build(ui,api){
    const root=ui.row;
    root.classList.add('ctl-work');
    const rack=make(root,'div','ctl-rack');
    const patch=make(rack,'div','ctl-patch');
    const bar=make(patch,'div','ctl-actions');
    const panel=make(patch,'div','ctl-board');
    const tip=make(patch,'div','ctl-wire-tip');
    tip.setAttribute('aria-live','polite');
    const tune=make(rack,'div','ctl-tune');
    const controls=make(tune,'div','ctl-knobs');
    const port={},readouts={},nodes={};
    const svg=document.createElementNS(svgNS,'svg');
    panel.append(svg);
    svg.setAttribute('aria-hidden','true');
    svg.innerHTML='<defs><marker id="wire-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path fill="currentColor" d="M0 0L6 3L0 6Z"/></marker></defs>';
    const paths=svg.appendChild(document.createElementNS(svgNS,'g'));
    let wires={...standard},selected=null,drag=null,undo=[],o={...initial},result,copy=null,step=0;
    let touchClick=false;
    const clear=button(bar,'清空接线',()=>commit({}));
    const revert=button(bar,'撤销',()=>{
      if(!undo.length)return;
      wires=undo.pop();selected=null;compute();
    });
    const restore=button(bar,'示范接线',()=>commit({...standard}));
    button(bar,'恢复出厂设置',()=>{
      if(Object.keys(standard).some(k=>standard[k]!==wires[k]))undo.push(wires);
      o={...initial};copy=null;step=0;selected=null;wires={...standard};sync();compute();
    });
    function node(k,title,plugs){
      const a=make(panel,'div','ctl-node ctl-n-'+k);
      nodes[k]=make(a,'strong','',title);
      readouts[k]=make(a,'span');
      for(const [id,side] of plugs){
        const b=button(a,'',()=>{if(!touchClick)pick(id);},'ctl-port ctl-'+side+(isOut(id)?' out':''));
        b.dataset.port=id;
        b.title=$t(portNames[id]);
        b.setAttribute('aria-label',b.title);
        b.addEventListener('pointerdown',e=>start(e,id));
        b.addEventListener('pointermove',move);
        b.addEventListener('pointerup',drop);
        b.addEventListener('pointercancel',cancel);
        b.addEventListener('lostpointercapture',cancel);
        port[id]=b;
      }
    }
    node('r','给定',[['r','right']]);
    node('e','比较',[['ref','left'],['e','right'],['back','bottom']]);
    node('u','控制器',[['in','left'],['u','bottom']]);
    node('y','电机',[['drive','top'],['y','left']]);
    node('m','测量',[['read','right'],['m','top']]);
    const gauge=make(panel,'div','ctl-gauge');
    gauge.innerHTML='<svg viewBox="0 0 116 93" aria-hidden="true"><path d="M12 69 A48 48 0 1 1 104 69" fill="none" stroke="var(--line)" stroke-width="7"/><path d="M58 6v12" stroke="var(--teal)" stroke-width="4"/><g stroke="currentColor" stroke-width="2"><path d="M12 69l7-2M104 69l-7-2M19 30l6 4M97 30l-6 4"/></g><path class="ctl-arm" d="M55 58L58 17L61 58Z" fill="var(--red)"/><circle cx="58" cy="56" r="5" fill="currentColor"/><text x="58" y="85" text-anchor="middle" fill="currentColor" font-size="16"></text></svg>';
    gauge.setAttribute('aria-hidden','true');
    function start(e,id){
      if(e.button!==0||drag||!e.isPrimary)return;
      drag={id,x:e.clientX,y:e.clientY,pid:e.pointerId};
      port[id].setPointerCapture(e.pointerId);
    }
    function move(e){
      if(!drag||drag.pid!==e.pointerId)return;
      if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
      drag.moved=true;
      const rect=panel.getBoundingClientRect();
      drag.pos=[e.clientX-rect.left,e.clientY-rect.top];
      paint();
    }
    function drop(e){
      if(!drag||drag.pid!==e.pointerId)return;
      const {id,moved}=drag;drag=null;
      if(!moved)return;
      touchClick=true;setTimeout(()=>{touchClick=false;},0);
      const dest=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-port]');
      if(dest&&panel.contains(dest)&&dest!==port[id])join(id,dest.dataset.port);
      else {selected=null;paint();hint($t('松开的位置没有端口。请从一端拖到另一个端口，或分两次点选。'));}
    }
    function cancel(){if(drag){drag=null;paint();}}
    function pick(p){
      if(selected&&selected!==p){join(selected,p);return;}
      if(p===selected){
        const old=Object.keys(wires).find(a=>a===p||wires[a]===p);
        if(old){const next={...wires};delete next[old];commit(next);return;}
      }
      selected=selected?null:p;paint();hint();
    }
    panel.addEventListener('keydown',e=>{if(e.key==='Escape'){selected=null;cancel();paint();hint();}});
    function join(a,b){
      const next=connect(wires,a,b);
      selected=null;
      if(!next){paint();hint($t('两端方向相同。找一个实心输出和一个空心输入。'));return;}
      commit(next);
    }
    function commit(next){
      undo.push(wires);if(undo.length>60)undo.shift();
      wires=next;selected=null;compute();
    }
    function hint(msg){
      const c=inspect(wires);
      clear.disabled=!Object.keys(wires).length;
      revert.disabled=!undo.length;
      restore.disabled=c.ready&&!c.direct;
      if(!msg){
        if(selected)msg=$t`已选「${$t(portNames[selected])}」。点另一端接线，再点自己拆线，Esc 取消。`;
        else if(c.bad.length){
          const p=c.bad[0];
          msg=$t`检查红线。「${$t(portNames[p])}」接到了「${$t(portNames[wires[p]])}」。试试接到「${$t(portNames[standard[p]])}」。`;
        }else if(c.missing.length){
          const p=c.missing[0];
          msg=$t`还缺 ${c.missing.length} 根线。试着把「${$t(portNames[p])}」接到「${$t(portNames[standard[p]])}」。`;
        }else if(c.direct)msg=$t('电机角度直接回到比较器，已绕过测量块。要恢复它，先接电机到测量，再接测量到反馈端。');
        else msg=$t('五根线已接通。可把电机左侧的输出直接接到比较器下端，试试绕过测量块。');
      }
      tip.textContent=msg;
    }
    function paint(){
      const rect=panel.getBoundingClientRect(),c=inspect(wires);
      if(!rect.width)return;
      paths.replaceChildren();
      function center(id){
        const r=port[id].getBoundingClientRect();
        return [r.left+r.width/2-rect.left,r.top+r.height/2-rect.top];
      }
      function line(a,b,bad,ghost){
        const [x,y]=center(a),[X,Y]=ghost?b:center(b);
        const len=Math.hypot(X-x,Y-y)||1,dx=(X-x)/len,dy=(Y-y)/len;
        const path=paths.appendChild(document.createElementNS(svgNS,'path'));
        let d='M'+(x+8*dx)+' '+(y+8*dy)+'L'+(X-10*dx)+' '+(Y-10*dy);
        if(a==='y'&&b==='back')d='M'+(x-8)+' '+y+' Q'+(x-18)+' '+y+' '+(x-18)+' '+(y-20)+' L'+(x-18)+' '+(Y+30)+' Q'+(x-18)+' '+(Y+18)+' '+(x-31)+' '+(Y+18)+' H'+(X+10)+' Q'+X+' '+(Y+18)+' '+X+' '+(Y+9);
        path.setAttribute('d',d);path.setAttribute('fill','none');
        path.setAttribute('stroke',bad?'var(--red)':ghost?'var(--gold)':'var(--blue)');
        path.setAttribute('stroke-width',bad?'3.5':'2.4');
        if(bad||ghost)path.setAttribute('stroke-dasharray','5 3');
        if(!ghost)path.setAttribute('marker-end','url(#wire-arrow)');
      }
      for(const [a,b] of Object.entries(wires))line(a,b,c.bad.includes(a),false);
      if(drag?.moved)line(drag.id,drag.pos,false,true);
      for(const [id,b] of Object.entries(port)){
        b.setAttribute('aria-pressed',String(selected===id||drag?.moved&&drag.id===id||false));
        const other=wires[id]||outputs.find(a=>wires[a]===id);
        b.setAttribute('aria-label',other?$t`${b.title}，已接${$t(portNames[other])}`:b.title);
        b.classList.toggle('wired',!!other);
        b.classList.toggle('err',c.bad.includes(id)||c.bad.includes(other));
      }
    }
    new ResizeObserver(paint).observe(panel);

    const inputsByName={};
    function select(k,title,items,apply=x=>x){
      const label=make(controls,'label','ctl-select');
      make(label,'span','',title);
      const el=make(label,'select');
      for(const [key,text] of items){
        const op=make(el,'option','',text);op.value=String(key);
      }
      el.name=k;
      el.onchange=()=>{o[k]=apply(el.value);sync();compute();};
      inputsByName[k]=el;
    }
    function slider(k,title,min,max,step){
      const label=make(controls,'label','ctl-slider');
      make(label,'span','',title);
      const el=make(label,'input');
      el.type='range';el.name=k;el.min=min;el.max=max;el.step=step;
      el.setAttribute('aria-label',$t(title));
      const out=make(label,'output');
      el.oninput=()=>{o[k]=+el.value;out.value=el.value;compute();};
      inputsByName[k]=el;
    }
    select('mode','控制器',[['P','P · 只看误差'],['PI','PI · 加积分'],['PD','PD · 看变化']]);
    select('positive','比较器',[[false,'负反馈　r − m'],[true,'正反馈　r + m']],s=>s==='true');
    select('late','测量',[[false,'本拍角度'],[true,'晚一拍']],s=>s==='true');
    slider('kp','比例 Kp',.1,10,.1);
    slider('ki','积分 Ki',.1,3,.1);
    slider('kd','微分 Kd',.1,2,.1);
    slider('T','采样周期 / s',.02,.6,.01);
    const law=make(tune,'div','ctl-law');
    function sync(){
      for(const [k,el] of Object.entries(inputsByName)){
        el.value=String(o[k]);
        if(el.nextElementSibling)el.nextElementSibling.value=el.value;
        el.parentElement.hidden=k==='ki'&&o.mode!=='PI'||k==='kd'&&o.mode!=='PD';
      }
    }
    const status=make(root,'div','ctl-verdict');
    status.setAttribute('aria-live','polite');
    const statusLabel=make(status,'strong');
    const message=make(status,'span');
    const metrics=make(root,'div','stats');
    const chart=make(root,'div');
    const scan=make(root,'div','ctl-actions');
    let playing=false,elapsed=0;
    const play=button(scan,'播放指针',()=>{
      if(playing){pause();return;}
      if(step===result.rows.length-1){step=0;seek.value=0;read();plot.redraw();}
      elapsed=0;playing=true;play.textContent=$t('暂停指针');
    });
    function pause(){playing=false;play.textContent=$t('播放指针');}
    api.anim(dt=>{
      if(!playing)return;
      elapsed+=dt;
      if(elapsed+1e-10<o.T)return;
      const count=Math.floor((elapsed+1e-10)/o.T);
      elapsed-=count*o.T;
      step=Math.min(step+count,result.rows.length-1);seek.value=step;read();plot.redraw();
      if(step===result.rows.length-1)pause();
    });
    const pin=button(scan,'记住曲线',()=>{copy={points:result.points,desc:desc()};updatePlot();});
    const unpin=button(scan,'移除对照',()=>{copy=null;updatePlot();});
    const prior=make(scan,'span','ctl-prior');
    const cursor=make(root,'label','ctl-slider ctl-step');
    make(cursor,'span','','读第几拍');
    const seek=make(cursor,'input');
    seek.type='range';seek.name='step';seek.min=0;seek.step=1;
    seek.setAttribute('aria-label',$t('读第几拍'));
    const clock=make(cursor,'output');
    const line=make(root,'p','ctl-equation');
    seek.oninput=()=>{pause();step=+seek.value;read();plot.redraw();};
    function desc(){
      const extra=o.mode==='P'?'':o.mode==='PI'?' Ki='+o.ki:' Kd='+o.kd;
      const tap=inspect(wires).direct?$t('直连'):o.late?$t('晚一拍'):$t('本拍');
      return o.mode+' Kp='+o.kp+extra+' T='+o.T+' s · '+tap+' · '+(o.positive?$t('正反馈'):$t('负反馈'));
    }
    const plot=Ctl.plot(chart,()=>{
      const values=[0,1.1];
      for(const curve of [result,copy])if(curve)for(const [,y] of curve.points)values.push(y);
      const lo=Math.min(...values),hi=Math.max(...values),pad=Math.max(.08,(hi-lo)*.085);
      const traces=[{points:[[0,1],[12,1]],color:'red',dash:[4,3]}];
      if(copy)traces.push({points:copy.points,color:'mut',dash:[6,5]});
      if(result)traces.push({points:result.points,color:'blue'});
      const q=result?.rows[step];
      return {xr:[0,12],yr:[lo-pad,hi+pad],xlabel:'',ylabel:'角度 / rad　横轴 t / s',traces,marks:q?[{x:q.t,y:q.y}]:[]};
    },235);
    function updatePlot(){
      unpin.disabled=!copy;
      pin.disabled=!result;
      prior.textContent=copy?$t`灰虚线为上次记录 · ${copy.desc}`:$t('蓝线为实际角度，红虚线为目标，金点为当前采样。');
      chart.hidden=!result&&!copy;
      plot.redraw();
    }
    function read(){
      const q=result?.rows[step];
      clock.value=q?$t`第 ${step} 拍 · ${f(q.t,2)} s`:'—';
      readouts.r.textContent='1 rad';
      for(const k of ['m','y','e','u'])readouts[k].textContent=!q||k==='m'&&inspect(wires).direct?'—':f(q[k],2);
      const arm=gauge.querySelector('.ctl-arm');
      arm.setAttribute('transform','rotate('+(q?Math.min(1,Math.max(-1,q.y-1))*103:0)+' 58 56)');
      arm.style.visibility=q?'visible':'hidden';
      gauge.querySelector('text').textContent=q?f(q.y,2):'—';
      if(!q){line.textContent='';return;}
      const term=o.mode==='PI'?$t`积分记到 ${f(q.I)}。`:o.mode==='PD'?$t`测量变化贡献 ${f(q.D)}。`:'';
      line.textContent=$t`第 ${q.k} 拍读到角度 ${f(q.y)} rad。比较器用 1 ${o.positive?'+':'−'} (${f(q.m)}) 得到误差 ${f(q.e)}。${term}本拍保持电压 ${f(q.u)} V。`;
    }
    function compute(){
      pause();
      const c=inspect(wires);
      inputsByName.late.disabled=c.direct;
      nodes.e.textContent=o.positive?'r + m':'r − m';
      nodes.u.textContent=o.mode;
      nodes.m.textContent=c.direct?$t('已旁路'):o.late?$t('晚一拍'):$t('测量');
      const sign=o.positive?'+':'−';
      law.textContent=o.mode==='P'?'u = Kp · e':o.mode==='PI'?'I ← I + Ki · T · e　 u = Kp · e + I':'u = Kp · e '+sign+' Kd · (m − m₋₁) / T';
      hint();paint();
      result=run(o,wires);
      seek.disabled=play.disabled=!result;
      seek.max=(result?.rows.length||1)-1;
      step=Math.min(step,+seek.max);seek.value=step;
      read();updatePlot();
      status.dataset.pass=String(!!result?.pass);
      if(!result){
        statusLabel.textContent=$t('等待接线');
        message.textContent=$t('先接好回路，再看当前曲线。');
        metrics.replaceChildren();return;
      }
      const {pass,cut,settled,overshoot,points}=result;
      statusLabel.textContent=cut?$t('已截停'):pass?$t('指针达标'):$t('继续调试');
      message.textContent=cut?(o.positive?$t('偏差被加回去了。先把比较器切回负反馈。'):$t('角度超过 ±8 rad。试着减小增益或缩短采样周期。')):
        pass?$t('12 s 内超调不超过 10%，并在 6 s 内进入目标 ±2% 后保持到观察结束。'):
        overshoot>10?$t('越过目标太多。试着调小 Kp，再观察最后一次越界。'):
        $t('要在 6 s 内进入 0.98 至 1.02 rad，并保持到 12 s。检查动作是否太慢或来回摆动。');
      U.stats(metrics,[{l:'最大超调',v:cut?'—':f(overshoot,1)+'%'},{l:'进入并保持在 2% 带',v:settled==null?'—':f(settled,3)+' s'},
        {l:'末次角度 / rad',v:f(points.at(-1)[1])},{l:'观察到',v:f(points.at(-1)[0])+' s'}]);
    }
    sync();compute();
  }
  const block={
    id:'control-board',title:'方框图工作台 · 让指针停到 1 rad',ui:'row',
    how:['拖动端口，或依次点实心输出与空心输入。每个端口只接一根线，接新线会替换旧线。连续点同一端口两次可拆线。先试 Kp=1，再换 PI 或 PD。目标是超调不超过 10%，6 s 内进入 ±2% 带并保持到 12 s。',
      '从“清空接线”开始，照板下的提示逐根接线。实心点送出数字，空心点接收数字。可拖线，也能先点一端再点另一端。接完把比例慢慢调小。指针最多多冲一成，六秒后要一直留在目标附近，直到第十二秒。'],
    after:['电机满足 y′=v，0.5v′+v=u。每隔 T 秒读一次，计算后立刻保持输出。PI 先加本拍积分，PD 对测量作一阶后向差分。读数保留三位左右，进入时间取最后越界后的首个记录点，时间分辨率不超过 0.015 s。未建模电压上限，角度超过 ±8 rad 即截停。有限时段达标不能证明任意时长稳定。',
      '左下角表针只画 0 到 2 rad，超过范围看数字。拖最下面的拍号，就能逐拍读出电压和角度。记录只看十二秒，测量块旁路时用本拍的真实角度。'],
    try:[['先记住 Kp=1、周期 0.1 s 的比例控制曲线，再把比较器换成加号。','误差随着角度增大，驱动力越来越大。改回负反馈，再试测量晚一拍。']],
    why3:['方框图的方向','每个方框都要收到正确的物理量。','先按信号方向接通，再用逐拍数字检查比较器的符号和各段延迟。',['调整淋浴时要知道现在有多热。','调试位置伺服时先核对反馈方向。']],
    init:build
  };
  return {block,menu,initial,standard,connect,inspect,run};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Wiring;
