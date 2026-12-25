/* English pack: course framework (buttons, headings, hints shared by all courses). Key = Chinese source text. */
I18N.vars({ '--t-done': '"  ✓ completed"' });
I18N.add({
  /* core */
  '播放倍速': 'Playback speed', '播放倍速 ${0}': 'Playback speed ${0}', '调整动画播放速度': 'Change the animation speed', '速度': 'Speed',
  '复位：换一张新纸': 'Reset: new sheet', '记录纸满了，已停笔。复位后可以继续。': 'The sheet is full and the pen has stopped. Reset to go on.', '正在记录…': 'Recording…', '已经稳定。时间停着，等你下一步操作。': 'Settled. Time is paused until your next action.',
  '自测': 'Self-check', '对。': 'Correct. ', '不对。': 'Not quite. ',
  /* chapter */
  '第 ${0} 章': 'Chapter ${0}', '学它有什么用：': 'What it is good for: ', '为什么需要它：': 'Why we need it: ', '它能做什么：': 'What it can do: ', '用在哪：': 'Where it is used: ', '日常：': 'Everyday: ', '工厂／现场：': 'Factory / on site: ',
  '先猜再看：': 'Guess first: ', '试一试：先猜结果，再动手，最后点开对答案': 'Try it: guess the result first, then do it, and finally open the answer', '应该看到什么': 'What you should see',
  '例题：': 'Worked example: ', '看解答': 'Show solution', '进阶': 'Advanced', '基础': 'Basics', '比喻：': 'Analogy: ', '比喻': 'Analogy',
  '先想一个问题': 'Think about this first', '先凭直觉选一个，点了马上告诉你对不对。': 'Pick one by gut feeling. You’ll see right away whether it’s correct. ', '现在就看为什么': 'See why now', '绿框的那个才对。': 'The one in the green frame is correct.', '先自己想一想。': 'Think it over first. ', '章末会回答这个问题。': 'The end of the chapter answers this question.',
  '学完这一章，你能回答：': 'After this chapter you can answer:', '回到开头的问题': 'Back to the opening question', '你开头选的：': 'Your first choice: ', '更准确的是：': 'More accurate: ',
  '直觉': 'Intuition', '关键公式': 'Key equations', '打个比方': 'An analogy', '推导要点': 'Key points of the derivation',
  '实验台任务：照着做一遍': 'Lab tasks: try them yourself', '重点': 'Key', '每个任务先自己预测会发生什么，再动手，最后点开对答案。': 'For each task, predict what will happen, then do it, and finally open the answer.',
  '误解：': 'Misconception: ', '教材对照': 'Textbook comparison', '国内：': 'Chinese: ', '德国：': 'German: ', '英美：': 'Anglo-American: ', '写法差异：': 'Notation differences: ', '和别的课的联系：': 'Links to other courses: ',
  '本章一图：因果链': 'Chapter at a glance: cause-and-effect chain', '从左到右，每格是这一章的一个关键画面。': 'From left to right, each tile is a key visual from this chapter.', '本章一图': 'Chapter at a glance',
  '进阶内容，第一次学可以先跳过': 'Advanced material; you can skip it on a first pass', '展开 ▾': 'Show ▾', '收起 ▴': 'Hide ▴',
  '本章 3 个重点': '3 key points of this chapter', '（硬核里有对应的进阶图）': ' (there is a matching advanced figure in Hard Core)',
  '本章怎么学：': 'How to study this chapter: ', '① 先看下面的 3D 讲解，用 ▶ 一步步往下点（每一步只多一样新东西）；② ': '① First watch the 3D explanation below and step through with ▶ (each step adds one new thing); ② ',
  '拖动标了 ${0} 的交互图，验证自己的理解；': 'drag the interactive figures marked ${0} to check your understanding; ', '最后做自测，全对就算学完；想练手，再做后面的习题。': 'finally take the self-check. All correct means you have finished. For more practice, work through the exercises after it. ',
  '遇到蓝色虚线的词，点一下就有通俗解释。': 'Click any word with a blue dashed underline for a plain explanation.', '蓝色虚线的词可以点开看解释；进阶内容默认折叠。': 'Words with a blue dashed underline open an explanation; advanced material is folded by default.',
  '先看过这些会更轻松：': 'It will be easier if you have seen these first: ', '一句话记住：': 'Remember in one sentence: ',
  '✓ 本章习题全部做对，已记为学完。': '✓ All exercises in this chapter solved, chapter marked as done.',
  '✓ 本章自测全对，已记为学完。': '✓ All self-check questions correct; this chapter is marked as completed. ', '接着学：': 'Next: ', '去看公式速查卡 →': 'Go to the formula cheat sheet →', '首页': 'Home', '公式速查卡': 'Formula cheat sheet',
  /* home, appendices */
  '第一次来？选一条路': 'First time here? Pick a route', '实验台': 'Lab bench',
  '考前复习：直接看 <a href="#cheat">公式速查卡</a>。每章自测全对会自动记为"学完"，导航栏和下面的路线上会出现 ✓（只记在这台设备的浏览器里）。': 'Before an exam: go straight to the <a href="#cheat">formula cheat sheet</a>. When you get a whole self-check right, the chapter is marked as completed and a ✓ appears in the navigation and in the route below (stored only in this browser).',
  '学习路线': 'Learning route', '只看每章标 <span class="tag b">基础</span> 的内容，就能走完一条完整的入门路线；<span class="tag a">进阶</span> 覆盖国内和德国本科这门课的考试范围。': 'Reading only the parts marked <span class="tag b">Basics</span> gives you a complete introduction; <span class="tag a">Advanced</span> covers what Chinese and German undergraduate exams ask in this subject.',
  '两种读法：软核和硬核': 'Two ways to read: Soft Core and Hard Core', '右上角随时切换。两种读法用的是同一套交互图、同一个模型，只换讲法。': 'Switch at any time in the top right corner. Both use the same interactive figures and the same model; only the explanation changes.', '硬核：公式、推导、例题': 'Hard Core: equations, derivations, worked examples',
  '比喻在哪里会误导你': 'Where analogies mislead you', '任何比喻都有"推不下去"的地方。下面每个比喻，先说它帮你想通了什么，再说在哪类题上容易推错，最后给一个换着用的第二个比喻。做题推不通时，回来看一眼。': 'Every analogy breaks down somewhere. For each one below: what it helps you understand, where it misleads, and a second analogy to switch to. Come back here when a problem will not work out.',
  '帮你想通了': 'What it helps you understand', '在哪类题上会推错': 'Where it misleads', '换一个比喻': 'Another analogy', '附录': 'Appendix',
  '公式速查卡：每章只留最该记住的': 'Formula cheat sheet: only what is most worth remembering from each chapter', '考前、实习时翻这一页就够了。左边是公式，右边是它在说什么。每章最上面一行是"一句话记住"。': 'One page for exams and internships. The equation is on the left, what it says is on the right. The top line of each chapter is the one sentence to remember.', '去本章 →': 'Go to this chapter →',
  '中文': 'Chinese', '术语表：': 'Glossary: ', '读德国讲义、看英文资料、和中文同学讨论时，同一个概念有三种叫法。下面按章节排列，可以搜索任一语言。': 'The same idea has three names in German lecture notes, English sources and Chinese textbooks. Sorted by chapter; you can search in any language.',
  '搜索任一语言的写法': 'Search in any language', '搜索术语': 'Search terms', '符号对照': 'Symbol comparison', '章节': 'Chapter', '没有找到，换个写法试试。': 'Nothing found; try another spelling.',
  '物理量': 'Quantity', '国内教材常见': 'Common in Chinese textbooks', '德国教材常见': 'Common in German textbooks', '英美教材常见': 'Common in English textbooks', '本站写法': 'Notation used here',
  '难度': 'Level', '比喻为主，不出推导': 'Mostly analogies, no derivations', '软核': 'Soft Core', '硬核': 'Hard Core', '公式、推导、例题、国内外教材写法': 'Equations, derivations, examples, textbook notation', '语言': 'Language', '回到全部课程': 'Back to all courses', '全部课程': 'All courses', '速查卡': 'Cheat sheet', '术语表': 'Glossary',
  '面向本科生的入门教程，不绑定任何一本教材。图里的曲线和读数由页面内的模型实时计算，用来理解趋势；具体器件以数据手册为准。': 'An introduction for undergraduates, not tied to any single textbook. Curves and readings are computed live by the models in this page and are meant to show trends; for real parts, trust the datasheet.',
  /* exercises */
  '提高': 'Intermediate', '综合': 'Challenge', '填数': 'Fill in the number', '给个提示': 'Give me a hint', '看解答第 1 步': 'Show step 1 of the solution', '全部展开': 'Show all steps', '换一组数字': 'New numbers', '解答完': 'End of solution', '看第 ${0} 步（共 ${1} 步）': 'Show step ${0} of ${1}',
  '检验：': 'Check: ', '这类题怎么做：': 'How to solve this type: ', '最容易错在：': 'Most common mistake: ', '答案：${0}': 'Answer: ${0}', '提示 ${0}：': 'Hint ${0}: ', '不对，再想想。': 'Not yet, think again.',
  '大小对了，正负号反了：检查参考方向。': 'Right size, wrong sign: check the reference direction.', '差了 1000 倍：检查单位（m、k、µ）。': 'Off by a power of 1000: check the units (m, k, µ).', '差了 √2 倍：有效值和峰值弄混了？': 'Off by √2: RMS and peak value mixed up?', '差了 √3 倍：线值和相值弄混了？': 'Off by √3: line and phase values mixed up?', '正好差 2 倍：再看一遍式子。': 'Exactly a factor of 2 off: look at the equation again.',
  '习题': 'Exercises', '共 ${0} 题：基础 ${1}、提高 ${2}、综合 ${3}。先自己算，填数后立刻告诉你对不对；卡住了先看提示，再一步步看解答，图会跟着解答变。': '${0} exercises: ${1} basic, ${2} intermediate, ${3} challenging. Work it out yourself first; your number is checked at once. If you are stuck, take a hint, then open the solution step by step. The figure follows along.', '按知识点筛选': 'Filter by topic', '全部难度': 'All levels',
  /* glossary */
  '返回': 'Back', '关闭': 'Close',
  /* 3D */
  '3D 库没有加载成功（assets/vendor/three.min.js 未找到）。下面的 2D 交互图不受影响。': 'The 3D library did not load (assets/vendor/three.min.js was not found). The 2D interactive diagrams below are unaffected.',
  '续流二极管': 'Freewheeling diode', '旁路单向阀': 'Bypass check valve', '开关两端电压': 'Voltage across the switch', '阀门两端压差': 'Pressure difference across the valve', '开关': 'Switch', '阀门': 'Valve', '二极管': 'Diode', '单向阀': 'Check valve', '电感电流': 'Inductor current', '长水管流量': 'Long-pipe flow', '电流': 'Current', '流量': 'Flow',
  '上母线': 'Upper DC bus', '上总管': 'Upper main', '下母线': 'Lower DC bus', '下总管': 'Lower main', '母线': 'DC bus', '总管': 'Main', '电压': 'Voltage', '压力': 'Pressure', '输出': 'Output', '出水': 'Outflow',
  '暂停 / 继续': 'Pause / resume', '复位视角': 'Reset view', '左键拖动：旋转 · Shift + 左键拖动：平移 · Ctrl + 滚轮：缩放': 'Drag: rotate · Shift + drag: pan · Ctrl + wheel: zoom', '正在载入 3D…': 'Loading 3D…', '3D 讲解': '3D explanation', '上一步': 'Previous step', '下一步': 'Next step', '接着拖下面的交互图，验证一下 ↓': 'Drag the interactive diagram below to check it for yourself ↓', '点这里看下一步': 'Click here to see the next step',
  '⏱ 现在是 ${0}× 倍速：动画比上面写的再慢 ${1} 倍。': '⏱ Now at ${0}× speed: the animation is another ${1} times slower than stated above.', '⏱ 现在是 ${0}× 倍速：动画比上面写的快 ${1} 倍。': '⏱ Now at ${0}× speed: the animation is ${1} times faster than stated above.',
  '常见误解：': 'Common misconception: ', '学它有什么用': 'What it is good for', '这一步要回答：': 'This step answers: ', '比喻不准的地方：': 'Where the analogy falls short: ', '这一步简化了什么：': 'What this step simplifies: ', '回顾这 ${0} 步（点标题可回到那一步）：': 'Review these ${0} steps (click a title to go back): ',
  '先猜一猜：': 'Guess first: ', '猜完再看动画和讲解。': 'Guess, then watch the animation and explanation.', '你猜的：': 'Your guess: ', '对了': 'Correct', '正确答案：': 'Correct answer: ',
  /* schematics */
  '国内@@画法': 'China', '德国@@画法': 'Germany', '英美@@画法': 'US / UK', '电路符号画法': 'Symbol style', '电路图': 'Circuit diagram',
  '这一章还没学？先去看讲解 →': 'Haven\'t studied this chapter yet? See the explanation first →',
  '本章要用的公式：先自己回忆，忘了再点开': 'Formulas for this chapter: try to recall them first, open if you need to',
  '选一章开始': 'Pick a chapter',
  '每张卡片下面写着题数和你做对了几题；一章全部做对，卡片上会出现 ✓（只记在这台设备的浏览器里）。': 'Each card shows how many problems there are and how many you have solved. Once a whole chapter is solved, a ✓ appears (stored only in this browser).',
  '${0} 题，已做对 ${1} 题': '${0} problems, ${1} solved'
});
