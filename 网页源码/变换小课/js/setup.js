Course.setup({
  root: '../../',
  title: '变换小课', sub: '复变函数和三种变换，为自动控制准备',
  accent: 'blue', softTip: '跟着一支会转会伸缩的箭头走，数字都在图上。',
  home: {
    kicker: '变换小课',
    h: '傅里叶、拉普拉斯、Z：为什么可以那样算',
    p: '控制入门里，变换表查了就能用。这门小课回答“为什么”：先看复数怎样转和伸，再看一张平面怎样搬到另一张平面，然后学会数圈和绕圈积分。有了这两样，三种变换就是同一件事的三种用法。一共八章，不需要先学过复变函数。',
    paths: [
      { t: '只想看懂奈奎斯特', p: '从转动到数圈，三章读完就明白圈数为什么能判稳。', go: ['ch1', 'ch2', 'ch3'] },
      { t: '只想看懂三种变换', p: '先认箭头，再依次读傅里叶、拉普拉斯和 Z。', go: ['ch1', 'ch5', 'ch6', 'ch7', 'ch8'] },
      { t: '想会用留数算反变换', p: '先学极点和绕圈积分，再拿它变回时间曲线。', go: ['ch2', 'ch4', 'ch6', 'ch7'] },
      { t: '从头读到尾', p: '八章，一章只加一样新东西。', go: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8'] }
    ],
    soft: { t: '软核', p: '全课只用一个比喻：一支会转、会伸缩的箭头。', rows: [
      ['复数', '一支箭头'], ['相乘', '跟着再转一下、伸一下'], ['极点', '帐篷杆，把地形顶起来'],
      ['积分', '一路走，一路把小箭头接起来'], ['变换', '拿不同转速的箭头去对，看哪种对得上'], ['收敛域', '压得住的范围']
    ] },
    hard: ['每个结论写明成立条件，不需要的定理不展开。', '每个变换都变过去、再变回来，和直接解叠在一起核对。']
  },
  syms: [
    ['虚数单位', 'j（数学书 i）', 'j', 'j', 'j'], ['单位阶跃', 'ε(t) 或 1(t)', 'σ(t) 或 ε(t)', 'u(t)', '1(t)'],
    ['傅里叶变换', 'F(jω)', 'F(jω)', 'F(ω) 或 F(f)', 'X(jω)'], ['收敛域', '收敛域', 'Konvergenzbereich', 'ROC', 'ROC'],
    ['采样周期', 'T 或 T_s', 'T_A', 'T_s', 'T'], ['离散时间', 'k 或 n', 'k', 'n', 'k']
  ]
});
Gloss.add([
  [['复数'], '一支从原点出发的箭头：横、竖两个坐标，或者长度和角度。', 'komplexe Zahl', 'complex number', 1],
  [['共轭'], '横坐标不变，竖坐标换号，等于对着横轴照镜子。', 'konjugiert komplex', 'complex conjugate', 1],
  [['欧拉公式'], 'e^{jθ} 就是长度 1、转过 θ 弧度的箭头。', 'Eulersche Formel', "Euler's formula", 1],
  [['弧度'], '用弧长除以半径量角度，一整圈是 2π。', 'Radiant', 'radian', 1],
  [['复变函数'], '输入一个复数、输出一个复数的规则，相当于把一张平面搬到另一张平面。', 'komplexe Funktion', 'complex function', 2],
  [['解析', '解析函数'], '在每一点附近都像“转一下、伸一下”，而且往哪个方向走结果都一样。', 'holomorph', 'analytic', 2],
  [['极点'], '分母为零、函数值冲向无穷大的孤立点。', 'Polstelle', 'pole', 2],
  [['零点'], '函数值等于零的点。', 'Nullstelle', 'zero', 2],
  [['辐角原理'], '沿一圈走，函数值绕原点的净圈数等于圈里的零点数减极点数。', 'Argumentprinzip', 'argument principle', 3],
  [['奈奎斯特判据'], '用开环频率曲线绕 −1 点的圈数，加上开环右半平面的极点数，判断闭环稳不稳。', 'Nyquist-Kriterium', 'Nyquist criterion', 3],
  [['围线'], '积分时走的那条首尾相接的路。', 'geschlossener Weg', 'contour', 4],
  [['柯西积分定理'], '圈里没有极点，绕一圈的积分就是零。', 'Integralsatz von Cauchy', "Cauchy's integral theorem", 4],
  [['留数'], '极点附近 1/(s − a) 那一项的系数，绕它一圈只剩下它乘 2πj。', 'Residuum', 'residue', 4],
  [['留数定理'], '绕一圈的积分等于 2πj 乘圈里所有留数的和。', 'Residuensatz', 'residue theorem', 4],
  [['频谱'], '信号里每个频率各有多少、各自早晚多少。', 'Spektrum', 'spectrum', 5],
  [['傅里叶级数'], '把周期信号拆成平均值和基频整数倍的正弦。', 'Fourierreihe', 'Fourier series', 5],
  [['傅里叶变换'], '把不重复的信号拆成连续排开的频率。', 'Fourier-Transformation', 'Fourier transform', 5],
  [['带宽'], '主要成分占用的频率范围。用之前要说清按哪条线量。', 'Bandbreite', 'bandwidth', 5],
  [['拉普拉斯变换'], '先用 e^{−σt} 压一压信号，再做傅里叶变换。', 'Laplace-Transformation', 'Laplace transform', 6],
  [['收敛域'], '变换积分或求和算得出有限值的那片区域。', 'Konvergenzbereich', 'region of convergence', 6],
  [['部分分式'], '把一个分式拆成几个能查表的小分式。', 'Partialbruch', 'partial fraction', 6],
  [['单边变换'], '只从零时刻往后算的变换。', 'einseitige Transformation', 'one-sided transform', 6],
  [['采样'], '每隔一段固定时间读一次数。', 'Abtastung', 'sampling', 7],
  [['Z 变换'], '给第 k 个样本乘 z^{−k}，再全部加起来。', 'z-Transformation', 'Z-transform', 7],
  [['单位圆'], '到原点距离为 1 的圆，对应 s 平面的虚轴。', 'Einheitskreis', 'unit circle', 7],
  [['混叠'], '不同频率采样后得到同一串数，再也分不开。', 'Aliasing', 'aliasing', 7],
  [['离散傅里叶变换', 'DFT'], '对有限个样本算有限个频率。', 'diskrete Fourier-Transformation', 'discrete Fourier transform', 8],
  [['快速傅里叶变换', 'FFT'], '算 DFT 的省事办法，结果相同，乘法少得多。', 'schnelle Fourier-Transformation', 'fast Fourier transform', 8],
  [['频谱泄漏'], '截取的一段不是整数个周期，一个频率的能量摊到旁边几格。', 'Leck-Effekt', 'spectral leakage', 8]
]);
