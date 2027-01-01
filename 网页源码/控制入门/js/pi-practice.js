/* 四行位置式 PI 伪代码。只解释简单赋值与四则运算，不执行脚本文本。 */
const PiPractice=(()=>{
  const names=['e','I_next','u','I'];
  const steps=[
    '先用给定减去测量，检查方向。',
    '把旧积分和本拍新增的面积相加。面积还要乘积分系数。',
    '比例项要加上刚更新的积分，别用上一拍的积分。',
    '留给下一拍的是新积分。命令中还有比例项，不能整个存回去。'
  ];
  const cases=[
    {r:1,Kp:4,Ki:2,T:.1,I:.3,read:[.25,1,1.2]},
    {r:.8,Kp:2.5,Ki:1.2,T:.05,I:-.12,read:[1.1,.4,.3]},
    {r:-.5,Kp:1.6,Ki:3,T:.2,I:0,read:[-.5,-.4,-.9]}
  ];
  function arithmetic(text,scope){
    const tokens=text.match(/[A-Za-z_][A-Za-z_0-9]*|(?:\d+\.?\d*|\.\d+)|\S/g)||[];
    let i=0;
    function atom(){
      const x=tokens[i++];
      if(x==='-'||x==='+')return x==='-'?-atom():atom();
      if(x==='('){
        const value=sum();
        if(tokens[i++]!==')')throw Error('检查左右括号是否成对。');
        return value;
      }
      if(!x)throw Error('等号右边还缺一个量。');
      if(Object.hasOwn(scope,x))return scope[x];
      if(/^[.\d]/.test(x)&&Number.isFinite(Number(x)))return Number(x);
      throw Error('只能用题目给的变量、已算出的量和四则运算。注意大小写。');
    }
    function product(){
      let value=atom();
      while(tokens[i]==='*'||tokens[i]==='/'){
        const op=tokens[i++],v=atom();
        if(op==='/'&&v===0)throw Error('除数是零。误差也可能恰好为零。');
        value=op==='*'?value*v:value/v;
      }
      return value;
    }
    function sum(){
      let value=product();
      while(tokens[i]==='+'||tokens[i]==='-'){
        const op=tokens[i++],v=product();
        value=op==='+'?value+v:value-v;
      }
      return value;
    }
    const value=sum();
    if(i!==tokens.length)throw Error('相乘请写 *，每行只写一个赋值。');
    if(!Number.isFinite(value))throw Error('数值超出范围，请检查运算。');
    return value;
  }
  function check(text){return checkAgainst(text,cases);}
  function checkAgainst(text,groups){
    if(text.length>512)return {message:'请把程序缩短到 512 个字符以内。'};
    const lines=text.replaceAll('−','-').replaceAll('×','*').replaceAll('÷','/').replaceAll('；',';')
      .split(/\n/).flatMap(line=>line.split('//')[0].split(';')).map(s=>s.trim()).filter(Boolean);
    if(lines.length!==4)return {message:'需要四条赋值。依次算 e、I_next、u，最后保存 I。'};
    const expr=[];
    for(const [i,line] of lines.entries()){
      const match=line.match(/^(\w+)\s*=\s*(.+)$/);
      if(!match||match[1]!==names[i])return {line:i+1,message:'这行等号左边应写指定的变量。',name:names[i]};
      expr.push(match[2]);
    }
    // 每条记录保存当时的变量副本。错误赋值不写回，不让它污染下一拍。
    const rows=[],trace=[];
    const stop=issue=>({rows,trace,lines,...issue});
    for(const [j,{r,Kp,Ki,T,I,read}] of groups.entries()){
      let saved=I;
      const measurements=typeof read==='function'?read(rows):read.entries();
      for(const [k,y] of measurements){
        const state={r,Kp,Ki,T,y,I:saved};
        const e=r-y,next=saved+Ki*T*e,expected=[e,next,Kp*e+next,next];
        for(let i=0;i<4;i++){
          const where={group:j+1,beat:k+1,line:i+1,name:names[i]};
          let v;
          try{v=arithmetic(expr[i],state);}
          catch(error){
            trace.push({...where,before:{...state},error:error.message});
            return stop({...where,message:error.message});
          }
          const entry={...where,before:{...state},value:v};
          trace.push(entry);
          if(Math.abs(v-expected[i])>1e-8){
            entry.error=steps[i];entry.expected=expected[i];
            return stop({...where,message:steps[i],actual:v,expected:expected[i],state});
          }
          state[names[i]]=v;
        }
        rows.push({group:j+1,beat:k+1,y,old:saved,e:state.e,I:state.I,u:state.u});
        saved=state.I;
      }
    }
    return {ok:true,rows,trace,lines};
  }
  function mount(ui){
    const field=document.createElement('textarea');
    field.id=ui.id+'-program';field.rows=5;field.maxLength=512;field.spellcheck=false;
    field.setAttribute('autocapitalize','off');field.setAttribute('autocomplete','off');
    field.className='ctl-program';
    const label=document.createElement('label');
    label.htmlFor=field.id;label.textContent=$t('四行赋值，分号可省略。左边依次写下列变量。');
    const order=document.createElement('code');
    order.textContent=names.join('  →  ');order.style.display='block';label.appendChild(order);
    ui.row.append(label,field);
    const msg=ui.note;
    msg.setAttribute('role','status');
    function clear(){msg.textContent='';ui.tbl.replaceChildren();field.removeAttribute('aria-invalid');}
    field.addEventListener('input',clear);
    function button(name,action){
      const b=document.createElement('button');
      b.type='button';b.textContent=$t(name);b.addEventListener('click',action);ui.chips.appendChild(b);
      return b;
    }
    const fmt=n=>String(+n.toPrecision(6));
    button('连跑三组',()=>{
      clear();
      const out=check(field.value);
      if(!out.ok){
        if(out.trace)debug(out,out.trace.length-1);
        field.setAttribute('aria-invalid','true');
        const prefix=(out.group?$t`第 ${out.group} 组，第 ${out.beat} 拍 · `:'')+
          (out.line?$t`第 ${out.line} 行（${out.name}）`:'');
        msg.textContent=prefix+' '+$t(out.message);
        if(out.state){
          const {r,y,I,Kp,Ki,T}=out.state;
          msg.textContent+=' '+$t`算出了 ${fmt(out.actual)}，应为 ${fmt(out.expected)}。`+
            ' r='+r+$t('，y=')+y+$t('，I=')+fmt(I)+$t('，Kp=')+Kp+$t('，Ki=')+Ki+$t('，T=')+T;
        }
        return;
      }
      msg.textContent=$t('三组共九拍都对。看第一组的第二拍，误差回到零，为什么命令仍有值？');
      const groups=document.createElement('div'),params=document.createElement('p'),grid=document.createElement('div');
      groups.className='chips';ui.tbl.append(groups,params,grid);
      function selectGroup(j){
        [...groups.children].forEach((el,k)=>el.setAttribute('aria-pressed',String(j===k)));
        params.textContent=settings(cases[j]);
        DigitalLesson.frameTable(grid,['拍','读数','旧 I','误差','新 I','命令'],
          out.rows.filter(v=>v.group===j+1).map(v=>[v.beat,v.y,v.old,v.e,v.I,v.u].map(fmt)));
      }
      cases.forEach((_,j)=>{
        const b=document.createElement('button');
        b.type='button';b.textContent=$t`第 ${j+1} 组`;
        b.addEventListener('click',()=>selectGroup(j));groups.appendChild(b);
      });
      selectGroup(0);
    });
    button('提示',()=>{
      msg.textContent=$t('先写 e = …，再写 I_next = …。用它计算 u，最后把要留到下一拍的数存进 I。乘法写 *。');
      field.focus();
    });
    button('查看参考写法',()=>{
      clear();
      DigitalLesson.listing(ui.tbl,['e = r - y','I_next = I + Ki * T * e','u = Kp * e + I_next','I = I_next'],-1);
      msg.textContent=$t('对照后把参考收起，试着独立写一遍。输入区保留你的写法。');
    });
    button('收起参考',()=>{clear();field.focus();});
    const settings=({r,Kp,Ki,T,I})=>'r = '+r+' · Kp = '+Kp+' · Ki = '+Ki+' · T = '+T+' s · I₀ = '+I;
    function debug(out,index){
      const bar=document.createElement('div'),view=document.createElement('div');
      const params=document.createElement('p'),detail=document.createElement('p');
      bar.className='chips';bar.dataset.pi='debug';
      view.className='pi-state';detail.setAttribute('aria-live','polite');
      ui.tbl.replaceChildren(bar,params,view,detail);
      function control(text,go){
        const b=document.createElement('button');
        b.type='button';b.textContent=$t(text);
        b.addEventListener('click',()=>{index=go();show();});
        bar.appendChild(b);return b;
      }
      const start=control('回到开头',()=>0);
      const back=control('上一步',()=>index-1);
      const next=control('下一步',()=>index+1);
      const jump=control('下一拍',()=>4*(Math.floor(index/4)+1));
      function show(){
        const s=out.trace[index],a=s.before;
        const last=index===out.trace.length-1;
        start.disabled=back.disabled=index===0;next.disabled=last;
        jump.disabled=4*(Math.floor(index/4)+1)>=out.trace.length;
        if(s.error)field.setAttribute('aria-invalid','true');
        else field.removeAttribute('aria-invalid');
        const prefix=$t`第 ${s.group} 组，第 ${s.beat} 拍 · `+$t`第 ${s.line} 行（${s.name}）`;
        msg.textContent=prefix+(s.error?' · '+$t(s.error):'');
        params.textContent=settings(cases[s.group-1]);
        const state={...a};
        if(!s.error)state[s.name]=s.value;
        const values=[['y',a.y],['I',state.I],['e',state.e],['I_next',state.I_next],['u',state.u]];
        DigitalLesson.listing(view,out.lines,s.line-1,values.map(([k,v])=>[k,v==null?'—':fmt(v)]));
        if(!s.error)view.querySelectorAll('.ctl-vars div')[values.findIndex(([k])=>k===s.name)].classList.add('pi-write');
        if(s.error){
          detail.textContent=(s.expected==null?'':$t`算出了 ${fmt(s.value)}，应为 ${fmt(s.expected)}。`+' ')+
            $t('这行没有写入。改好后重新运行。');
          return;
        }
        const explain=[
          $t('用给定减去测量，得到本拍误差。'),
          $t('新积分已经算好，旧积分还在 I 里。'),
          $t('把比例项和新积分相加，得到本拍命令。'),
          s.beat===3?$t('本组结束。每组都从自己的初始积分开始。'):$t('把新积分存回 I，留给下一拍。')
        ];
        const calc=[()=>fmt(a.r)+' − ('+fmt(a.y)+')',()=>fmt(a.I)+' + '+a.Ki+' × '+a.T+' × ('+fmt(a.e)+')',
          ()=>a.Kp+' × ('+fmt(a.e)+') + ('+fmt(a.I_next)+')',()=>'I_next'];
        detail.textContent=s.name+' = '+calc[s.line-1]()+' = '+fmt(s.value)+' · '+
          (s.line===3&&a.e===0?$t('误差为零，比例项为零。命令等于保留的积分。'):explain[s.line-1])+
          (last?' '+$t('九拍调试完成。'):'');
      }
      show();
    }
    const step=button('逐行调试',()=>{
      const out=check(field.value);
      clear();
      if(out.trace)debug(out,0);
      else{
        field.setAttribute('aria-invalid','true');
        msg.textContent=(out.line?$t`第 ${out.line} 行（${out.name}）`+' ':'')+$t(out.message);
      }
    });
    ui.chips.firstElementChild.after(step);
    PiTrial.attach({button,field,clear,msg,host:ui.tbl,check,checkAgainst,debug});
  }
  return {check,checkAgainst,mount};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=PiPractice;
