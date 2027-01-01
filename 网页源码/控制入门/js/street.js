/* 课堂试玩。所有场景取样于实际轨迹，共用方框图电机及课程热过程、平衡车模型。 */
const ControlStreet=((C,W)=>{
  const f=(v,d=2)=>String(+v.toFixed(d));
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const levels=[
    {name:'钟楼',title:'停不下来的指针',param:'比例 Kp',min:.3,max:9,step:.1,start:7,
      goal:'给定 1 rad，每 0.1 s 调一次。超调不超过 10%，6 s 内进入 ±2% 范围，保持到 12 s。',
      hint:'指针刚过整点时，电机还有速度。先把比例减半，比较越过整点的距离。比例太小又会拖到六秒以后。',
      why:'增益越大，相同误差带来的驱动力越大。指针到目标时已经积累了速度，必须提前收力。这里沿用方框图工作台的 P 控制。'},
    {name:'浴室',title:'忽冷忽热的热水器',param:'比例 Kp',min:1,max:6,step:.25,start:4,
      goal:'从 20 °C 升到 30 °C。峰值不超过 31 °C，45 s 内进入 29.8 至 30.2 °C，保持到 100 s。',
      hint:'水要走 5 s。开大阀门后，旧水还会流一阵。可减小比例，也可加入按 5 s 水管建模的史密斯预估，先试只改一件事。',
      why:'对象时间常数为 20 s，每 0.5 s 更新一次，Ki=Kp/20。预估器借助模型先看加热效果，再用出水测量纠偏。温度换算为 20 + 10y，忽略加热功率限制。'},
    {name:'货站',title:'换了电脑就发抖的平衡车',param:'更新间隔 / ms',min:10,max:160,step:5,start:140,
      goal:'从倾斜 5° 起步，0.4 s 后去 16 cm 处送货。六秒内倾角不超过 10°，最后一秒位置保持在 15.5 至 16.5 cm。',
      hint:'控制器在两次计算之间一直沿用上次的力。缩短更新间隔，观察它能否在车身倒下前改掉原来的动作。',
      why:'使用第 20 章的非线性模型和固定状态反馈。车身倾角超过 1.4 rad 就截停。这里只改变采样周期，没有加入执行器上限、测量噪声或计算延迟。'}
  ];
  function simulate(index,value,predict=false){
    if(index===0){
      const r=W.run({...W.initial,kp:value},W.standard);
      return {pass:r.pass,cut:r.cut,settled:r.settled,peak:Math.max(...r.points.map(p=>p[1])),
        points:r.points,units:'rad',target:1,band:.02,end:12};
    }
    if(index===1){
      const r=C.heatRun({mode:predict?'smith':'pi',kp:value,ki:value/20,T:.5,dt:.05,tau:20,delay:5,modelDelay:5,end:100});
      const m=C.responseMetrics(r.points,1);
      const points=r.points.map(([t,y])=>[t,20+10*y]),peak=Math.max(...points.map(p=>p[1]));
      return {pass:!r.stopped&&peak<=31&&m.settled!==null&&m.settled<=45,cut:r.stopped,settled:m.settled,peak,
        points,units:'°C',target:30,band:.2,end:100};
    }
    // 临近倾倒的轨迹对积分误差敏感。每毫秒积分四次，6 s 落在网格上。
    const car=C.balanceRun({T:value/1000,dt:.00025+Number.EPSILON,target:.16,angle:5,end:6});
    const points=car.frames.filter(x=>x.t<=6+1e-10).map(x=>[x.t,100*x.s[2],x.s[0]*180/Math.PI]);
    const peak=Math.max(...points.map(p=>Math.abs(p[2])));
    const last=points.filter(p=>p[0]>=5-1e-10);
    const error=last.length?Math.max(...last.map(p=>Math.abs(16-p[1]))):null;
    return {pass:car.fallen==null&&peak<=10&&error!==null&&error<=.5,cut:car.fallen!=null,peak,error,
      points,units:'cm',target:16,band:.5,end:6};
  }
  function at(result,t){
    const points=result.points;
    let lo=0,hi=points.length;
    while(lo+1<hi){
      const mid=(lo+hi)>>1;
      if(points[mid][0]<=t+1e-10)lo=mid;else hi=mid;
    }
    return lo;
  }
  function verdict(i,r){
    if(r.pass)return [$t('时针停稳，钟楼亮灯。'),$t('水温合格，浴室可以开门了。'),$t('车身站稳，货物送达。')][i];
    if(i===2){
      if(r.cut)return $t('车身已倒下。缩短更新间隔，让下一次纠偏更早发生。');
      if(r.peak>10)return $t('车没倒，但摆幅超过 10°。再加快更新。');
      return $t('车身站住了，最后一秒仍有位置读数在送货区外。');
    }
    if(r.cut)return $t('响应超出观察范围，已截停。先调低增益。');
    if(i===1&&r.peak>31)return $t('出水过热。看一看开始升温前的五秒，试试提前估计管内的变化。');
    if(i===0&&r.peak>1.1)return $t('冲过整点太远了。减小同一偏差下的驱动力。');
    return $t('峰值符合要求，但进入目标范围太晚，或又走了出去。试着小幅调整一次。');
  }
  function scene(){
    const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
    const stars=repeat(46,i=>`<circle cx="${(i*433+53)%957}" cy="${10+(i*617)%118}" r="${i%4===0?1.8:1}" fill="#f3f6eb" opacity="${.35+(i%6)*.1}"/>`);
    const city=repeat(23,i=>`<path d="M${i*44-4} 282v-${70+(i*93)%95}h${26+i%5*7}V282Z" fill="${i%2?'#253f69':'#2e4c78'}"/>`);
    const ticks=repeat(12,i=>`<path transform="rotate(${i*30} 169 143)" d="M169 93v${i%3===0?11:6}" stroke="#27385b" stroke-width="${i%3===0?4:2.4}"/>`);
    const rays=repeat(9,i=>`<rect x="${64+i*102}" y="309" width="46" height="4" rx="2" fill="#62708d"/>`);
    const windows=repeat(3,i=>`<g transform="translate(${116+39*i} 222)"><path d="M0 37V12A12 12 0 0 1 24 12V37Z" fill="var(--clock-light)"/><path d="M12 0v37M0 15h24" stroke="#293b55" stroke-width="3"/></g>`);
    return `<svg class="ctl-town" viewBox="0 0 960 340" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="town-sky" x2="0" y2="1"><stop stop-color="#132345"/><stop offset=".65" stop-color="#495e93"/><stop offset="1" stop-color="#ce8b90"/></linearGradient>
      <linearGradient id="town-glass" x2=".2" y2="1"><stop stop-color="#b6e0e7"/><stop offset="1" stop-color="#64a6bb"/></linearGradient>
      <g id="town-lamp"><path d="M0 0v-81a13 13 0 0 1 13-13h12" stroke="#101c33" stroke-width="6" fill="none"/><path d="M11-85h28l-6-10H18Z" fill="#f7be6d"/><path d="M12-83h25l21 78h-69Z" opacity=".12" fill="#ffe998"/><circle cx="25" cy="-84" r="5" fill="#ffefb8"/></g>
      <g id="town-pine"><path d="M0-12v25" stroke="#192844" stroke-width="6"/><path d="M0-79l-21 45h10l-18 30h58L11-34h10Z" fill="#193953"/><path d="M0-79v75h29L11-34h10Z" fill="#24566a"/></g>
    </defs>
    <rect width="960" height="340" fill="url(#town-sky)"/>${stars}
    <path d="M855 18a31 31 0 1 0 32 41 34 34 0 0 1-32-41" fill="#ffedbd"/>
    <path d="M0 158Q103 124 200 156T353 143T548 164L720 112 860 174 960 139V275H0Z" fill="#495884"/>
    ${city}
    <path d="M0 258H960V340H0Z" fill="#192742"/><path d="M0 274H960" stroke="#91afbb" stroke-width="5"/>${rays}
    <use href="#town-pine" x="48" y="256"/><use href="#town-pine" x="268" y="256"/><use href="#town-pine" x="936" y="256"/>
    <g stroke="#142342" stroke-width="4" stroke-linejoin="round">
      <path d="M98 272V83h142v189" fill="#a86657"/><path d="M208 83h32v187h-32" fill="#81504e" stroke="none"/>
      <path d="M83 83l86-65 86 65Z" fill="#27818c"/><path d="M169 18l33 65h53Z" fill="#1e5d75"/><path d="M169 6v16"/>
      <path d="M88 206h162v10H88Z" fill="#f7c381"/><circle cx="169" cy="143" r="60" fill="#ffda91"/>
      <circle cx="169" cy="143" r="53" fill="#fff3cd"/>
    </g>
    ${windows}${ticks}
    <circle cx="169" cy="90" r="5" fill="#1cb7a1"/>
    <g class="town-hand" stroke-linecap="round"><path d="M169 151V106" stroke="#b42842" stroke-width="7"/><circle cx="169" cy="143" r="6" fill="#152749"/></g>
    <g stroke="#12233f" stroke-width="4" stroke-linejoin="round">
      <rect x="353" y="135" width="229" height="138" rx="4" fill="#55899b"/>
      <path d="M365 135v-32h33v33M375 85h9v17" fill="#d2956a"/>
      <path d="M340 132h255v19H340Z" fill="#ffbc75"/>
      <path d="M383 173h168v79H383Z" fill="var(--bath-light)"/>
      <path d="M438 173v79m56-79v79M383 192h168" fill="none" stroke="#213e5c" stroke-width="7"/>
      <path d="M408 241q-8-10 0-19t0-19M464 241q-8-10 0-19t0-19M520 241q-8-10 0-19t0-19" fill="none" stroke="#fff4d4" opacity=".63" stroke-linecap="round"/>
      <path d="M360 167h-30v87h39" stroke="#e49c70" stroke-width="11" fill="none"/>
      <rect x="459" y="63" width="103" height="64" rx="17" fill="url(#town-glass)"/>
      <path d="M469 77h80m-80 32h80" stroke="#eefafb" opacity=".6"/>
      <path d="M394 94h60" stroke="#da8653" stroke-width="10"/>
      <rect class="town-therm" x="562" y="171" width="9" height="83" rx="4" stroke="none" fill="#ffad6e"/>
      <path d="M694 274V152l96-48 103 48v122" fill="#476e84"/><path d="M680 158l109-60 117 60" fill="none" stroke="#e1ae74" stroke-width="13"/>
      <path d="M748 273V181h119v92" fill="#13233c"/><path d="M740 175h135v18H740Z" fill="#84b4c3"/>
      <path d="M712 184h24v41h-24Z" fill="var(--depot-light)"/>
      <path d="M771 145h41" stroke="var(--depot-light)" stroke-width="10"/>
      <path d="M805 279h33" stroke="#63e3c2" stroke-width="6"/>
    </g>
    <use href="#town-lamp" x="34" y="270"/><use href="#town-lamp" x="614" y="270"/>
    <g class="town-cart" stroke="#112340" stroke-width="3">
      <g class="town-body"><rect x="-18" y="-58" width="36" height="30" rx="3" fill="#f4b658"/><path d="M0-57v10" stroke="#fff0bd" stroke-width="6"/><rect x="-23" y="-29" width="46" height="22" rx="8" fill="#6fe0cc"/><path d="M7-20h9" stroke-linecap="round" stroke="#0f3451" stroke-width="5"/></g>
      <circle r="11" fill="#4a607d"/><circle r="5" fill="#fff3d4"/>
    </g>
    </svg>`;
  }
  function init(ui,api){
    const root=ui.row;root.classList.add('ctl-street');
    const add=(parent,tag,cls='',text)=>{
      const el=parent.appendChild(document.createElement(tag));
      if(cls)el.className=cls;
      if(text)el.textContent=$t(text);
      return el;
    };
    const btn=(p,label,click)=>{
      const b=add(p,'button','',label);
      b.type='button';b.onclick=click;return b;
    };
    let i=0,playing=false,idx=0;
    const fresh=j=>({value:levels[j].start,predict:false,result:null,t:0,won:false,done:false});
    const states=levels.map((_,j)=>fresh(j));
    const top=add(root,'div','ctl-actions town-tabs');
    const tabs=levels.map((level,j)=>btn(top,level.name,()=>choose(j)));
    const score=add(top,'strong');
    const stage=add(root,'div','town-stage');stage.innerHTML=scene();
    const pointer=stage.querySelector('.town-hand');
    const cart=stage.querySelector('.town-cart');
    const body=stage.querySelector('.town-body');
    const therm=stage.querySelector('.town-therm');
    const instruments=add(stage,'div','town-read');
    const time=add(instruments,'span'),value=add(instruments,'strong'),extra=add(instruments,'span');
    const layout=add(root,'div','town-layout');
    const control=add(layout,'div','ctl-tune');
    const heading=add(control,'h4');
    const desc=add(control,'p');
    const slider=add(control,'label','ctl-slider'),label=add(slider,'span');
    const field=add(slider,'input');field.type='range';field.name='setting';
    const out=add(slider,'output');
    const model=add(control,'label','town-check');
    const predict=add(model,'input');predict.type='checkbox';
    add(model,'span','','加入史密斯预估');
    const actions=add(control,'div','ctl-actions town-run');
    const go=btn(actions,'试运行',()=>{
      if(playing){pause();refresh();return;}
      const s=states[i];
      if(!s.result)prepare();
      if(s.t>=s.result.points.at(-1)[0]-1e-10)s.t=0;
      playing=true;go.textContent=$t('暂停');
      refresh();
    });
    const skip=btn(actions,'看到终点',()=>{
      if(!states[i].result)prepare();
      finish();
    });
    btn(actions,'重置本关',()=>{states[i]=fresh(i);choose(i);});
    const note=add(control,'details','town-hint');
    add(note,'summary','','需要一点提示');
    const hint=add(note,'p');
    const scope=add(layout,'div','town-scope');
    const graph=add(scope,'div');
    const read=add(scope,'label','ctl-slider town-scan');
    add(read,'span','','看过程');
    const scrub=add(read,'input');
    scrub.type='range';scrub.name='time';scrub.setAttribute('aria-label',$t('看过程'));
    scrub.min=0;scrub.max=1000;scrub.step=1;
    const pos=add(read,'output');
    const caption=add(scope,'p','ctl-wire-tip');
    const resultLine=add(root,'div','ctl-verdict');
    resultLine.setAttribute('aria-live','polite');
    const resultTag=add(resultLine,'strong'),msg=add(resultLine,'span');
    const tail=add(root,'div','town-tail');
    const why=add(tail,'p');
    const nav=add(tail,'div','ctl-actions');
    const next=btn(nav,'下一关',()=>choose((i+1)%3));
    const plot=Ctl.plot(graph,()=>{
      const s=states[i],r=s.result;
      const end=levelsEnd(i),target=[1,30,16][i],unit=['rad','°C','cm'][i];
      const bounds=[[0,1.3],[19,32],[-3,20]][i];
      const traces=[{points:i===2?[[0,0],[.4,0],[.4,16],[end,16]]:[[0,target],[end,target]],color:'red',dash:[4,3]}];
      const marks=[];
      if(r){
        const points=r.points.slice(0,idx+1),last=points.at(-1);
        for(const [,v] of points){bounds[0]=Math.min(bounds[0],v);bounds[1]=Math.max(bounds[1],v);}
        traces.push({points,color:'blue'});
        marks.push({x:last[0],y:last[1]});
      }
      const pad=(bounds[1]-bounds[0])*.08;
      return {xr:[0,end],yr:[bounds[0]-pad,bounds[1]+pad],xlabel:'',ylabel:[$t('角度'),$t('出水温度'),$t('位置')][i]+' / '+unit+'　'+$t('横轴 t / s'),traces,marks};
    },216);
    function levelsEnd(j){return [12,100,6][j];}
    function pause(){
      playing=false;
      const s=states[i];
      go.textContent=!s.result?$t('试运行'):s.t>=s.result.points.at(-1)[0]-1e-10?$t('重新播放'):$t('继续');
    }
    function prepare(){
      const s=states[i];
      s.result=simulate(i,s.value,s.predict);s.t=0;
    }
    function finish(){
      const s=states[i];
      s.t=s.result.points.at(-1)[0];s.done=true;s.won=s.result.pass;
      pause();refresh();
    }
    function frame(){
      const s=states[i],r=s.result;
      idx=r?at(r,s.t):0;
      const q=r?r.points[idx]:[[0,0],[0,20],[0,0,5]][i];
      const end=r?r.points.at(-1)[0]:levelsEnd(i);
      scrub.value=Math.round(s.t/end*1000);
      pos.value=f(q[0],2)+' s';
      time.textContent=pos.value;
      value.textContent=f(q[1],i===0?3:2)+' '+['rad','°C','cm'][i];
      extra.textContent=i===2?$t`倾角 ${f(q[2],1)}°`:i===1?$t('目标 30 °C'):$t('目标 1 rad');
      const angle=i===0?q[1]:states[0].won?1:0;
      pointer.setAttribute('transform','rotate('+clamp((angle-1)*180/Math.PI,-160,160)+' 169 143)');
      const temp=i===1?q[1]:states[1].won?30:20;
      const h=clamp(8+5*(temp-20),4,83);
      therm.setAttribute('y',254-h);therm.setAttribute('height',h);
      therm.setAttribute('fill',temp>31?'#ff7468':temp>=29.8?'#ffd976':'#85d5ff');
      const x=i===2?q[1]:states[2].won?16:0,tilt=i===2?q[2]:states[2].won?0:5;
      cart.setAttribute('transform','translate('+clamp(666+x*9.7,587,927)+' 265)');
      body.setAttribute('transform','rotate('+tilt+')');
      plot.redraw();
    }
    function refresh(){
      const s=states[i],r=s.result,won=states.filter(x=>x.won).length;
      tabs.forEach((b,j)=>{
        b.setAttribute('aria-pressed',String(i===j));
        b.textContent=(states[j].won?'✓ ':'')+$t(levels[j].name);
      });
      score.textContent=won===3?$t('整条街已点亮'):$t`已点亮 ${won} / 3`;
      stage.style.setProperty('--clock-light',states[0].won?'#ffe38b':'#223859');
      stage.style.setProperty('--bath-light',states[1].won?'#ffbc65':'#284a66');
      stage.style.setProperty('--depot-light',states[2].won?'#ffe38b':'#263853');
      resultLine.dataset.pass=String(s.won&&s.done);
      resultTag.textContent=s.done?s.won?$t('本关通过'):$t('还差一点'):playing?$t('运行中'):r?$t('已暂停'):$t('等待试车');
      msg.textContent=s.done?verdict(i,r):r?$t('看金点在什么时刻越过红虚线，拖动时间尺可以回看。'):$t('用当前参数试一次。也可以直接看到终点，再回放。');
      if(!s.done)why.textContent='';
      else{
        const data=i===2?$t`最大倾角 ${f(r.peak)}°。`+(r.error===null?$t('未走到最后一秒。'):$t`最后一秒最大位置偏差 ${f(r.error,3)} cm。`):
          $t`峰值 ${f(r.peak,3)} ${r.units}。`+(r.settled===null?$t('观察期内没有保持在目标范围。'):$t`从 ${f(r.settled)} s 起保持在目标范围。`);
        why.textContent=data+' '+$t(levels[i].why);
      }
      next.hidden=!s.won||won===3;
      next.textContent=i===2?$t('回钟楼'):$t('下一关');
      scrub.disabled=!r;
      skip.disabled=!!r&&s.t>=r.points.at(-1)[0]-1e-10;
      frame();
    }
    function change(){
      const s=states[i];
      s.value=+field.value;s.predict=predict.checked;
      s.result=null;s.t=0;s.won=false;s.done=false;
      out.value=field.value;
      pause();refresh();
    }
    field.oninput=predict.onchange=change;
    scrub.oninput=()=>{
      const s=states[i];
      s.t=s.result.points.at(-1)[0]*scrub.value/1000;
      if(+scrub.value===1000)finish();else{pause();refresh();}
    };
    function choose(j){
      i=j;
      const level=levels[i],s=states[i];
      heading.textContent=$t(level.title);
      desc.textContent=$t(level.goal);
      label.textContent=$t(level.param);field.setAttribute('aria-label',$t(level.param));
      field.min=level.min;field.max=level.max;field.step=level.step;
      field.value=s.value;out.value=field.value;
      model.hidden=i!==1;predict.checked=s.predict;
      note.open=false;hint.textContent=$t(level.hint);
      caption.textContent=[$t('蓝线为实际角度，红虚线为整点。表针偏离目标超过 160° 时停在图边，以曲线为准。'),
        $t('蓝线为出水温度，红虚线为目标。右侧温度条随出水变化。'),
        $t('蓝线为车轮位置，红虚线为目标。小车移出街道时留在画面边缘，实际位置以读数为准。')][i];
      pause();refresh();
    }
    api.anim(dt=>{
      if(!playing)return;
      const s=states[i];
      s.t+=dt*[2,12.5,1][i];
      if(s.t>=s.result.points.at(-1)[0])finish();else frame();
    });
    choose(0);
  }
  const block={
    id:'street',title:'控制街区 · 夜班维修',ui:'row',
    how:['任选一关，先按“试运行”看故障。调整参数后重新运行，也能直接看到终点。钟楼、水温和小车分别按 2 倍、12.5 倍、1 倍仿真时间回放。按当前设置的本次完整结果判定，改参数要重新验收。',
      '这里有三处需要你帮忙。先选一栋楼，看看坏在哪儿，再调一个数试试。通过就会亮灯。随时能切换任务，改动设置后要再试一次。'],
    after:'这三关只在当前页试玩，刷新后从头开始。结果按一次有限时长的仿真记录判断。小车按保存的帧检查倾角和位置，图上没有画出真实的街道距离。模型和参数仅用于课程演示。',
    try:[['先试钟楼，再试浴室。只改变一种设置，比较前后峰值。','钟楼调小比例可以减少超调。浴室既可以调低比例，也能利用模型提前估计温度。']],
    why3:['控制任务验收','只看最后一个读数可能错过中途超调或倾倒。','用同样的初始条件重跑，分别检查峰值、用时和末段误差。',['洗澡时水温最后正好，中间也可能太热。','伺服定位与送货小车都需要限制过程中的最大偏差。']],
    init
  };
  return {levels,simulate,at,scene,block};
})(...(typeof module!=='undefined'&&module.exports?[require('../../../assets/kit/ctl.js'),require('./workbench.js')]:[Ctl,Wiring]));
if(typeof module!=='undefined'&&module.exports)module.exports=ControlStreet;
