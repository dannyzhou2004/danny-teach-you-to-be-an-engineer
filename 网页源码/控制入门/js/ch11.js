(() => {
  const { quiz, lessonStep, line3, xyRange }=ControlLesson;
  const loop=(K,tau=0)=>Ctl.series(Ctl.series(Ctl.gain(K),Ctl.motor()),tau?Ctl.tf([1],[tau,1]):Ctl.gain(1));
  const opt={lo:.08,hi:40}, ideal=loop(4), slow=loop(4,.1);
  const model=[ideal,slow].map(g=>({g,curve:Ctl.sweep(g,opt),m:Ctl.margins(g,opt)}));
  const critical=model[0].m.pm*Math.PI/(180*model[0].m.wc);
  const examples=[
    {label:'理想测量 · K=4',g:ideal,indent:true,p:0,n:0,z:0,poles:'二阶闭环的两个极点都在左边。'},
    {label:'慢表 · K=16',g:loop(16,.1),indent:true,p:0,n:2,z:2,poles:'劳斯表第一列有两次变号，闭环有两个右半平面极点。'},
    {label:'开环自己会跑开',g:Ctl.tf([2],[1,-1]),indent:false,p:1,n:-1,z:0,poles:'开环极点在 +1，闭环方程 s+1=0 的根在 −1。'}
  ].map(e=>{
    const curve=Ctl.nyquist(e.g,{indent:e.indent});
    const full=e.indent?Ctl.nyquist(e.g,{indent:true,low:e.n===2?1:.27}):curve;
    return {...e,curve,full};
  });
  const use=[
    ['相位裕度','回路里的传感器和滤波会多拖一点相位，有时足以引起迟迟不退的摆动。','在仍然能把信号原样传回的节奏上，量出还能多转多少角。',['运动手柄的辅助回正可能随测量变慢而开始来回摆。','运放带容性负载前要检查交越附近的相位。']],
    ['幅值裕度','同一硬件被调大以后，原来快要抵消的微小起伏可能被一圈圈传大。','在相位刚好反向的节奏上，量出放大倍数还有多少余量。',['声音设备提高音量时，可能从安静变成持续啸叫。','电机替换驱动器时可估计驱动增益允许变化多少。']],
    ['奈奎斯特判据','回路原先有会自行增大的模式，单读两处截面容易漏掉整体走向。','用整条曲线绕红点的净圈数和开环右边极点数算出闭环右边极点数。',['可把便携音箱的反馈增益调低并对照啸叫消失的档位。','不稳定对象如倒立摆的线性姿态模型，可以用闭环极点交叉检查。']],
    ['纯滞后','依赖网络或软件缓冲的测量会晚到，且变化越快同样等待越费相位。','将等待换算成角度，再用保留历史数据的时域模型核对。',['遥控车收到旧的画面时，纠偏容易变成左右来回。','现场更换传感器总线时可把额外毫秒数与时滞余量比较。']],
    ['离危险点的最近距离','只在两个指定位置对照，可能漏掉曲线斜着擦近红点的部分。','在全频率范围找最小距离，用它再检视灵敏度。',['收听设备在某个音调可能比两个常测音调更容易回响。','运放带输出隔离电阻后，可比较负载变化前后的最近距离。']]
  ];
  const trace=(points,color='blue',dash)=>({points,color,dash});
  const readStats=(el,rows)=>U.stats(el,rows.map(([l,v])=>({l,v})));
  const radToDeg=180/Math.PI;
  const pointAt=(g,w,delay=0)=>Ctl.evalAt(g,0,w,delay);
  function numberView(el,curve,wide,point,k,unit=false) {
    return Ctl.nyquistPlot(el,()=>{
      const c=curve(), index=k();
      const extent=Math.max(2, ...c.bridge.map(q=>q.mag))*1.12;
      return {curve:c,point:point(),unit,xr:wide()?[-extent,extent]:index===2?[-2.25,.25]:[-2.5,.4],
        yr:wide()?[-extent,extent]:index===2?[-1.28,1.28]:[-2.05,2.05]};
    });
  }
  function windows(points) {
    return [[10,16],[18,24]].map(([a,b])=>{
      let lo=Infinity,hi=-Infinity;
      for(const [t,y] of points)if(t>=a&&t<=b){lo=Math.min(lo,y);hi=Math.max(hi,y);}
      return (hi-lo)/2;
    });
  }

  M3D.story('frequency-around-red', {
    title:'问红杆附近发生了什么',cam:{th:.55,ph:.43},
    steps:[
      lessonStep('把频率摊开成高度','在平面上看到很多点，怎样知道哪一个来得更快？',
        '每个高度对应一个正角频率。把相同高度上的复平面读数接起来，就是蓝色空间曲线。高度按角频率的对数排，俯视会还原这一段正频奈奎斯特轨迹。',
        '蓝线上每个点是一种快慢的信号绕回来的样子：离中心多远是还剩多大，指向哪边是转了多少。越快的点摆得越高。',
        '高度专门用来排频率。',use[2],{note:'这里只取有限的一段正频率；完整闭合路线和圈数在下方二维图。'}),
      lessonStep('放一根红杆在 −1','收回来恰好反向又同样大，会落到哪里？',
        '沿每一层的实轴向左走 1 个单位，立起一根红杆。红杆在所有频率代表同一个复数 −1。那一层的点若碰到红杆，就同时满足模为 1、相位等效 −180°。',
        '红杆立在“一样大、正好反向”的位置。蓝线擦得离它越近，回路越接近停不下来。',
        '一根杆给每层相同的比较基准。',use[4],
        {g:quiz('俯视红杆得到什么位置？',['左边一格且前后为零','原点','右边一格'],0,'红杆整根的平面位置都是 −1。')}),
      lessonStep('把蓝点的长度送到侧墙','俯视看到离原点有多远，怎样按频率摊开读？',
        '蓝点到同层原点的距离是模。按同一高度将这段长度抄进右侧的绿线，得到一条幅值随频率的曲线。此处用线性倍率，前一章波特图的纵轴再将倍率换算成分贝。另一个侧墙的金线抄的是相位。',
        '量蓝点离中心多远，写到右边同一层，就连成绿线。先找绿线正好 1 倍的那一层。',
        '同一高度的读数来自同一个蓝点。',use[1],{note:'右侧用距离抄模长，背侧用转角抄连续相位。两者各有自己的刻度。'}),
      lessonStep('用金线跟踪转过的角','继续加快节奏时，金线为什么向半圈靠近？',
        '同层蓝点相对正实轴的连续角度写到背侧墙，金线即连续相频曲线。从低频向高频读时，积分贡献约 −90°；惯性再向 −90° 靠近。找到绿线的 1 倍层，随后在同层看金线距离 −180° 的余量。',
        '蓝点指的方向抄到背面，就是金线。在绿线 1 倍那一层，看金线离正好反向还差几度。',
        '两条侧线可一起读到相位裕度。',use[0],
        {g:quiz('读相位余量时，先在哪条侧线找层？',['绿色倍率线','金色角度线','红杆'],0,'绿线上先找一倍。')}),
      lessonStep('把围绕关系带回平面','换成慢表和较大的 K，靠近的感觉为什么变了？',
        '蓝线换成慢表 K=16，俯视投影经过 −1 左侧，补齐镜像与绕行后绕红点两圈。图中绿色、金色分别随新回路重算。沿红杆俯视可辨左右，但必须在完整闭合路径上按箭头数净圈数。',
        '换一块反应慢的表，再把力度调大，蓝线从红杆左边绕了过去。这一组参数会越晃越大。',
        '把空间直觉交给平面图做最终计数。',use[2],{qs:'换块慢表、多使点劲，会怎样？',note:'换模型时也换了展示频段；三维只用来对照俯视和两条侧线。'})
    ],
    build(W){
      const lift=(g,lo,hi)=>Ctl.sweep(g,{lo,hi,n:160}).map(q=>({...pointAt(g,q.w),...q}));
      const samples=[lift(ideal,.9,16),lift(examples[1].g,2,36)];
      const blue=line3(W,0x68a9ff), flat=line3(W,0x8795a8);
      const green=line3(W,0x52dbaa), gold=line3(W,0xffcb66), red=line3(W,0xff7164,2);
      blue.line.userData.nofit=green.line.userData.nofit=gold.line.userData.nofit=false;
      const arm=line3(W,0x9caabe,2), bridges=[line3(W,0x52dbaa,2),line3(W,0xffcb66,2)];
      const axis=[line3(W,0x9caabe,2),line3(W,0x9caabe,2)];
      const refs=[line3(W,0x9caabe,2),line3(W,0x9caabe,2)];
      const xs=.50, span=2.65, magScale=.46;
      axis[0].draw([[-2.42,.04,0],[1,.04,0]]);
      axis[1].draw([[0,.04,-2.62],[0,.04,1]]);
      red.draw([[-xs,.04,0],[-xs,2.9,0]]);
      refs[0].draw([[2.03,.12,-magScale],[2.03,2.86,-magScale]]);
      refs[1].draw([[-.62,.12,1.42],[-.62,2.86,1.42]]);
      const runner=W.add(new W.T.Mesh(new W.T.SphereGeometry(.075,18,12),new W.T.MeshBasicMaterial({color:0x2f7fe0})));
      let index=0, t=0, rows=[];
      const ground=q=>[xs*q.re,.07,xs*q.im];
      const position=(q,i)=>[xs*q.re,.16+span*i/(rows.length-1),xs*q.im];
      const size=(q,i)=>[2.03,position(q,i)[1],-magScale*q.mag];
      const phase=(q,i)=>[.58+q.phase/150,position(q,i)[1],1.42];
      function cursor(){
        // 第一步让曲线从低频往高频长出来；以后只移动读数点
        const k=index?Math.round((.25+.68*t)*(rows.length-1)):Math.max(1,Math.round(Math.min(1,t*1.25)*(rows.length-1))),p=rows[k], here=position(p,k), [,y]=here;
        runner.position.set(...here);if(!index)blue.draw(rows.slice(0,k+1).map(position));
        arm.draw([[0,y,0],here]);
        bridges[0].draw([here,size(p,k)]);
        bridges[1].draw([here,phase(p,k)]);
        W.hud(M3D.rows([['角频率',U.f(p.w,2,'rad/s')],['绿色 · 倍率',U.f(p.mag,2)],
          ['金色 · 相位',U.f(p.phase,1,'°')],['离红杆',U.f(Math.hypot(p.re+1,p.im),2)]]));
      }
      return {step(i){
        index=i;t=0;rows=samples[i===4?1:0];
        blue.draw(rows.map(position));flat.draw(rows.map(ground));
        green.draw(rows.map(size));gold.draw(rows.map(phase));
        red.line.visible=i>0;green.line.visible=refs[0].line.visible=bridges[0].line.visible=i>1;
        gold.line.visible=refs[1].line.visible=bridges[1].line.visible=i>2;
        W.extent=[[-2.44,i>1?2.16:1],[.02,2.92],[-2.68,i>2?1.52:1]];
        W.label('real','实部',[-2.31,.10,.03]);
        W.label('freq','频率向上',[.26,2.82,-.04]);
        if(i>0)W.label('minus','−1 红杆',[-xs,2.91,0],'red');
        if(i>1){
          W.label('mag','幅值',[2.03,2.90,-.18],'ok');
          W.label('one','1 倍',[2.03,.10,-magScale],'cur');
        }
        if(i>2){
          W.label('phase','连续相位',[.52,2.86,1.42],'cur');
          W.label('pi','−180°',[-.62,.12,1.42],'cur');
        }
        cursor();
      },update(dt){if(dt>0){t=(t+.25*dt)%1;cursor();}}};
    }
  });

  Course.chapter({
    id:'ch11',n:11,lite:true,t:'奈奎斯特与裕度',de:'Nyquist-Diagramm und Stabilitätsreserven',
    s:'看一圈有没有养大起伏，再量还能容忍多少变化',
    h:'回路离停不下来，还有多远',
    lede:[
      '先在开环波特图上标出仍能传回原样大小和刚好反向的频率。随后把倍率和方向合成一张复平面图，数它绕 −1 多少圈。最后增加纯滞后，比较频域给出的边界和直接仿真的晃动。',
      '指针走偏时，控制器会拉它回来。如果消息来晚了，这次拉动可能刚好顺着它晃的方向。先看怎样量出还剩多少余量，再拖动等待时间，看看什么时候再也晃不停。'],
    open:{q:['负反馈回路中，一个小起伏绕过驱动、电机和传感器回到比较点。若正好反向且大小还和出发时一样，会发生什么？','一个小晃动绕回路走一圈，回来时方向正好反了，大小一点没变。会怎样？'],
      o:['比较点的减法又翻回原方向，起伏可能一直维持','所有起伏都会立刻消失','起伏仅仅变慢，幅值总会减小'],a:0,
      ans:['负反馈在比较点已有一个负号。若开环传递 L(jω)=−1，再乘负号即回到同相、单位倍率。在闭环阶数、分母与分子无相关抵消的普通情形，这对应虚轴上的特征根。','比较点本来要做减法。反向回来的晃动减完又和出发时同向，大小也没变，就一圈接一圈停不下来。离这一步还有多远，就是余量。'],
      can:['从哪里读出还差几度和还能放大几倍？','怎样用红点的圈数判断闭环？','怎样把等待时间换成吃掉的余量？']},
    kp:['交越与裕度','奈奎斯特数圈','时滞与灵敏度','裕度与时域复核'],
    pre:['ch6','ch7','ch9','ch10'],story:'frequency-around-red',
    intu:{p:[
      ['沿比较点之后的信号走一圈，先算 L(s)=K·G_m(s)·H(s)，暂时不计比较点的减号。若某个频率上 L(jω)=−1，扰动绕一圈恰好反向、大小不变。比较点再取负，扰动就同向返回。此时 1+L(jω)=0，闭环到了稳定边界或已经不稳定。','让信号绕回路走一圈，回来若正好反向，比较点的减法会再翻一次，又和出发时同向。大小也没变，就一圈接一圈停不下来。'],
      ['相位裕度读取单位幅值处的角度距离；幅值裕度读取反向处达到单位幅值所需的倍率。先用这些读数理解典型单交越回路；若有多次穿越或开环右边极点，继续做整体数圈。','所以要量离这一步还有多远：回来一样大时，还差几度才正好反向；正好反向时，还能放大几倍。这两个数就是余量。']
    ],why3:[use[0][0],[use[0][1],'信号绕回来总会晚一点，晚得多了就可能一直晃。'],[use[0][2],'告诉你还能再晚多少角度才出事。'],use[0][3]]},
    eq:[
      ['PM=180°+∠L(jω_c)，|L(jω_c)|=1','ω_c 是增益交越角频率，角度沿频率连续读。单次典型交越时这里给出相位裕度。'],
      ['GM=1/|L(jω_π)|，∠L(jω_π)=−180°','ω_π 是相位交越角频率。GM 是倍数，换成分贝用 20log₁₀GM。多个反向交越要逐个考虑。'],
      ['Z=N+P','P 数开环右半平面极点，N 数绕 −1 顺时针净圈数，Z 数闭环右半平面极点；都按重数。落在红点上时需要单独处理。'],
      ['Δφ=−ωL_d·180/π，d_min=min_ω |1+L(jω)|','L_d 表示秒为单位的额外纯滞后。d_min 是沿完整频率轨迹量到的最近距离。']
    ],
    w:[
      {title:'先看 1 倍，再去量角度',only:'hard',ui:'chips / ctls / plot / plot2 / stats',
        how:['蓝线显示开环波特图。拖两幅图或滑块移动同一个角频率，金虚线标单位增益交越，灰虚线标反向交越。上下两图的红点共享你选的频率。先在 0 dB 上找金线，再沿它到下图读角度。','两幅图用同一把横尺。上面看回来的大小，下面看方向。在上面找 1 倍，也就是 0 dB，再顺着金线下去看还差几度才到半圈。'],
        after:['慢表在相同频率会增加落后，也会衰减倍率，所以单位交越略向左移。K=4 的理想测量相位裕度约 38.7°；加入 0.1 s 测量环节后约 25.4°。','同一台电机把 K 调到 4，理想表还能再晚约 39°。换成时间常数 0.1 s 的慢表，余量只剩约 25°。'],
        try:[['拖到金线上方附近，再在理想与慢表两档间换。','金线的频率略变，慢表在该档的角度更近 −180°。'],
          ['去灰线下面找半圈，再在同一横坐标读上图。','慢表这时只回到约 1/3 倍，增益放三倍就到红点。理想测量在有限频率一直未到 −180°。']],why3:use[0],
        init(ui){
          let index=0, point=model[index].m.wc;
          const sel=()=>model[index], to=w=>{point=w;st.set({w},true);refresh();};
          const st=U.controls(ui.ctls,ui.id,[{k:'w',label:'角频率',min:opt.lo,max:opt.hi,v:point,log:true,fmt:w=>U.f(w,2,'rad/s')}],
            ()=>{point=st.w;refresh();});
          const view=Ctl.bode(ui.plot,ui.plot2,()=>{
            const {g,m,curve}=sel(), anchor=(curve.find(q=>q.w>=point)||curve.at(-1)).base;
            const marks=[{w:m.wc,color:'gold'}];
            if(m.wp)marks.push({w:m.wp,color:'mut'});
            return {xr:[opt.lo,opt.hi],curve,marks,levels:{db:0,phase:-180},selected:Ctl.frequencyPoint(g,point,anchor)};
          },to);
          U.chips(ui.chips,[{k:'0',label:'理想测量'},{k:'1',label:'慢表 · 0.1 s'},
            {k:'cross',label:'跳到 1 倍'},{k:'reverse',label:'找 −180°'}],k=>{
            if(k==='cross'||k==='reverse'){to(k==='cross'?sel().m.wc:(sel().m.wp||opt.hi));return;}
            index=+k;to(sel().m.wc);
          },'0');
          function refresh(){
            const {g,m,curve}=sel(), anchor=(curve.find(q=>q.w>=point)||curve.at(-1)).base, q=Ctl.frequencyPoint(g,point,anchor);
            view.redraw();
            readStats(ui.stats,[['当前倍率',U.f(q.mag,3)],['当前方向',U.f(q.phase,1,'°')],
              ['金线 · 相位裕度',U.f(m.pm,1,'°')],['灰线 · 幅值裕度',m.wp?$t`${U.f(m.gm,2)} 倍（${U.f(m.gmDb,2,'dB')}）`:'没有有限反向交越']]);
          }
          refresh();
        }},
      {title:'走完整条线，沿箭头数圈',only:'hard',ui:'chips / chips2 / plot / stats',
        how:['蓝线为正频率，金线为负频率，虚线为闭合轮廓其余段在复平面的像。先把镜头移到 −1 附近，再换全幅看补弧。全幅图用画图时选取的较大绕行半径，使补弧幅值约 13–15；圈数保持。沿箭头走，对 −1 记顺时针正、逆时针负，方向相反的完整圈数会相抵。','红点在平面上。蓝线和金线各走一半，虚线把它们接成一条完整的路。全幅用了画图时选的弯道，方便一起看见红点和补弧。沿箭头走过一整圈再记数，顺着钟走记正，反着钟走记负。'],
        after:['三档的 (P,N,Z) 分别是 (0,0,0)、(0,2,2) 和 (1,−1,0)。开环自己有一个右边极点时，必须由负的净圈数抵消它，闭环才没有右边极点。','第一档没绕红点，第二档绕了两圈。第三档的装置本来就会跑偏，绕的方向也变了。数圈时要把这两个信息一起看。'],
        try:[['换到慢表 K=16，看红点左右；再缩到全幅，找右边的灰弧。','沿完整路线对红点累积两圈。近景的画框截断若干线段；画框外仍沿原来的路径接起来。'],
          ['用第三档数方向，核对开环和闭环各有一个根落在哪里。','箭头对红点逆时针一圈，抵消开环 +1 那个极点的计数；闭环唯一的根在 −1。']],why3:use[2],
        init(ui){
          let index=0, wide=false;
          const view=numberView(ui.plot,()=>wide?examples[index].full:examples[index].curve,()=>wide,()=>null,()=>index);
          U.chips(ui.chips,examples.map((e,i)=>({k:String(i),label:e.label})),k=>{index=+k;refresh();},'0');
          U.chips(ui.chips2,[{k:'close',label:'放大 −1 附近'},{k:'full',label:'全幅与补弧'}],k=>{wide=k==='full';refresh();},'close');
          function refresh(){
            const e=examples[index];
            view.redraw();
            readStats(ui.stats,[['开环右边 P',String(e.p)],['顺时针净圈 N',String(e.curve.turns)],
              ['闭环右边 Z',String(e.curve.turns+e.p)],['直接验根',e.poles],...(wide&&e.indent?[['画图选用的补弧幅值上界',U.f(Math.max(...e.full.bridge.map(p=>p.mag)),1)]]:[])]);
          }
          refresh();
        }},
      {title:'按秒增加等待，检查晃动是不是会退',ui:'chips / ctls / plot / plot2 / stats',
        how:['理想测量 K=4，再串一个纯反馈滞后。上图显示复平面中同一条回路加滞后后的绕行；下图从零状态给单位阶跃，用延迟队列保存过去的电机位置。蓝点标原来单位幅值的频率，红虚线连到 −1。','消息晚到一会儿，指针会怎样？按三个按钮，看摆动是越来越小、一样大，还是越来越大。'],
        after:['纯等待不改变幅值，所以单位增益交越仍在约 2.499 rad/s。把相位裕度 38.7° 换成约 0.675 rad，再除以这个角频率，得到约 0.270 s。临界按钮使用未舍入的数值。','晚到不改变大小，只让方向多落后。约 0.27 s 时 39° 的余量正好用光，指针一直晃下去。'],lite:{hide:['plot'],stat:['相位剩余']},guess:quiz('消息晚到约 0.27 s，指针会怎样？',['很快停住','一直差不多大地晃','慢慢停在原处不动'],1,'按“精确临界”看下面的曲线：一峰接一峰，高矮几乎不变。'),
        try:[['依次按回摆收小、临界、回摆放大。','下图前后两段的摆幅先缩小、再近似相等、再增大。临界的频率图蓝点和红点重合。'],
          ['比较 0.15 s 和临界，观察蓝点绕着哪里移动。','同一频率的倍率固定为 1，因此蓝点沿单位圆动。转过多少取决于等待时间和这一频率。']],why3:use[3],
        init(ui){
          const marks=[{k:'safe',label:'回摆收小 · 0.15 s',v:.15},{k:'edge',label:'精确临界 · 约 0.27 s',v:critical},
            {k:'grow',label:'回摆放大 · 0.35 s',v:.35}];
          let curve=examples[0].curve, point=pointAt(ideal,model[0].m.wc), pts=[],yr=[0,2];
          const st=U.controls(ui.ctls,ui.id,[{k:'L',label:'额外等待',min:0,max:.42,v:0,fmt:x=>U.f(x,4,'s')}],
            ()=>{pick('');refresh();});
          const pick=U.chips(ui.chips,marks,k=>{st.set({L:marks.find(a=>a.k===k).v},true);refresh();},'');
          const plane=numberView(ui.plot,()=>curve,()=>false,()=>point,()=>0,true);
          const time=Ctl.plot(ui.plot2,()=>({xr:[0,24],yr,ylabel:'位置',traces:[trace(pts),trace([[0,1],[24,1]],'gold',[5,4])]}));
          function refresh(){
            const {m}=model[0], L=st.L;
            point=pointAt(ideal,m.wc,L);
            curve=Ctl.nyquist(ideal,{indent:true,delay:L});
            pts=Ctl.delayMotor(4,L,{end:24,dt:.006});
            yr=xyRange([{points:pts}],[0,1]);
            const [a,b]=windows(pts);
            plane.redraw();time.redraw();
            readStats(ui.stats,[['单位倍率处多落后',U.f(m.wc*L*radToDeg,2,'°')],['相位剩余',U.f(m.pm-m.wc*L*radToDeg,2,'°')],
              ['10–16 s 摆幅',U.f(a,3)],['18–24 s 摆幅',U.f(b,3)]]);
          }
          refresh();
        }},
      {title:'检查整条线离红点的最近距离',ui:'chips / ctls / plot / stats',
        how:['在两档都满足 45° 经验相位目标的理想模型上，从不同方向用虚线量到 −1。按钮“找最近”在正频率网格扫描后缩小搜索范围。这个距离不要求测试点位于两条交越线上。','蓝线是各种快慢的信号绕回来的样子，红点是“一样大、正好反向”。按“找最近”，看虚线缩到多短。'],lite:{chip:['0','1','nearest'],stat:['此处距离','最近距离']},guess:quiz('K 从 1 换到 2（多使一倍劲），蓝线离红点会怎样？',['更近','更远','一样'],0,'分别按“找最近”：最近距离从约 0.79 缩到约 0.68。'),
        after:['针对不确定性，应把实际可能的改动带入回路再检查。距离反映所有相位和倍率的组合；数圈回答稳定性，距离回答稳定曲线离红点有多近。两条曲线都可稳定而有不同的灵敏度峰。','线离红点越远，装置稍有变化也不怕；贴得越近，一点变化就可能让它晃不停。'],
        try:[['先按“找最近”，再拖到相位裕度的读数点。','两者通常在不同频率。相位裕度在单位圆上量角，最近距离直接量平面间隔。'],
          ['切换 K=1 和 K=2 并比较最短距离。','两档都达到 45°，但 K=2 的最近距离较短。']],why3:[use[4][0],use[4][1],use[4][2],[['收听设备在某个音调可能比两个常测音调更容易回响。','话筒离音箱太近，某个音调会先啸叫起来。'],use[4][3][1]]],
        init(ui){
          const xr=[.05,45], options=[1,2].map(K=>{
            const g=loop(K), m=Ctl.margins(g), curve=Ctl.nyquist(g,{indent:true});
            const dist=w=>{const p=pointAt(g,w);return Math.hypot(1+p.re,p.im);};
            const grid=Ctl.logGrid(xr[0],xr[1],240), costs=grid.map(dist);
            const i=costs.indexOf(Math.min(...costs));
            let left=grid[Math.max(0,i-1)],right=grid[Math.min(grid.length-1,i+1)];
            for(let j=0;j<25;j++){
              const a=(2*left+right)/3,b=(left+2*right)/3;
              if(dist(a)<dist(b))right=b;else left=a;
            }
            return {g,m,curve,dist,nearest:(left+right)/2};
          });
          let idx=0;
          const sel=()=>options[idx];
          const st=U.controls(ui.ctls,ui.id,[{k:'w',label:'量这一频率',min:xr[0],max:xr[1],v:sel().m.wc,log:true,fmt:w=>U.f(w,2,'rad/s')}],refresh);
          const v=numberView(ui.plot,()=>sel().curve,()=>false,()=>pointAt(sel().g,st.w),()=>0);
          U.chips(ui.chips,[{k:'0',label:'K=1'},{k:'1',label:'K=2'},{k:'nearest',label:'找最近'},{k:'wc',label:'到 1 倍频率'}],k=>{
            if(k==='nearest'||k==='wc'){st.set({w:k==='nearest'?sel().nearest:sel().m.wc});return;}
            idx=+k;st.set({w:sel().m.wc});
          },'0');
          function refresh(){v.redraw();readStats(ui.stats,[['此处距离',U.f(sel().dist(st.w),3)],
            ['最近距离',U.f(sel().dist(sel().nearest),3)],['相位裕度',U.f(sel().m.pm,1,'°')]]);}
          refresh();
        }},
      {title:'最后量一次阶跃超调',only:'hard',ui:'chips / plot / stats',
        how:['选择理想测量 K=1、2、4。蓝色是单位阶跃的闭环位置，红点是首峰。用角度除以 100 快速猜阻尼比，再与从二阶极点算的阻尼和真实曲线相比。三档都渐近稳定，首峰不同。','先看三档在第一次冲得最高时超过目标多少。相位余量读数小的这档，第一下往往冲得更高。用这条线核对工作中真正能接受的冲高。'],
        after:['K=4 的真实阻尼比为 1/√8≈0.354，相位裕度约 38.7°；用经验得到约 0.387，首峰实测超出约 30.5%。只用相位裕度来预测一般高阶系统的超调可能差得更远。','K 调到 4 时，还剩约 39° 的余量，指针第一次多冲约 31%。这里的估法只能帮你猜个大概，最后还要量曲线。'],
        try:[['切换 K=2、K=4，看首峰位置和高度。','增益较大时峰来得较早，且阻尼比较小，冲得更高。']],why3:use[0],
        init(ui){
          const end=12, cases=[1,2,4].map(K=>{
            const g=loop(K),pm=Ctl.margins(g).pm,z=1/Math.sqrt(2*K);
            const time=Math.PI/Math.sqrt(2*K-1),peak=1+Math.exp(-time);
            return {pm,z,time,peak,pts:Ctl.step(Ctl.feedback(g),{end,dt:.02})};
          });
          let n=2;
          const v=Ctl.plot(ui.plot,()=>({xr:[0,end],yr:[0,1.45],ylabel:'位置',traces:[trace(cases[n].pts),trace([[0,1],[end,1]],'gold',[5,4])],
            marks:[{x:cases[n].time,y:cases[n].peak,color:'red'}]}));
          U.chips(ui.chips,[1,2,4].map((k,i)=>({k:String(i),label:$t`K=${k}`})),k=>{n=+k;refresh();},'2');
          function refresh(){
            const c=cases[n];
            v.redraw();readStats(ui.stats,[['相位裕度',U.f(c.pm,1,'°')],['角度除以 100',U.f(c.pm/100,3)],
              ['极点算出的阻尼比',U.f(c.z,3)],['首峰超出目标',U.f((c.peak-1)*100,1,'%')]]);
          }
          refresh();
        }}
    ],
    derive:[
      ['先固定一个符号约定：','从比较点断开，把放大、对象和测量依次乘起来得到 L。测量在负号之前，所以绕行回到比较点参加的是 −L。L=−1 时，−L=+1；该频率的微小正弦走完一圈仍同向同幅。当闭环极点恰落虚轴，此时可能持续振荡，不能归为渐近稳定。'],
      ['在波特图量相位和幅值两种余量：','给回路再增加纯相位落后，先抓住它航程上幅值等于 1 的频率，问还差几度到 −180°。若只放大增益就先抓住反向频率，分母读开环倍率，取倒数。加倍率在 dB 轴上相当于整条曲线平移，因此在反向截面读 0 dB 到原蓝线的差。'],
      ['别把两次交越合成一个频率：','慢表 0.1 s 有两个不同的交越位置。沿上图的 0 dB 找到 ω_c，再从下图读到约 −154.6°。沿下图的 −180° 找到 ω_π=√20 rad/s，再从上图读到约 −9.54 dB。增益放大三倍恰到 K=12，与第 7 章临界档相同。理想测量的相位只在无限高频趋近 −180°，没有有限的反向交越。'],
      ['主课先用计数规则做三次判断：','完整轨迹围绕 −1 的净顺时针圈数记 N；闭环右半平面极点数 Z 等于它加开环右半平面极点数 P。这里先记住怎么用。理想 K=4 的 P=0、N=0。慢表 K=16 的 P=0、N=2。第三例 2/(s−1) 的 P=1、N=−1，因而 Z=0。第三个闭环可直接化成 2/(s+1)；该例表明 P 需要另外数。'],
      ['进阶：原点极点从哪一侧绕开：','s 平面上正频和负频在原点接头。如果 L 的分母含 s，不能代入 s=0。沿正虚轴上行的路径，在原点取右侧小半圆，从 −jε 变为 +jε；原点落在封闭区域之外，因此不记进 P。代入 L≈K/s 后，模约 K/ε，在 L 平面映成从上到下、经过右侧的一条大弧。用“小半圆右绕”时，同时要补上很高频处 s 平面右侧的大半圆，其像在原点附近。把 ε 缩小、外圆增大，凡轨迹没穿红点，净圈数保持。'],
      ['进阶：用半图的教材该怎么读：','国内教材常先画 ω>0 的半条，再由实系数的共轭对称来把半条的方向贡献加倍。镜像半条的遍历顺序也要反过来，若在原点断开须先按本题绕行条件补弧，再得到总净圈数。有些书用穿越负实轴的半次计数；乘二的是带方向的半程贡献。按本章办法把路线闭合一次即可，已经对完整路线数出的 N 直接使用。'],
      ['等待乘频率，量到的是弧度：','额外测量滞后 L_d 把相位改成原相位减 ωL_d。弧度乘 180/π 换成度。在 K=4 的模型，原增益交越约 2.49924 rad/s，38.668° 约合 0.67489 rad，除以交越频率，得到约 0.27004 s。时域仿真把过去的角度放入队列，在所需的两个历史采样间插值；使用更短步长可检验数值耗散。'],
      ['从最好取用的两个余量回到整条曲线：','相位裕度常以 45°–60° 作设计初值，器件变动和性能边界决定最终目标。正的两个读数只约束特定截面；曲线可能斜着从红点旁边经过。把每个频率的复数 1+L 取模，最小者就是最近距离。对稳定回路，灵敏度 S=1/(1+L)，相应的最大幅值为最近距离的倒数，所以距离小会使一段频率的扰动更难压住。'],
      ['独立验算：交越频率可以直接解出来：','理想测量时令 |L(jω)|=1，即 K=ω√(1+0.25ω²)。两边平方得 0.25ω⁴+ω²−K²=0，因此 ω_c²=2(√(1+K²)−1)。K=4 时 ω_c≈2.499 rad/s，相位裕度 90°−arctan(0.5ω_c)≈38.67°，与图上读数一致。'],
      ['同样的角度余量，回路越快，能等的秒数越少：','时滞只在相位上扣 ωL_d，不改幅值，所以交越频率不动，临界等待就是相位裕度（弧度）除以 ω_c。理想测量下 K=1、4、16 的相位裕度约 65.5°、38.7°、20.0°，交越约 0.91、2.50、5.48 rad/s，可等约 1.26、0.27、0.064 s。角度只减到三分之一左右，秒数却缩到约二十分之一。'],
      ['最近距离为什么能给两个余量兜底：','在增益交越处 |L|=1，离红点的距离是 2 sin(PM/2)；在反向交越处 L=−1/GM，距离是 |1−1/GM|。两者都不会小于 d_min，所以只知道 d_min 也能保证 PM≥2 arcsin(d_min/2)，并且 GM>1 时 GM≥1/(1−d_min)。慢表 K=4 的 d_min≈0.368，保证至少 21.2° 和 1.58 倍；实际是 25.4° 和 3 倍。反过来不成立：两个余量都大，曲线仍可能在别处擦近红点。'],
      ['把相位裕度换成阻尼只是快速估计：','γ/100≈ζ 中 γ 用度。用于通常的单位负反馈标准二阶开环，或响应主要由一对欠阻尼极点决定且其余动态、零点影响较小，常在 ζ 约 0.3–0.6 之间作粗估。理想 K=4 时 38.7° 给约 0.387，而分母 s²+2s+8 给 ζ=0.354。需要限制首峰时，回到有同样负载和测量条件的时间曲线量一次。']
    ],
    ex:{t:'慢表电机的增益放大到几倍会临界？',
      stem:'主电机用 0.1 s 测量环节。当前 K=4。要把 K 乘上几才会碰到稳定边界？请先从频率图读倍率，再用闭环的虚轴根独立核对。',
      sol:['开环 L=K/[s(0.5s+1)(0.1s+1)]。置 s=jω，分母的虚部是 ω−0.05ω³；在 ω=√20 rad/s 时虚部为零且实部为 −12。此处确实反向。',
        '因此 L(j√20)=−1/3。要刚好进入红点须再乘 3，即当前幅值裕度是 3 倍，约 9.54 dB。把 K 从 4 调到 12 会到达临界点。要让振荡衰减，K 还得小于 12。',
        '将 K=12 代入闭环分母，乘 20 后有 s³+12s²+20s+240=(s+12)(s²+20)。两虚轴根和所读频率相同，第三根仍在左边。']},
    mis:[
      ['只要相位裕度为正，什么回路都可以用这个数宣布稳定',['有多个交越、开环右边极点或穿到红点时，应沿完整轨迹核对数圈和边界。','只量两个地方，可能漏掉别处擦着红点过去。要看整条线。']],
      ['0.27 s 就是精确临界时间',['0.27 s 只是两位小数的近似；频率和相位参与计算时多保留几位，仿真用约 0.270037 s。','按钮用更细的时间。拖杆显示到小数时，最末一位不能代表真正的边界。'],'hard'],
      ['把超调都归因于相位裕度',['较高阶的闭环可能有其他模态或零点，因而同一裕度下不保证相同的超调。','余量只能让你猜个大概，第一下冲多高还得实际量。']]
    ],
    flow:[['先写开环关系','信号从比较点绕行到返回端','画出信号回来会走哪一圈'],
      ['用图量两个余量','在 1 倍处读角度，在反向处读倍率','先量差多少角，再量还能放大几倍'],
      ['沿整条路查稳定','按方向计进 N，算 Z=N+P','顺着箭头数圈，再加原来会自己走坏的个数'],
      ['把参数变动带回时域','核对滞后、最近距离和阶跃峰','拖过边界看摆动收小、持平、放大']],
    link:[['想知道为什么：数圈能判稳','../变换小课/index.html#ch3'],['游戏模电第 10 章：负反馈与相位裕度','../电子过山车/index.html#ch10'],
      ['游戏模电第 17 章：容性负载与输出隔离电阻','../电子过山车/index.html#ch17']],
    refs:{cn:'自动控制原理常用奈奎斯特判据、相位裕度（相角裕度）及幅值裕度（增益裕度）。',de:'Nyquist-Ortskurve、Phasenrand（也见 Phasenreserve，φ_R）、Amplitudenrand。',en:'Nyquist plot、phase margin (PM)、gain margin (GM)。',
      diff:'本章约定顺时针为正。比较不同教材写出的圈数公式时，先核对方向和半图计数定义。运放容性负载模型也会新增相位落后，可在第 17 章试输出隔离电阻，再和第 10 章负反馈的量法对照。'},
    key:[['对两个交越读余量','w0'],['放大红点附近并数圈','w1'],['直接验证滞后的临界点','w2']],
    sum:'复数 −1 同时代表单位幅值与反向。先读两个裕度，再数完整路线的圈并结合开环右边极点。用时域响应和最近距离复核设计。',
    sumS:'绕一圈回来正好反向又一样大，晃动就停不下来。离这一点越远，余量越大。',
    cheat:[['到 1 倍看还差几度','相位裕度'],['到 −180° 看还能放大几倍','幅值裕度'],
      ['顺时针为正，Z=N+P','数闭合曲线绕 −1 的净圈'],['每多等一秒扣掉 ω 弧度','角频率越快，等待越费相位']],
    quiz:[quiz('理想测量、K=4 的回路，额外等待从 0.15 s 加到 0.35 s，指针的晃动会怎样？',['收得更快','越晃越大','没有变化'],1,'消息越晚，纠偏越容易顺着晃的方向推。超过约 0.27 s 就越晃越大。'),
      quiz('纯滞后增加后，同一节奏的开环幅值怎样变？',['变大','变小','保持原倍率'],2,'晚到只是晚，大小没有变，多出来的是落后的角度。'),
      quiz('两个回路都停得住，一条蓝线离红点很远，另一条擦着红点过。装置有点变化时，哪个更稳当？',['离得远的','擦着红点的','一样稳当'],0,'离红点远，装置变一点也碰不到它。'),
      {...quiz('在开环波特图上，读相位裕度时以什么频率起步？',['幅值 1 倍处','相位 −180° 处','闭环谐振峰处'],0,'先满足幅值恰好够回到原样。'),hard:true},
      {...quiz('顺时针为正。P=1，沿完整曲线逆时针一圈，Z 是几？',['0','1','2'],0,'净圈数 N=−1，所以 Z=0。'),hard:true}]
  });
})();
