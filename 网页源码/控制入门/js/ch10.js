(window.SOFTSTAT = window.SOFTSTAT || {}).ch10 = {
  '左图分量频率': '这一种有多快', '该分量倍率': '这一种放大几倍'
};
(() => {
  const { values, stat, quiz, lessonStep, line3, xyRange }=ControlLesson;
  const tau=2*Math.PI, motor=Ctl.motor(), closed=Ctl.feedback(Ctl.series(Ctl.gain(4),motor));
  const trace=(points,color='blue',dash)=>({points,color,dash});
  const square=t=>Math.sin(t)>=0?1:-1;
  const harmonics=n=>Array.from({length:Math.ceil(n/2)},(_,i)=>2*i+1);
  const amplitude=n=>4/(Math.PI*n);
  const limit=3.25, peakW=Math.sqrt(6), peakMag=Ctl.frequency(closed,peakW).mag;
  const use=[
    ['频率分解','对每种颠簸逐时刻重新求解，容易丢掉哪些变化最重要。','先找起主导作用的几个频率，再分别算车的反应。',['车开过密集与稀疏的路面接缝会有不同节奏。','用电机记录区分基波和较弱的三次谐波。']],
    ['乘后平均','光看波形往往难分辨某个周期成分到底有多少。','把参考正弦和实测波形相乘再平均；对齐时留下固定的分量。',['把一段定速波动和同一节奏的曲线对齐比较。','用整周期记录测方波三次分量约 0.424。']],
    ['波特图','跨几十倍频率时，用同一条线性轴很难同时分辨低频和高频。','横轴用倍数，纵轴用分贝；折线便于估算，真实曲线用于核对。',['速度表的滤波越强，快速变化越不容易看见。','一个惯性环节在转折时读到约 −3 dB 和 −45°。']],
    ['叠加回时间','需要知道频率读数是否也能预测实际的整段输出。','逐个正弦改幅值与相位，再相加并与直接仿真核对。',['车分别遇到两种节奏的颠簸后，可以把两种预测变化叠在一起。','闭环小电机比较方波指令的合成与直接积分波形。']],
    ['闭环谐振','定位电机对某一频段可能比给定摆得更大。','在虚轴切口找峰并与第 6 章的回摆一起解释。',['定速车在某个周期起伏上可能摆得特别明显。','K=4 的定位电机在约 2.45 rad/s 的倍率约 1.51。']]
  ];
  M3D.story('frequency-slice',{
    title:'用虚轴剖开幅值地形',cam:{th:.50,ph:.43},
    steps:[
      lessonStep('先让高度表示倍率','复频率地图上，为什么有的地方会升起来？',
        '以闭环 K=4 的 G_c(s)=8/(s²+2s+8) 为对象。横向为 s 的实部，前后为虚部，地形高度按 |G_c(s)| 比例画。靠近极点时分母趋近零，倍率增大。图中为便于取景对高度截顶，极点附近真实倍率没有有限上界。',
        '这张图像地形，高度是放大几倍。越靠近某些点，地形越高。',
        '表面位置代表复频率，高度代表幅值。',use[4],{note:'地形高度有上限，约超过 3.25 倍就截平；模型极点的幅值理论无界。',ks:'地形越高，放大越多。'}),
      lessonStep('沿中线下刀','切口为什么刚好是频率读数？',
        '频率响应沿 s=jω 读，因此实部为零。红线沿虚轴穿过地形，每一点直接读取高度。这里闭环稳定，持续正弦下的暂态会消失，可把切口的倍率用于稳态。固定其他坐标，让频率在切口上走。',
        '只沿中间切一刀。红线上一个点，就是一种快慢对应的放大倍数。',
        '虚轴上的每一点对应一种真实角频率。',use[2],
        {g:quiz('只沿虚轴取值时，固定哪个坐标？',['虚部','实部为零','振荡幅度'],1,'虚部随频率改变。'),gs:{q:'沿红线从一头走到另一头，变的是什么？',o:['电机的重量','来回的快慢','旋钮的位置'],why:'红线上位置不同，代表来回快慢不同。'},qs:'切口为什么就是快慢的读数？',ks:'红线上一点，一种快慢。'}),
      lessonStep('把红色切口平移到旁边','侧面的线换了位置，是否还在说同一个数？',
        '将正频切口平移到右边，频率坐标和高度保持。金色短横线同时连住两处同一频率的读数，所以切面与右边曲线逐点等高。这里只是线性频率横轴的几何演示，下面的二维波特图将横轴改为对数并换成分贝。',
        '把红线整条搬到右边，高度一点没变。只是换个地方画，方便看。',
        '搬动切口没有重新计算另一条曲线。',use[2],{note:'三维中高度是倍率，前后为线性频率。波特图用分贝和对数频率轴。',qs:'搬到旁边的线，还是同一组数吗？',ks:'搬一下，读数不变。'}),
      lessonStep('在切口上找到峰','某个频率下，指针为什么比给定摆得更大？',
        'K=4 的闭环在约 2.45 rad/s 达到幅频峰，读数约 1.51 倍。这个峰来自闭环的欠阻尼响应。把它和第 6 章约 30.5% 的阶跃超调并看，输入不同，但都能看出这一对极点的振荡倾向。',
        '红线最高处约在 2.45 rad/s。给定按这个节奏来回，指针摆幅约是给定的 1.51 倍。',
        '闭环幅值峰回答持续振荡输入下的放大。',use[4],
        {g:quiz('本图的 1.51 倍是哪个量？',['K 的增益倍数','开环相位裕度','闭环稳态摆幅与给定摆幅的比'],2,'本图切的是闭环传递函数。'),gs:{q:'这个 1.51 倍说的是什么？',o:['旋钮拧大了 1.51 倍','离出事还剩多少','指针摆幅是给定摆幅的几倍'],why:'这张图画的是给定进去、角度出来。'},qs:'哪种快慢下指针摆得最大？',ks:'有一种节奏最合拍，摆得最大。'}),
      lessonStep('区分原点与附近极点','为什么不把开环图直接当闭环的倍率？',
        '闭环图在虚轴原点有限，这里直流倍率为 1。开环对象含原点极点，靠近零频时幅值无界。开环曲线用来分析回路自身，闭环曲线才是参考到真实角度的响应。比较前先写清曲线是哪两点间的比。',
        '来回得很慢时，指针跟得上目标，放大接近 1 倍。读数前先分清：什么进去，什么出来。',
        '读曲线前，先确定输入和输出的边界。',use[4],{note:'地形只画闭环，避免把开环原点附近的无穷倍率画成有限数据。',qs:'很慢的时候放大几倍？',ks:'先说清谁进谁出，再读倍数。'})
    ],
    build(W){
      const height=(r,w)=>{
        const m=Ctl.evalAt(closed,r,w).mag;
        return .18+.65*(Number.isFinite(m)?Math.min(limit,m):limit);
      };
      // 地形分成虚轴左右两半：下刀以后拿掉右半边，露出切口。
      function half(from,to,nr){
        const nw=120,pos=[],col=[],idx=[],low=new W.T.Color(0x35597f),high=new W.T.Color(0xe0a050),mix=new W.T.Color();
        for(let a=0;a<=nr;a++)for(let b=0;b<=nw;b++){
          const r=from+(to-from)*a/nr,w=-5+10*b/nw,y=height(r,w);
          pos.push(.8*r,y,.4*w);
          mix.copy(low).lerp(high,Math.min(1,Math.max(0,(y-.18)/(.65*limit))));
          col.push(mix.r,mix.g,mix.b);
          if(a<nr&&b<nw){const k=a*(nw+1)+b;idx.push(k,k+1,k+nw+1,k+1,k+nw+2,k+nw+1);}
        }
        const geo=new W.T.BufferGeometry();
        geo.setAttribute('position',new W.T.Float32BufferAttribute(pos,3));
        geo.setAttribute('color',new W.T.Float32BufferAttribute(col,3));
        geo.setIndex(idx);geo.computeVertexNormals();
        return W.add(new W.T.Mesh(geo,new W.T.MeshStandardMaterial({vertexColors:true,side:W.T.DoubleSide,roughness:.85})));
      }
      const kept=half(-3.1,0,90);
      const removed=half(0,.9,26);
      const cut=line3(W,0xf56b60),copy=line3(W,0xf56b60),con=line3(W,0xffc767,2);
      cut.line.userData.nofit=copy.line.userData.nofit=false;
      const axis=[line3(W,0x93a3b8,2),line3(W,0x93a3b8,2)];
      cut.draw(values(5,w=>height(0,w)).map(([w,y])=>[.012,y,.4*w]));
      copy.draw(values(5,w=>height(0,w)).map(([w,y])=>[2.2,y,.4*w]));
      axis[0].draw([[-2.55,.08,0],[.8,.08,0]]);
      axis[1].draw([[0,.08,-2],[0,.08,2]]);
      // 刀口上跑的亮点；第一步地形从平地长出来，第二步右半边滑开、露出切口
      const dot=W.add(new W.T.Mesh(new W.T.SphereGeometry(.075,18,12),new W.T.MeshBasicMaterial({color:0xf0483c}))), twin=dot.clone();W.add(twin);
      const rise=W.gap(0xf0483c,{w:.05,end:.18});
      let index,time,run=0;
      function paint(){
        const w=index===3?peakW:index===4?0:time/5*5;
        const up=index===0?.02+.98*Math.min(1,run/1.6)**.7:1, off=index===1?Math.min(1,run/1.4):0;
        kept.scale.y=removed.scale.y=up;removed.visible=index===0||(index===1&&off<1);removed.position.set(1.5*off*off,.5*off*off,0);
        dot.visible=index>0;twin.visible=index>1;dot.position.set(.012,height(0,w),.4*w);twin.position.set(2.2,height(0,w),.4*w);
        if(index===3)rise.set([2.2,height(0,0),.4*peakW],[2.2,height(0,peakW),.4*peakW]);else rise.visible=false;
        const y=height(0,w);
        con.draw([[0,y,.4*w],[2.2,y,.4*w]]);
        W.hud(M3D.rows([['角频率',U.f(w,2,'rad/s')],['切口倍率',U.f(Ctl.frequency(closed,w).mag,3)]]));
      }
      return {step(i){
        index=i;time=0;run=0;cut.line.visible=i>0;copy.line.visible=con.line.visible=i>1;
        W.extent=[[-2.52,i>1?2.36:.77],[.02,2.38],[-2.05,2.05]];
        W.label('re','实部',[-2.42,.09,.04]);
        W.label('im','频率方向',[0,.12,-1.92]);
        if(i>0)W.label('cut','虚轴切口',[0,.35,1.9],'red');
        if(i>1)W.label('rep','同一条幅值线',[2.2,.35,1.88],'red');
        if(i===3)W.label('peak','谐振峰',[2.24,height(0,peakW)+.13,.4*peakW],'cur');
        paint();if(i>2){W.pop(dot,1);W.pop(twin,1);}
      },update(dt){if(dt>0&&index<3){run+=dt;if(index)time=(time+dt)%5;paint();}}};
    }
  });

  // 测量必须用同一完整窗口；非整数试探频率会泄漏。
  function project(test, signal) {
    const n=1600, h=tau/n;
    let a=0,b=0;
    for(let i=0;i<n;i++){
      const t=(i+.5)*h,y=signal(t);
      a+=y*Math.cos(test*t)/n;b+=y*Math.sin(test*t)/n;
    }
    return {cos:2*a,sin:2*b,mean:b};
  }
  const bank=[
    {label:'增益',g:Ctl.gain(2), name:'全频段倍率 2、约 6 dB；没有角度变化。', corner:0, v:w=>[Ctl.db(2),0]},
    {label:'积分',g:Ctl.tf([1],[1,0]),name:'频率每加十倍降 20 dB；落后四分之一圈。',corner:1,v:w=>[-20*Math.log10(w),-90]},
    {label:'一阶惯性',g:Ctl.tf([1],[.5,1]),name:'转折 2 rad/s；实测低约 3 dB，相位慢 45°。',corner:2,v:w=>[-20*Math.log10(Math.max(1,w/2)),-Math.min(90,Math.max(0,45+45*Math.log10(w/2)))]},
    {label:'二阶谐振',g:closed,name:'固有频率约 2.83 rad/s；折线不显示谐振隆起。',corner:Math.sqrt(8),v:w=>[-40*Math.log10(Math.max(1,w/Math.sqrt(8))),-Math.min(180,Math.max(0,90+90*Math.log10(w/Math.sqrt(8))))]},
    {label:'纯滞后（进阶）',g:Ctl.gain(1),lag:.2,name:'0.2 s 纯滞后；倍率为 1，频率越高相位越落后。',corner:0,v:w=>[0,-w*.2*180/Math.PI]}
  ];
  function fromBank(item,xr) {
    const curve=Ctl.sweep(item.g,{lo:xr[0],hi:xr[1],delay:item.lag||0});
    const approx=curve.map(({w})=>{const [db,phase]=item.v(w);return {w,db,phase};});
    return {curve,approx};
  }
  function atFrequency(item,data,w){
    const ref=data.find(p=>p.w>=w)||data.at(-1);
    return Ctl.frequencyPoint(item.g,w,ref.base,item.lag||0);
  }

  Course.chapter({
    id:'ch10',n:10,lite:true,t:'傅里叶与频率响应',de:'Fourier-Analyse und Frequenzgang',s:'拆出正弦，读大小和早晚，再拼回整条曲线',
    h:'一段乱糟糟的波形，拆开以后怎么预测',
    lede:['路面颠簸或变化的给定可以同时包含许多节奏，改变输入后直接解法要重算。先用积分得到一条时间结果，再将周期信号拆成正弦，逐项读频率响应并相加。最后用波特折线做估算，再用精确曲线检查。',
      '车走到不同路段，颠簸的节奏会变。乱波形可以看成几条圆滑的波叠起来。'],
    open:{q:['同一台已经稳定的小电机，让给定一直按正弦来回摆。等起步的晃动消失以后，指针还能换一个频率自己摆吗？','让给定一直圆滑地来回摆。起步的晃动过去以后，指针会改成自己的节奏吗？'],
      o:['会换成电机自己的节奏','节奏不变，摆幅和早晚可以变','一定和给定一样大、一样齐'],a:1,
      ans:['稳定线性时不变对象的正弦稳态保持输入角频率。幅值乘 |G(jω)|，相位加 ∠G(jω)；起步暂态中还可能夹有电机自己的模态。',
        '起步以后，给定多久一圈，指针也多久一圈。只是可能大一点、小一点，或晚一点。'],
      can:['怎样拆和量出周期波形里的频率？','怎样从频率图读倍率与相位？','怎样用逐个正弦的结果拼回时间曲线？']},
    kp:['傅里叶拆分与投影','频率响应及相位','波特折线与分贝','傅里叶合成与稳态检验'],
    pre:['ch3','ch4','ch5','ch6'],story:'frequency-slice',
    intu:{p:[
      ['周期信号在整周期内可用基波和其整数倍频率的正弦、余弦描述，另有可能的平均项。分量数有限时通常只是近似；方波的跳点附近会有过冲，增加分量主要让过冲集中到跳点附近。',
       '乱波形是几条圆滑的波叠起来的。先放最慢的，再加快一点的，方波就慢慢成形。'],
      ['第 3 章里，实部为零的点 jω 对应一支只旋转、不伸缩的箭头。把 s 换成 jω，就能从稳定线性时不变模型的 G(s) 读出这一频率的稳态倍率和相位。傅里叶级数告诉你输入里有哪些频率，频率响应告诉你系统会怎样改变每一项。',
       '电机有惯性，变得太快它跟不上。所以每种快慢传过去，大小和早晚都不一样。']],why3:[use[0][0],[use[0][1],'一次算整段，看不出哪种颠簸最要紧。'],[use[0][2],'先找出主要的几种节奏，再一种一种看。'],use[0][3]]},
    eq:[
      ['y_{ss}=A|G(jω)|sin(ωt+φ)，φ=∠G(jω)','A 是输入正弦峰值，y_ss 是暂态消失后的输出，ω 是角频率，φ 是输出相对输入的相位。系统稳定且线性时不变。'],
      ['a_n=2⟨u cos(nω_0t)⟩，b_n=2⟨u sin(nω_0t)⟩','u 是周期输入，ω_0 是基波角频率，n 为谐波次数，⟨ ⟩ 表示在整数个基波周期上取平均。若有直流，平均值要单独保留。'],
      ['A_{dB}=20log_{10}|G|','A_dB 表示幅值倍率用 dB 记法，|G| 是输出与输入同类幅值的比。十倍频程表示频率从 ω 变为 10ω。'],
      ['ω_r=ω_n√(1−2ζ²)','ω_r 是谐振峰频率；标准二阶低通、常数分子、0<ζ<1/√2 才有非零频率处的幅值峰。']
    ],
    w:[
      {title:'1 · 先把整段颠簸直接喂进方程',only:'hard',ui:'chips / plot / stats',
        how:['蓝线是直接按闭环方程一步步积分得到的结果，灰线是输入。先试可分解的路段，再试方波给定；改变整段输入会让积分重新开始。',
          '先选一种路面节奏。灰线是原来的起伏，蓝线是指针每时每刻怎样跟。换一段路，刚才的蓝线就不能直接拿来用了。'],
        after:'初段受零初值影响，有暂态；后半段可从一致的周期读稳态。第 4 步会对同一方波做频率合成，再叠回直接结果。',
        try:[['两种输入依次切换，在 1 s 附近看读数。','输入变了就要换一条解；暂态没过去时，输出还不一定立即复现固定的摆动。']],why3:use[0],
        init(ui){
          let k='road', data=[];
          const end=10,T=tau/2;
          const inputs={road:t=>.65*Math.sin(2*t)+.3*Math.sin(5.1*t)+.16*Math.sin(11*t+.4),square:t=>square(2*t)};
          const view=Ctl.plot(ui.plot,()=>({xr:[0,end],yr:[-1.6,1.6],traces:[trace(values(end,inputs[k],750),'mut'),trace(data)]}));
          function refresh(){
            data=Ctl.response(closed,inputs[k],{end,dt:.006});view.redraw();
            U.stats(ui.stats,[stat('当前图记录长度',end,0,'s'),{l:'比较时先选准区间',v:k==='square'?$t`重复间隔约 ${U.f(T,2,'s')}`:'先认输入、再认输出'}]);
          }
          U.chips(ui.chips,[{k:'road',label:'合成颠簸'},{k:'square',label:'方波给定'}],x=>{k=x;refresh();},k);refresh();
        }
      },
      {title:'<span class="hard">2a · 从基波开始，逐项拼一段方波</span><span class="soft">几条圆滑的波，拼出方波</span>',ui:'chips / plot / stats',lite:{hide:['stats']},
        guess:quiz('往最慢的那条波上再加两种快一点的，形状会怎样？',['更像方波','更像一条直线','一点不变'],0,['蓝线逐步接近方波，跳点附近仍有起伏。','快一点的波把平顶垫平，把拐角拉陡。']),
        how:['金虚线是 ±1 方波。依次保留 1、3、5 次成分，看各成分再加回同一个时刻的结果。系数取 4/π、4/(3π)、4/(5π)。',
          '金色虚线是方波。先看最慢的一条（基波），再点两下加进快一点的。'],
        after:['这条方波平均值为零，偶次项因相隔半周期时反号而消失。有限项在跳点附近仍会摆动，加项使边缘更陡。','加得越多，平顶越平，拐角越陡。拐角边上总剩一点起伏。'],
        try:[['从只留基波增加到前三个奇次。','蓝线的平顶变宽，跳点附近还会有小起伏。']],why3:use[0],
        init(ui){
          let n=1;
          const view=Ctl.plot(ui.plot,()=>{
            const ys=values(tau,t=>harmonics(n).reduce((a,k)=>a+amplitude(k)*Math.sin(k*t),0),400);
            return {xr:[0,tau],yr:[-1.5,1.5],xlabel:'t / s（示意基波 1 rad/s）',
              traces:[trace(values(tau,square,600),'gold',[5,3]),trace(ys)]};
          });
          function refresh(){view.redraw();U.stats(ui.stats,harmonics(n).map(k=>stat($t`第 ${k} 次振幅`,amplitude(k),4)));}
          U.chips(ui.chips,[{k:'1',label:'基波'},{k:'3',label:'加第 3 次'},{k:'5',label:'再加第 5 次'}],k=>{n=+k;refresh();},'1');refresh();
        }
      },
      {title:'2b · 反过来量，和试探正弦乘完再平均',only:'hard',ui:'ctls / plot + plot2 / stats',
        how:['一整段方波固定。拖试探角频率，左图看试探正弦与方波，右图看逐点相乘后的结果及其平均值。依次停在整数 1、2、3、5，用正交读数比较。',
          '把试探线调到 1，乘出来的红线大部分在零线上方。改成 2，零线上下两块差不多一样大，平均会抵掉。再对到 3，就能读出藏在方波里的另一种较小的波动。'],
        after:['取整周期时，不同整数次谐波的乘积平均为零。同频的正弦自乘，平均为 1/2，所以还要把平均值乘 2。若相位未知，正弦、余弦两项都要算。偏离整数倍时可能量到别的频率漏进来的值。','先拿一条正弦和自己相乘。每个点都变成平方，一圈下来平均为一半。要还原原来的振幅，就要把这个读数翻倍。换个起点时还要看余弦那一栏。'],
        try:[['把试探频率依次调到 1、2、3、5。','正弦系数约为 1.2732、0、0.4244、0.2546。']],why3:use[1],
        init(ui){
          const s=U.controls(ui.ctls,ui.id,[{k:'w',label:'试探角频率 / (rad/s)',min:.5,max:7,step:.05,v:3}],refresh);
          let p={};
          const input=Ctl.plot(ui.plot,()=>({xr:[0,tau],yr:[-1.18,1.18],traces:[trace(values(tau,square,500),'mut'),
            trace(values(tau,t=>Math.sin(s.w*t),500))]}));
          const out=Ctl.plot(ui.plot2,()=>({xr:[0,tau],yr:[-1.18,1.18],traces:[trace(values(tau,t=>square(t)*Math.sin(s.w*t),500),'red'),
            trace([[0,p.mean],[tau,p.mean]],'gold',[5,4])]}));
          function refresh(){
            p=project(s.w,square);input.redraw();out.redraw();
            U.stats(ui.stats,[stat('相乘的平均值',p.mean,4),stat('正弦系数 · 平均的两倍',p.sin,4),stat('余弦系数',p.cos,4)]);
          }
          refresh();
        }
      },
      {title:'3 · 小抄：四种环节并排读波特图',only:'hard',ui:'chips / plot / plot2 / stats',
        how:['点一种环节看幅值和相位。蓝线是实算响应，金色虚线是折线近似；红标记能水平拖动。把惯性环节的标记拖到转折频率读偏差。',
          '选一种环节，然后把红标记从低频拖向高频。相邻十倍频程在横轴上占一样宽，便于比较跨很多倍的频率。蓝线比金色直线更贴合实际。'],
        after:['倍率 10 对应 20 dB，倍率约 0.707 对应 −3 dB。一阶惯性在转折处的实算曲线比幅值折线低 3.01 dB；相位也应该连贯地往下读。','放大 10 倍，在图上就是 20 dB。到转折处，真实曲线比估算折线低约 3 dB，倍率约为原来的七成。'],
        try:[['选一阶惯性，把红标记拖到 2 rad/s。','倍率约 0.707，落后约 45°。切到纯滞后，倍率保持 1，只变早晚。']],why3:use[2],
        init(ui){
          const xr=[.12,45];
          let i=2,w=2,data=fromBank(bank[i],xr);
          const view=Ctl.bode(ui.plot,ui.plot2,()=>({...data,xr,selected:atFrequency(bank[i],data.curve,w)}),x=>{w=x;refresh();});
          function refresh(){
            const p=atFrequency(bank[i],data.curve,w);view.redraw();
            U.stats(ui.stats,[{l:'当前读法',v:bank[i].name},stat('角频率',w,2,'rad/s'),stat('倍率',p.mag,3),
              stat('相位',p.phase,1,'°')]);
          }
          U.chips(ui.chips,bank.map((x,j)=>({k:String(j),label:x.label})),k=>{i=+k;w=bank[i].corner||1;data=fromBank(bank[i],xr);refresh();},'2');refresh();
        }
      },
      {title:'<span class="hard">4 · 逐频算，再把输出加回直接仿真</span><span class="soft">快慢不同的波，过电机后差很远</span>',ui:'chips / plot + plot2 / stats',lite:{chip:['1','3','5'],stat:['左图分量频率','该分量倍率'],hide:['plot2']},
        guess:quiz('方波里快得多的那几种波，穿过电机以后会怎样？',['变得更大','变得很小，还落后','一点不变'],1,['高次分量远高于带宽，倍率很小：第 5 次只有约 0.085。','电机有惯性，变得太快它跟不上，只剩一点点。']),
        how:['闭环接入与第 1 步相同的单位方波，基波 2 rad/s。左图显示当前最高次数对应的输入和输出正弦，右图将已经算过的输出正弦加起来，与直接积分的最后一周期比。',
          '灰线是进电机的一种波，蓝线是出来的。换三个档，看快的那种还剩多少。'],
        after:['比较只取暂态退去后的最后一个周期。方波有无限多项，闭环会把高次项压小；保留到 39 次后误差由有限项和数值步长共同决定。','最慢的那种还放大了约 1.4 倍。快 5 倍的那种只剩约 0.085 倍。'],
        try:[['依次按基波、到 5 次、到 39 次。','用右图读最大差；保留成分增多时，直接仿真与合成更接近。']],why3:use[3],
        init(ui){
          const w=2,T=tau/w,start=6*T,end=start+T,dt=T/1800;
          const raw=Ctl.response(closed,t=>Math.floor(2*t/T+1e-9)%2?-1:1,{end,dt});
          const direct=raw.filter(p=>p[0]>=start-1e-8).map(([t,v])=>[Math.max(0,t-start),v]);
          let n=1, ref=[];
          const gain=k=>Ctl.frequency(closed,w*k);
          const reconstruct=t=>harmonics(n).reduce((s,k)=>{const a=gain(k);return s+amplitude(k)*a.mag*Math.sin(k*w*t+a.phase);},0);
          const unit=Ctl.plot(ui.plot,()=>{
            const a=gain(n),u=amplitude(n),tEnd=T/n;
            return {xr:[0,tEnd],yr:[-1.9,1.9],ylabel:'选中的分量',
              traces:[trace(values(tEnd,t=>u*Math.sin(n*w*t)),'mut'),trace(values(tEnd,t=>u*a.mag*Math.sin(n*w*t+a.phase)))]};
          });
          const view=Ctl.plot(ui.plot2,()=>({xr:[0,T],yr:xyRange([trace(direct),trace(ref)],[-1,1]),ylabel:'最后一周期',traces:[trace(direct,'blue'),trace(ref,'ink',[4,4])]}));
          function refresh(){
            ref=values(T,reconstruct,600);unit.redraw();view.redraw();
            const p=gain(n), err=Math.max(...direct.map(([t,y])=>Math.abs(y-reconstruct(t))));
            U.stats(ui.stats,[stat('左图分量频率',w*n,0,'rad/s'),stat('该分量倍率',p.mag,4),
              stat('该分量主值相位',p.phase*180/Math.PI,1,'°'),stat('最后一周期最大差',err,4)]);
          }
          U.chips(ui.chips,[{k:'1',label:'<span class="hard">只留基波</span><span class="soft">最慢那种</span>'},{k:'3',label:'<span class="hard">保留到第 3 次</span><span class="soft">快 3 倍那种</span>'},{k:'5',label:'<span class="hard">保留到第 5 次</span><span class="soft">快 5 倍那种</span>'},{k:'39',label:'保留到第 39 次'}],
            k=>{n=+k;refresh();},'1');refresh();
        }
      },
      {title:'5 · 自己读波形，再从传递函数画图',only:'hard',ui:'chips / plot / plot2 / stats',
        how:['先从正弦选读峰或读相位。接着在下面的进阶块从模型找低频平台、转折与斜率，再读真实曲线。','灰线是输入，蓝线是输出。先从原点两侧找峰比大小，再找两条线各自最近的同向峰，量它们差了多少时间。'],
        after:'慢多少度是“峰落后用时占整周期的哪一份”。知道一个振荡周期，再拿峰距除以周期并换成角度；峰高则单独比。',
        try:[['分别读峰与早晚；再点展开波特结果。','输出峰值约是输入的 1.41 倍；落后整周期的八分之一，约 45°。']],why3:use[2],
        init(ui){
          const g=Ctl.tf([2],[.5,1]),w=2,T=tau/w,z=Ctl.frequency(g,w),shift=-z.phase/w;
          let k='gain';
          const a=Ctl.plot(ui.plot,()=>({xr:[0,T],yr:[-1.6,1.6],traces:[
            trace(values(T,t=>Math.sin(w*t)),'mut'),trace(values(T,t=>z.mag*Math.sin(w*t+z.phase)))],
            marks:[{x:T/4,y:1,color:'gold'},{x:T/4+shift,y:z.mag,color:'red'}]}));
          const b=Ctl.plot(ui.plot2,()=>({xr:[0,T],yr:[-1.7,1.7],ylabel:'读数辅助线',
            traces:[trace(values(T,t=>z.mag*Math.sin(w*t+z.phase)),'blue'),k==='gain'?trace([[0,z.mag],[T,z.mag]],'gold',[5,4]):
              trace([[T/4,.5],[T/4+shift,.5]],'gold')]}));
          function refresh(){a.redraw();b.redraw();U.stats(ui.stats,k==='gain'?[stat('输入峰高',1,2),stat('输出峰高',z.mag,2),stat('倍率',z.mag,2)]:
            [stat('一圈时间',T,2,'s'),stat('晚到时间',shift,2,'s'),stat('落后角度',-z.phase*180/Math.PI,0,'°')]);}
          U.chips(ui.chips,[{k:'gain',label:'量峰高'},{k:'phase',label:'量峰距'}],x=>{k=x;refresh();},k);
          refresh();
        }
      },
      {title:'动手验算 · 从一格填到整条波特折线',adv:true,only:'hard',ui:'row / plot / plot2',
        how:'给定 G(s)=2/(0.5s+1)。先填低频分贝增益与转折频率，再填转折后的斜率，最后从实算曲线读取倍率和落后角度。每次通过检查后才会显示新线。',
        after:'折线帮助辨方向和数量级；在转折处的误差要具体核对。直流的 6.02 dB 和转折处实算的 3.01 dB 应能分开。',
        try:[['先完成折线，再用精确值回答 ω=2 rad/s 的读数。','转折处的精确倍率为 √2，输出落后 45°。']],why3:use[2],
        init(ui){
          const g=Ctl.tf([2],[.5,1]),xr=[.15,30],q=Ctl.frequency(g,2);
          const curve=Ctl.sweep(g,{lo:xr[0],hi:xr[1]}), L=Ctl.db(2);
          const questions=[
            ['低频平台约多少 dB？',L,.06,'先将 2 倍用 20log10 换成分贝。'],
            ['折线从哪个角频率开始下降？单位 rad/s。',2,.04,'使 0.5ω=1，注意填角频率。'],
            ['转折后的每十倍频程变化多少 dB？填有符号的值。',-20,.2,'一阶低通在高频近似积分；每十倍变小。'],
            ['在转折频率，实际放大几倍？',q.mag,.04,'要用完整分母，实部虚部的长度合成 √2。'],
            ['同一频率落后多少度？填正的落后角。',45,.3,'分母相量的实部和虚部等大，角是半个直角。']
          ];
          let i=0;
          const view=Ctl.bode(ui.plot,ui.plot2,()=>({xr,curve:i>=3?curve:curve.map(x=>({...x,db:L,phase:0})),
            approx:i>0?curve.map(x=>({...x,db:L-(i>=3?20*Math.log10(Math.max(1,x.w/2)):0)})):[],
            selected:i>=3?atFrequency({g},curve,2):null,marks:i>=2?[{w:2}]:[]}));
          const form=document.createElement('form');
          function show(){
            form.innerHTML=i===questions.length?'<p role="status">'+$t('各步核对完成。比较转折处蓝线、金线与红标记。')+'</p>':
              '<label>'+$t(questions[i][0])+' <input type="text" inputmode="decimal" size="7"></label> <button type="submit">'+$t('检查')+
              '</button><p role="status"></p>';
          }
          form.addEventListener('submit',e=>{
            e.preventDefault();if(i===questions.length)return;
            const input=form.querySelector('input'), v=input.value.trim().replace('−','-').replace(',','.');
            const [,expected,err,hint]=questions[i];
            if(!v||!Number.isFinite(Number(v))||Math.abs(Number(v)-expected)>err){form.querySelector('[role=status]').textContent=$t(hint);return;}
            i++;show();view.redraw();form.querySelector('input')?.focus();
          });
          ui.row.appendChild(form);show();view.redraw();
        }
      },
      {id:'practice-bode',title:'自己画一条波特折线',only:'hard',ui:'row / plot / ctls / chips / note',
        how:'拖金点定平台和转折，再上下拖红点定斜率。红点始终在转折频率的十倍处。也可以用滑块和方向键微调，核对后看精确曲线。',
        after:'横轴每一大格都把频率乘 10。转折点右边的一大格里，红点比金点低多少分贝，就是这一段每十倍频程下降的分贝数。',
        why3:use[2],init:ControlPractice.drawBode
      },
      BodePhase.block,
      {...PulseLab.fourier,only:'hard'}
    ],
    derive:[
      ['先把直接解的状态写清楚','电机的闭环给定到转角满足 y″+2y′+8y=8r。初始转角、速度均为零，从每个小时间片上的 r 积分前进；换一次路面或给定，右端就得改，不能把原曲线直接平移当答案。'],
      ['为什么乘完平均能挑出频率','同一个正弦相乘得到平方，整周期平均为 1/2；不同整数谐波相乘后可写成和频、差频的余弦，整周期平均为零。用平均乘 2 恢复系数。实际记录应对齐整数周期；失配时出现频谱泄漏，试探频点不在整数网格时平均不保证为零。'],
      ['方波为什么只留奇次','正负半周符号相反，偶次在两半周抵消。该零相位的奇对称方波只留下正弦。按半周期积分，奇次系数为 4/(nπ)，前 3 项约 1.2732、0.4244、0.2546。'],
      ['从分贝与频率轴读四种基本环节','常数增益只有水平线；积分每增加十倍频率下降 20 dB，固定 −90°；一阶惯性转折后每十倍下降约 20 dB；二阶低通远高于转折后每十倍下降 40 dB。纯滞后幅值是 1，展开相位是 −ωL，其角度不折回正区。'],
      ['为什么进去正弦，出来还是同频正弦','常系数线性方程里，正弦求导再求导仍是同一频率的正弦和余弦，所以稳态解只需待定两个系数。拿 y″+2y′+8y=8r 和 ω = 2 验算：分母 (8 − 4) + 4j，长度 4√2，倍率 8/(4√2) = √2，落后 45°，和第 4 张图最慢那一档一致。'],
      ['峰值 1.51 怎么独立算出来','|G(jω)|^2 = 64/((8 − ω^2)^2 + 4ω^2)。令 x = ω^2，对分母求导：−2(8 − x) + 4 = 0，得 x = 6，即 ω = √6 ≈ 2.45 rad/s；代回分母为 4 + 24 = 28，倍率 8/√28 ≈ 1.51。和图上读数相同。'],
      ['项数再多，跳点的过冲也消不掉','部分和在跳点旁的最高值趋于约 1.179，比平台 1 高约 18%（约占跳变高度 2 的 9%）。加项只让这个尖变窄、更靠近跳点，这叫吉布斯现象。它说的是输入方波的拼合；过电机以后高次项被压小，输出里看不到这个尖。'],
      ['用一个频率做来回','稳定线性时不变系统用 jω 代 s，输出某个正弦的幅值是输入幅值乘模长，输出原相位再加系统相角。依次算完每个频率，然后逐时刻相加。和直接积分比较时用同一输入、同一区间并等待暂态衰减。']
    ],
    ex:{t:'从一阶分式画到两个可核对的读数',stem:'G(s)=2/(0.5s+1)。写出低频平台、转折频率和高频斜率，并求 2 rad/s 的实际倍率与相角。',
      sol:['先读直流：分母常数为 1，分子为 2，故平台 20log₁₀2≈6.02 dB。',
        '转折从 0.5ω=1 得 2 rad/s。转折右侧的近似折线每跨一大格，角频率变为十倍，幅值下降 20 dB。',
        '代入 s=j2，分母为 1+j，长度 √2、角 45°。因此倍率 √2≈1.414，输出相位 −45°。',
        '在折线角频率处估计仍为 6.02 dB；同一点真实值是 3.01 dB，所以折线高约 3 dB。']},
    mis:[
      ['节奏一样，就一定对得齐',['正弦稳态频率相同，峰距仍可对应相位差。','两条线一圈用时一样，蓝线的峰仍可能晚一小段才到。']],
      ['指针跟不上很快的指令，就是电机坏了',['闭环对高频的倍率本来就小，由惯性和增益决定，不是故障。','电机有惯性，变得太快它本来就跟不上。']],
      ['打开开环波特图，就读出指针的谐振峰',['闭环参考到输出的幅值峰要用闭环传递函数；开环对象在原点有极点。','先看图上的输入给到哪里、量的是哪里，同一张图不一定回答两种问题。'],'hard'],
      ['任何试探角度乘完都会消掉其他项',['须用整周期和正交频率网格，有限窗口或相位失配会泄漏。','跟错节奏时，多看的这一小段未必恰好正负抵掉。'],'hard']
    ],
    flow:[['先保留原答案','直接解作校验','先用整个输入跑一遍'],
      ['拆正弦','整周期乘后平均','一次找准一个节奏'],
      ['每项算倍率与相位','用频响改变分量','同节奏，峰的大小与早晚各算一次'],
      ['相加后复核','对齐最后一周期叠图','把每个时刻的贡献重新加在一起']],
    refs:{cn:'信号与系统的傅里叶级数；自动控制原理的波特图（也称伯德图）。',de:'Fourier-Reihe、Frequenzgang、Bode-Diagramm。',en:'Fourier series、frequency response、Bode plot。',
      diff:'角频率 ω 用 rad/s，频率 f 用 Hz。20log₁₀ 这里用于幅值比；功率比直接读 10log₁₀。'},
    link:[['想知道为什么：单个短脉冲的频谱从哪里来','../变换小课/index.html#ch5'],['电路入门第 13 章：按谐波分别计算','../电路入门/index.html#ch13'],['电路入门第 10 章：从滤波器读波特图','../电路入门/index.html#ch10']],
    key:[['先做直接仿真','w0'],['乘后平均，量单个频率','w2'],['逐项算完再拼回','w4']],
    sum:'稳定线性系统的每项正弦只改大小、早晚。分解后逐个读频响，再按同一时刻相加并核对。',
    sumS:'乱波形是几条圆滑的波叠起来的。每种快慢过电机，放大缩小得不一样。',
    cheat:[['20 dB ↔ 10 倍','幅值倍率'],['−3 dB ↔ 约 0.707 倍','一阶恰在转折附近'],['积分频率每高十倍降 20 dB','相位固定 −90°'],['折线转折处再看精确图','一阶惯性幅值差约 3 dB']],
    quiz:[quiz('让电机跟一条一直来回摆的给定。稳下来以后，什么一定和给定一样？',['摆一圈用的时间','摆幅','早晚'],0,'节奏随给定，大小和早晚由电机决定。'),
      quiz('方波经过有惯性的电机，快得多的那几种波会怎样？',['变得很小','变得更大','一点不变'],0,'惯性让快的变化跟不上。'),
      quiz('拼方波时，多加几条快一点的波，拐角会怎样？',['越来越陡','越来越圆','完全不变'],0,'快的成分负责把跳变拉陡。'),
      {...quiz('幅值提高 <b>20 dB</b>，是原来的几倍？',['<b>2</b> 倍','<b>10</b> 倍','<b>20</b> 倍'],1,'分贝由 20log₁₀ 幅值比计算。'),hard:true},
      {...quiz('稳定线性系统对一条持续正弦的稳态输出，哪一项保持？',['频率','振幅','早晚'],0,'频率随输入，其他两项由频响决定。'),hard:true},
      {...quiz('电机闭环的 <b>1.51 倍</b> 是在哪里读的？',['开环低频平台','相位标记','闭环幅值峰'],2,'该峰约在 2.45 rad/s。'),hard:true}]
  });
})();
