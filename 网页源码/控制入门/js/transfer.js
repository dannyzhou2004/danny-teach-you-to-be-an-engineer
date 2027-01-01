/* 换条件练习。先作答，再显示由另一种算法生成的核对图。 */
const ControlPractice=(()=>{
  const f=(x,n=4)=>String(+x.toFixed(n));
  const field=(label,value,tol,hint)=>({label,value,tol,hint});
  const sample=(end,fn)=>Array.from({length:321},(_,i)=>[i*end/320,fn(i*end/320)]);
  const scenarios={
    poles(i){
      const [a,b]=[[-1,2.65],[-.5,4],[.2,3]][i];
      const period=2*Math.PI/b,pct=Math.exp(a)*100;
      return {
        question:$t`测得一对极点 ${a} ± j${b}。这一模态从单位幅度起步。求振荡周期和 1 s 后包络占起点的百分比。`,
        fields:[field('周期 / s',period,.01,'虚部给出每秒走的弧度。一整圈有 2π 弧度。'),
          field('剩余 / %',pct,.1,'把实部乘时间，取自然指数后转成百分数。增长时可以超过 100%。')],
        result:$t`一圈约 ${f(period,2)} s，1 s 后包络为 ${f(pct,1)}%。蓝线是瞬时值，虚线是正包络，两者不能混读。`,
        figure:{xr:[0,5],traces:[{points:sample(5,t=>Ctl.mode(a,b,t).re)},
          {points:sample(5,t=>Ctl.mode(a,b,t).mag),dash:[5,4],color:'gold'}],marks:[{x:1,y:pct/100}]}
      };
    },
    laplace(i){
      const [a,b,y0,v0,M]=[[1,3,1,0,6],[2,4,0,3,8],[1,2,2,0,2]][i];
      // y = F + A exp(-at) + B exp(-bt)。由起点和斜率求两项。
      const F=M/(a*b),A=(v0+b*(y0-F))/(b-a),B=y0-F-A;
      const curve=t=>F+A*Math.exp(-a*t)+B*Math.exp(-b*t);
      const points=[[0,y0]];
      let y=y0,v=v0;
      for(let j=1;j<=2000;j++){
        const acc=(x,s)=>M-(a+b)*s-a*b*x,h=.002;
        const vm=v+h*acc(y,v)/2;
        v+=h*acc(y+h*v/2,vm);y+=h*vm;
        if(j%5===0)points.push([j*h,y]);
      }
      return {
        question:$t`从 t=0 起，y″ + ${a+b}y′ + ${a*b}y = ${M}，初值 y(0) = ${y0}、y′(0) = ${v0}。将 Y(s) 写成 F/s + A/(s+${a}) + B/(s+${b})，再求 y(1)。`,
        fields:[field('F',F,.001,'恒定输入的变换还带一个 1/s。令导数为零也可检查 F。'),
          field('A',A,.001,'二阶导数的变换要同时扣除初值和初始斜率。乘掉第一项的非零极点因子，再代入该根。'),
          field('B',B,.001,'在起点两个指数都等于 1，三个系数之和应当等于初值。'),
          field('y(1)',curve(1),.002,'查回时间曲线，再把时间取作 1 s。注意指数的负号。')],
        result:$t`起点检验：${F} + (${A}) + (${B}) = ${y0}。斜率检验：−${a} × (${A}) − ${b} × (${B}) = ${v0}。蓝线直接积分，金色虚线按分式反查。`,
        figure:{xr:[0,4],traces:[{points},{points:sample(4,curve),color:'gold',dash:[4,4]}],marks:[{x:1,y:curve(1)}]}
      };
    },
    limit(i){
      const [k,p,c]=[[2,4,0],[3,0,9],[4,-1,0]][i];
      const stable=p>0;
      const eq=c?'3/(s²+9)':p<0?'4/[s(s−1)]':'2/[s(s+4)]';
      const fn=c?t=>Math.sin(3*t):t=>k/p*(1-Math.exp(-p*t));
      return {
        question:$t`误差的变换为 E(s) = ${eq}。先选出约分后 sE(s) 的极点位置，再判断能否报出有限终值。`,
        fields:[
          {label:'剩余极点',options:['全部在左半平面','有虚轴极点','有右半平面极点'],value:stable?0:c?1:2,hint:'先约去能约的 s。若仍有二次项，把它的两根分别标在平面上。'},
          {label:'终值判断',options:['没有有限终值','终值为 0','终值为 0.5','终值为 −4'],value:stable?2:0,hint:'极点条件不成立时，即使能代出一个数，也不能当成最后的误差。'}
        ],
        result:stable?'只剩 −4。误差从零涨到 0.5，和直接求极限一致。':c?'剩下 ±j3，误差是持续振荡的正弦。代出的 0 不是终值。':'剩下 +1，误差按指数增大。把 s 直接换成零会得到 −4，图上根本没有这个终点。',
        figure:{xr:[0,3],traces:[{points:sample(3,fn)}]}
      };
    },
    inverseZ(i){
      const [a,b,u]=[[.5,.25,2],[.8,.4,.5],[-.5,.75,1]][i];
      const seq=Ctl.discreteResponse(Ctl.tf([b],[1,-a]),()=>u,6);
      const val=k=>b*u*(1-a**k)/(1-a);
      const den=a<0?'z+'+(-a):'z−'+a;
      return {
        question:$t`反过来做。已知 G(z) = ${b}/(${den})，初始静止。从第 0 拍起输入恒为 ${u}。写成 y[k] = A y[k−1] + B u[k−1]，填出系数和第 1 至 5 拍。`,
        fields:[field('A',a,.0001,'分子分母同除以 z，再把左边的延迟输出移到右边。'),
          field('B',b,.0001,'输入幅度不属于系统系数。分子除以 z 表示晚一拍。'),
          ...Array.from({length:5},(_,j)=>field('y['+(j+1)+']',val(j+1),.0006,
            j?'用上一次算出的输出，乘 A，再加 B 乘输入。中间保留足够小数。':'第 0 拍输出是零，第 1 拍才用到第 0 拍的输入。'))],
        result:$t`B 乘输入等于 ${f(b*u)}。第 5 拍为 ${f(val(5),6)}。蓝点按脉冲传递函数计算，每一拍都能和手算对照。`,
        figure:{xr:[-.25,5.25],xlabel:'拍号',xticks:[0,1,2,3,4,5],
          traces:seq.map((y,x)=>({points:[[x,0],[x,y]]})),marks:seq.map((y,x)=>({x,y,color:'blue'}))}
      };
    }
  };
  function mount(ui,make){
    let idx=0,item;
    const form=document.createElement('form'),question=document.createElement('p'),grid=document.createElement('div');
    const status=document.createElement('p'),controls=document.createElement('div');
    status.setAttribute('role','status');grid.className='ctl-fields';controls.className='chips';
    const submit=document.createElement('button'),next=document.createElement('button');
    submit.type='submit';submit.textContent=$t('核对答案');
    next.type='button';next.textContent=$t('换一组');
    controls.append(submit,next);form.append(question,grid,controls,status);ui.row.append(form);
    const plot=Ctl.plot(ui.plot,()=>{
      const v=item.figure;
      return {...v,yr:ControlLesson.xyRange(v.traces,[0,0])};
    });
    function reset(){
      status.textContent='';ui.plot.hidden=true;
      for(const field of grid.querySelectorAll('[aria-invalid]'))field.removeAttribute('aria-invalid');
    }
    function load(){
      item=make(idx);
      question.textContent=$t`第 ${idx+1} 组 · `+item.question;
      grid.replaceChildren();
      for(const {label,options} of item.fields){
        const tag=document.createElement('label');
        tag.textContent=$t(label);
        const box=document.createElement(options?'select':'input');
        if(options){
          box.add(new Option($t('请选择'),''));options.forEach((s,j)=>box.add(new Option($t(s),String(j))));
        }else{box.type='text';box.inputMode='decimal';box.maxLength=24;box.autocomplete='off';}
        tag.appendChild(box);grid.appendChild(tag);
      }
      reset();
    }
    next.addEventListener('click',()=>{idx=(idx+1)%3;load();});
    form.addEventListener('input',reset);
    form.addEventListener('submit',e=>{
      e.preventDefault();reset();
      const inputs=grid.querySelectorAll('input,select');
      for(const [j,test] of item.fields.entries()){
        const el=inputs[j],s=el.value.trim().replace('−','-').replace(',','.');
        if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)||Math.abs(Number(s)-test.value)>(test.tol||0)){
          el.setAttribute('aria-invalid','true');el.focus();
          status.textContent=$t(test.label)+' · '+$t(s?test.hint:'先给出你的判断或数值。');
          return;
        }
      }
      status.textContent=$t('核对通过。')+' '+$t(item.result);
      ui.plot.hidden=false;plot.redraw();
    });
    load();
  }
  function block(name,title,why3){
    return {id:'practice-'+name,only:'hard',title,ui:'row / plot',why3,
      how:name==='limit'?'先判条件，再给结论。换一组，检查另两种情况。':'合上例题，换一组条件从头算。小数请保留至少四位，核对后看图。',
      init:ui=>mount(ui,scenarios[name])};
  }
  // 金点是转折，红点在它右侧一整个十倍频程。拖点和用键盘调滑块走同一个状态。
  function drawBode(ui){
    const problems=[[2,.1],[.5,1],[1,10]];
    let idx=0,frame,checked=false,pointer=null;
    const params=U.controls(ui.ctls,ui.id,[
      {k:'db',label:'低频平台 / dB',min:-12,max:12,step:1,v:3},
      {k:'dec',label:'转折 / (rad/s)',min:-1,max:1,step:.1,v:0,fmt:x=>f(10**x,2)},
      {k:'slope',label:'斜率 / (dB/dec)',min:-30,max:10,step:1,v:-10}
    ],()=>{checked=false;ui.note.textContent='';view.redraw();});
    const view=U.canvas(ui.plot,285,({ctx,w,h})=>{
      const {dec,db,slope}=params;
      const [gain,tau]=problems[idx],corner=10**dec;
      const F=frame=U.frame(ctx,{x:40,y:25,w:w-61,h:h-72},{xr:[.01,100],yr:[-50,25],xlog:true,yticks:[-50,-40,-30,-20,-10,0,10,20]});
      U.text(ctx,$t('幅值 / dB'),40,11,U.C.mut,'left',12);
      U.text(ctx,$t('角频率 / (rad/s)'),w-20,h-9,U.C.mut,'right',12);
      F.clip();
      if(checked){
        const exact=Array.from({length:301},(_,i)=>{
          const w=10**(i/75-2);
          return [w,20*Math.log10(gain/Math.hypot(1,w*tau))];
        });
        U.path(ctx,F,exact,U.C.blue,2.4);
      }
      U.path(ctx,F,[[.01,db],[corner,db],[100,db+(2-dec)*slope]],U.C.gold,2.6,checked?[6,4]:[]);
      F.unclip();
      U.dot(ctx,F,corner,db,U.C.gold,7);
      U.dot(ctx,F,10*corner,db+slope,U.C.red,7);
    });
    const cv=view.cv;
    cv.setAttribute('aria-label',$t('可拖动的波特折线。也可以用下方三个滑块逐格调整。'));
    const xy=e=>{
      const box=cv.getBoundingClientRect();
      return [(e.clientX-box.left)*view.w/box.width,(e.clientY-box.top)*view.h/box.height];
    };
    const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
    cv.addEventListener('pointerdown',e=>{
      if(!frame||pointer||e.button!==0)return;
      const [x,y]=xy(e),{dec,db,slope}=params;
      const dist=(a,b)=>Math.hypot(frame.X(a)-x,frame.Y(b)-y);
      const d0=dist(10**dec,db),d1=dist(10**(dec+1),db+slope);
      if(Math.min(d0,d1)>26)return;
      pointer={id:e.pointerId,corner:d0<d1};cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove',e=>{
      if(!pointer||e.pointerId!==pointer.id)return;
      const [x,y]=xy(e),{box}=frame;
      const db=Math.round(25-75*(y-box.y)/box.h);
      if(pointer.corner){
        params.set({db:clamp(db,-12,12),dec:clamp(Math.round(10*(-2+4*(x-box.x)/box.w))/10,-1,1)});
      }else params.set({slope:clamp(db-params.db,-30,10)});
    });
    cv.addEventListener('lostpointercapture',e=>{if(pointer?.id===e.pointerId)pointer=null;});
    // 手指可沿纵轴调斜率，保留双指缩放。
    cv.style.touchAction='pinch-zoom';
    ui.note.setAttribute('role','status');
    function task(){
      const [gain,tau]=problems[idx];
      ui.row.textContent=$t`G(s) = ${gain}/(1 + ${tau}s)。请画出幅频渐近折线，平台取整到 1 dB。`;
    }
    task();
    const action=(title,fn)=>{
      const b=document.createElement('button');b.type='button';b.textContent=$t(title);
      b.addEventListener('click',fn);ui.chips.appendChild(b);
    };
    action('核对折线',()=>{
      const [gain,tau]=problems[idx];
      const db=20*Math.log10(gain);
      let note;
      if(params.db!==Math.round(db))note=$t('先看接近零频时的倍率。换成分贝要用 20 倍常用对数，结果取整。');
      else if(Math.abs(params.dec+Math.log10(tau))>.001)note=$t('平台对了。在哪个角频率，分母里两项的大小相同？');
      else if(params.slope!==-20)note=$t('转折位置对了。再想想频率变成十倍后，一个一阶极点让倍率变成多少。');
      else{
        checked=true;
        note=$t`折线正确。蓝线是精确值，金色虚线是你的近似。转折处实际为 ${f(db-10*Math.log10(2),2)} dB，比未取整的平台低约 3.01 dB。`;
      }
      ui.note.textContent=note;view.redraw();
    });
    action('换一组',()=>{idx=(idx+1)%problems.length;params.set({db:3,dec:0,slope:-10});task();});
  }
  return {block,scenarios,drawBode};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ControlPractice;
