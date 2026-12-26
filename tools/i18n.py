# -*- coding: utf-8 -*-
"""语言包检查工具（只用 Python 标准库）。

  python tools/i18n.py check 网页源码/电路            列出每种语言缺的、多余的词条
  python tools/i18n.py missing 网页源码/电路 en       把缺的词条打印成可以直接补译文的包文件
  python tools/i18n.py check                         检查全部课程和公共框架
  python tools/i18n.py export 网页源码/电路 目录       把还没翻译的词条按源文件导出成清单：每行「编号|中文」
  python tools/i18n.py import 网页源码/电路 目录       把译好的清单拼成语言包（先核对，有错就不写）

规则（和 assets/js/i18n.js 一致）：
  · JS 里含中文的普通字符串：$t('…') 或直接交给公共框架的函数，整个字符串就是词条；
  · 带数值的模板字符串必须写成 $t`…${x}…`，词条里写 ${0}、${1}；不带 $t 的会报错；
  · $h`…` 和 index.html 里的 HTML：凡是自己直接含中文的元素，它的内部 HTML 是一条词条。
"""
import io
import json
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CJK = re.compile('[\u3001-\u303f\u3400-\u9fff\uff00-\uffef]')
KIT = 'assets/kit'
LANGS = ('en', 'de')
KEYWORDS = {'return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'do', 'else', 'instanceof', 'yield', 'await'}


# ------------------------------------------------------------------ JS 分词
class Tok:
    __slots__ = ('k', 'a', 'z', 'v', 'parts')

    def __init__(self, k, a, z, v=None, parts=None):
        self.k, self.a, self.z, self.v, self.parts = k, a, z, v, parts   # 种类、起、止、值、模板的各段

    def __repr__(self):
        return '%s[%d:%d]%r' % (self.k, self.a, self.z, self.v)


ESC = {'n': '\n', 't': '\t', 'r': '\r', 'b': '\b', 'f': '\f', 'v': '\v', '0': '\0', '\n': ''}


def cook(s):
    """JS 字符串里的转义 → 真正的字符"""
    if '\\' not in s:
        return s
    out, i = [], 0
    while i < len(s):
        c = s[i]
        if c != '\\':
            out.append(c)
            i += 1
            continue
        c = s[i + 1]
        if c == 'u':
            if s[i + 2] == '{':
                j = s.index('}', i)
                out.append(chr(int(s[i + 3:j], 16)))
                i = j + 1
            else:
                out.append(chr(int(s[i + 2:i + 6], 16)))
                i += 6
        elif c == 'x':
            out.append(chr(int(s[i + 2:i + 4], 16)))
            i += 4
        else:
            out.append(ESC.get(c, c))
            i += 2
    return ''.join(out)


NUM = re.compile(r'0[xXbBoO][\da-fA-F]+|(?:\d[\d_]*\.?\d*|\.\d+)(?:[eE][+-]?\d+)?n?')
IDENT = re.compile(r'[A-Za-z_$\u00aa-\uffff][\w$\u00aa-\uffff]*')
OPS = re.compile(r'>>>=|\.\.\.|===|!==|\*\*=|<<=|>>=|>>>|&&=|\|\|=|\?\?=|=>|==|!=|<=|>=|&&|\|\||\?\?|\?\.(?!\d)|\+\+|--|\+=|-=|\*=|/=|%=|&=|\|=|\^=|<<|>>|\*\*|[{}()\[\];,<>+\-*/%&|^!~?:=.@#]')


def lex(s, i=0, inner=False):
    """→ (记号列表, 结束位置)。inner：在模板的 ${ } 里，遇到配对的 } 就停"""
    out, depth, n = [], 0, len(s)

    def regex_ok():
        if not out:
            return True
        t = out[-1]
        if t.k == 'id':
            return t.v in KEYWORDS
        return t.k == 'op' and t.v not in (')', ']', '}', '++', '--')

    while i < n:
        c = s[i]
        if c in ' \t\r\n\u3000\u00a0\ufeff':
            i += 1
        elif s.startswith('//', i):
            j = s.find('\n', i)
            i = n if j < 0 else j
        elif s.startswith('/*', i):
            i = s.index('*/', i) + 2
        elif c in '\'"':
            j = i + 1
            while s[j] != c:
                j += 2 if s[j] == '\\' else 1
                if s[j - 1] == '\n' and s[j - 2] != '\\':
                    raise SyntaxError('字符串没有结束: ' + s[i:i + 60])
            out.append(Tok('str', i, j + 1, cook(s[i + 1:j])))
            i = j + 1
        elif c == '`':
            parts, j, k = [], i + 1, i + 1
            while s[j] != '`':
                if s[j] == '\\':
                    j += 2
                elif s.startswith('${', j):
                    parts.append(('s', k, j, cook(s[k:j])))
                    toks, e = lex(s, j + 2, True)
                    parts.append(('e', j, e + 1, toks))
                    j = k = e + 1
                else:
                    j += 1
            parts.append(('s', k, j, cook(s[k:j])))
            out.append(Tok('tpl', i, j + 1, None, parts))
            i = j + 1
        elif c.isdigit() or (c == '.' and i + 1 < n and s[i + 1].isdigit()):
            m = NUM.match(s, i)
            out.append(Tok('num', i, m.end(), m.group()))
            i = m.end()
        elif c == '/' and regex_ok():
            j, cls = i + 1, False
            while s[j] != '/' or cls:
                if s[j] == '\\':
                    j += 1
                elif s[j] == '[':
                    cls = True
                elif s[j] == ']':
                    cls = False
                j += 1
            j += 1
            while j < n and s[j].isalpha():
                j += 1
            out.append(Tok('re', i, j, s[i:j]))
            i = j
        else:
            m = IDENT.match(s, i)
            if m:
                out.append(Tok('id', i, m.end(), m.group()))
                i = m.end()
                continue
            m = OPS.match(s, i)
            if not m:
                raise SyntaxError('不认识的字符 %r（位置 %d）: %r' % (c, i, s[max(0, i - 40):i + 20]))
            v = m.group()
            if inner:
                if v == '{':
                    depth += 1
                elif v == '}':
                    if depth == 0:
                        return out, i
                    depth -= 1
            out.append(Tok('op', i, m.end(), v))
            i = m.end()
    return out, i


def ws(s):
    return re.sub(r'\s+', ' ', s).strip()


# ------------------------------------------------------------------ HTML 分段
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
ATTR = ('title', 'aria-label', 'placeholder', 'alt')


class Node:
    __slots__ = ('tag', 'attrs', 'a', 'b', 'c', 'z', 'kids', 'own', 'up')

    def __init__(self, tag, attrs, a, b, up):
        self.tag, self.attrs, self.a, self.b, self.up = tag, attrs, a, b, up   # b = 内容起点，c = 内容终点
        self.c = self.z = None
        self.kids, self.own = [], False


class Tree(HTMLParser):
    def __init__(self, src):
        super().__init__(convert_charrefs=False)
        self.src = src
        self.lines = [0] + [m.end() for m in re.finditer('\n', src)]
        self.top = Node('#root', {}, 0, 0, None)
        self.cur = self.top
        self.feed(src)
        self.close()
        while self.cur is not self.top:
            self.shut(len(src), len(src))
        self.top.c = self.top.z = len(src)

    def off(self):
        ln, col = self.getpos()
        return self.lines[ln - 1] + col

    def shut(self, c, z):
        self.cur.c, self.cur.z = c, z
        self.cur = self.cur.up

    def handle_starttag(self, tag, attrs):
        a = self.off()
        text = self.get_starttag_text()
        n = Node(tag, dict(attrs), a, a + len(text), self.cur)
        self.cur.kids.append(n)
        if tag in VOID or text.endswith('/>'):
            n.c = n.z = n.b
        else:
            self.cur = n

    handle_startendtag = handle_starttag

    def handle_endtag(self, tag):
        a = self.off()
        p = self.cur
        while p is not self.top and p.tag != tag:
            p = p.up
        if p is self.top:
            return
        while self.cur is not p:
            self.shut(a, a)
        z = self.src.index('>', a) + 1
        self.shut(a, z)

    def handle_data(self, d):
        if CJK.search(d):
            self.cur.own = True


def units(src):
    """→ [(起, 止, 词条, 场合)]，外加属性词条 [文字]"""
    t, out, attr = Tree(src), [], []

    def go(n):
        if n.tag in ('script', 'style', 'template'):
            return
        for a in ATTR:
            v = n.attrs.get(a)
            if v and CJK.search(v):
                attr.append(v)
        if n is not t.top and (n.own or 'data-t' in n.attrs):
            out.append((n.b, n.c, ws(src[n.b:n.c]), n.attrs.get('data-t') or None))
            for k in n.kids:
                deep(k)
            return
        for k in n.kids:
            go(k)

    def deep(n):
        for a in ATTR:
            v = n.attrs.get(a)
            if v and CJK.search(v):
                pass                                  # 已经包含在整段译文里
        for k in n.kids:
            deep(k)

    go(t.top)
    if t.top.own:
        out.append((0, len(src), ws(src), None))
    return out, attr


# ------------------------------------------------------------------ 收集词条
def second(toks, i):
    """第 i 个记号是不是 $t(…, '场合') 里的场合"""
    if i < 4 or toks[i - 1].v != ',' or i + 1 >= len(toks) or toks[i + 1].v != ')':
        return False
    d, j = 0, i - 2
    while j >= 0:
        v = toks[j].v if toks[j].k not in ('str', 'tpl') else ''
        if v in (')', ']', '}'):
            d += 1
        elif v in ('(', '[', '{'):
            if d == 0:
                return v == '(' and j > 0 and toks[j - 1].v == '$t'
            d -= 1
        elif v == ',' and d == 0:
            return False
        j -= 1
    return False


def owner(toks, i):
    """第 i 个记号所在的最近一次函数调用 → (函数名, 最外层属性名, 从里到外的括号)；中间隔着函数体就到此为止"""
    d, j, prop, br = 0, i - 1, None, []
    while j >= 0:
        v = toks[j].v if toks[j].k not in ('str', 'tpl') else ''
        if v in (')', ']', '}'):
            d += 1
        elif v in ('(', '[', '{'):
            if d:
                d -= 1
            else:
                br.append((v, j))
                p = toks[j - 1] if j else None
                if v == '(':
                    if p and p.k == 'id' and p.v not in KEYWORDS:
                        return ((toks[j - 3].v + '.' if j >= 3 and toks[j - 2].v == '.' and toks[j - 3].k == 'id' else '') + p.v, prop, br)
                    return None, prop, br
                if v == '{' and p and p.v in (')', '=>'):
                    return None, prop, br
                if p and p.v == ':' and j >= 2 and toks[j - 2].k == 'id':
                    prop = toks[j - 2].v
        j -= 1
    return None, prop, br


def keys_js(src, where):
    """→ {词条: 出处}, [错误]"""
    found, errs = {}, []

    def line(p):
        return src.count('\n', 0, p) + 1

    def add(k, ctx, p):
        if k and (CJK.search(k) or ctx):
            found.setdefault(k + ('@@' + ctx if ctx else ''), '%s:%d' % (where, line(p)))

    def run(toks):
        for i, t in enumerate(toks):
            prev = toks[i - 1] if i else None
            if t.k == 'str':
                # $t('…', '场合')
                ctx = None
                if i >= 2 and toks[i - 2].k == 'id' and toks[i - 2].v == '$t' and prev.v == '(' and i + 2 < len(toks) and toks[i + 1].v == ',' and toks[i + 2].k == 'str':
                    ctx = toks[i + 2].v
                if second(toks, i):
                    continue
                if i >= 2 and prev.v == '(' and toks[i - 2].v == 'in' and i >= 4 and toks[i - 4].v == '$t':
                    continue
                if not CJK.search(t.v) and not ctx:
                    continue
                if prev and prev.k == 'op' and prev.v in ('{', ',') and i + 1 < len(toks) and toks[i + 1].v == ':':
                    continue                              # 对象的键按中文原文匹配，不用译
                fn, prop, br = owner(toks, i)
                if fn == 'I18N.link' or (fn == 'District.add' and prev.v == ':' and toks[i - 2].v == 'dir'):
                    continue                              # 站内网址和课程文件夹名，不是给人看的文字
                if fn == 'U.stats' and prev.v == ':' and toks[i - 2].v == 'k':
                    continue                              # 读数的 k 只用来找软核说法
                if fn == 'Course.setup' and prop == 'terms':
                    continue                              # 术语表自带三种语言
                if fn == 'Gloss.add' and len(br) >= 4:    # [[名称, 别名…], 解释, …]：只译第一个名称
                    if prev.v == '[':
                        ctx = '术语'
                    else:
                        continue
                add(t.v, ctx, t.a)
            elif t.k == 'tpl':
                tag = prev.v if prev and prev.k == 'id' and prev.v in ('$t', '$h') and prev.z == t.a else None
                ctx = None
                if prev and prev.v == ')' and i >= 6 and toks[i - 5].v == '$t' and toks[i - 3].v == 'in' and toks[i - 1].z == t.a:
                    tag, ctx = '$t', toks[i - 2].v if toks[i - 2].k == 'str' else None
                if prev and prev.v == ')' and i >= 5 and toks[i - 2].k == 'str' and toks[i - 3].v == '(' and toks[i - 4].v == 'in' and toks[i - 6].v == '$t':
                    tag, ctx = '$t', toks[i - 2].v
                txt = [p for p in t.parts if p[0] == 's']
                exp = [p for p in t.parts if p[0] == 'e']
                if tag == '$h':
                    if exp:
                        errs.append('%s:%d  $h 里不能有 ${…}' % (where, line(t.a)))
                    us, at = units(txt[0][3])
                    for u in us:
                        add(u[2], u[3], t.a)
                    for v in at:
                        add(v, None, t.a)
                elif tag == '$t' or not exp:
                    k = txt[0][3]
                    for n, p in enumerate(txt[1:]):
                        k += '${%d}' % n + p[3]
                    add(k, ctx, t.a)
                elif any(CJK.search(p[3]) for p in txt):
                    errs.append('%s:%d  带数值的中文模板没有写 $t：%s' % (where, line(t.a), ws(''.join(p[3] if p[0] == 's' else '${…}' for p in t.parts))[:70]))
                for p in exp:
                    run(p[3])
    run(lex(src)[0])
    return found, errs


def keys_html(src, where):
    found = {}
    us, at = units(src)
    m = re.search(r'<title>(.*?)</title>', src, re.S)
    for v in ([m.group(1)] if m else []) + at + re.findall(r'<meta name="(?:description|danny:search)" content="([^"]*)"', src):
        if CJK.search(v):
            found.setdefault(v, where)
    for a, z, k, c in us:
        if src.rfind('<title', 0, a) >= 0 and src[max(0, a - 7):a] == '<title>':
            continue
        found.setdefault(k + ('@@' + c if c else ''), '%s:%d' % (where, src.count('\n', 0, a) + 1))
    errs = []
    for m in re.finditer(r'<script>(.*?)</script>', src, re.S):
        if m.group(1).strip():
            f, e = keys_js(m.group(1), where + ' <script>')
            found.update({k: v for k, v in f.items() if k not in found})
            errs += e
    return found, errs


def read(p):
    return io.open(os.path.join(ROOT, p), encoding='utf-8', newline='').read().replace('\r\n', '\n')


def sources(course):
    out = []
    for d, ds, fs in os.walk(os.path.join(ROOT, course)):
        # 自带 lang/ 的子文件夹是另一门课（例如 电子过山车/lab），单独检查
        ds[:] = [x for x in ds if x not in ('lang', 'vendor') and not os.path.isdir(os.path.join(d, x, 'lang'))]
        for f in sorted(fs):
            if f.endswith('.js') or f.endswith('.html'):
                out.append(os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, '/'))
    return out


LINE = re.compile(r"^\s*'((?:[^'\\]|\\.)*)'\s*:\s*'((?:[^'\\]|\\.)*)'\s*,?\s*$")
REST = re.compile(r"^\s*(/\*.*\*/\s*)*(I18N\.(add|vars)\(\{)?(\}\);)?\s*$")


def entries(src):
    """一行一条的包直接按行读（快）；写法不规整的再走完整的词法分析"""
    out = []
    for l in src.split('\n'):
        m = LINE.match(l)
        if m:
            out.append(tuple(re.sub(r'\\(.)', lambda x: {'n': '\n', 't': '\t'}.get(x.group(1), x.group(1)), g) for g in m.groups()))
        elif not REST.match(l):
            break
    else:
        return out
    toks, out = lex(src)[0], []
    for i in range(len(toks) - 2):
        if toks[i].k in ('str', 'tpl') and toks[i + 1].v == ':' and toks[i + 2].k in ('str', 'tpl') and toks[i - 1].v in ('{', ','):
            out.append(tuple(t.v if t.k == 'str' else t.parts[0][3] for t in (toks[i], toks[i + 2])))
    return out


COMMA = re.compile(r"""['"`]:[ \t]*('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")[ \t]*\n(?=\s*['"`])""")


def pack(folder, lang):
    """包文件里的全部词条。包文件只写 I18N.add({ '中文': '译文', … })"""
    out, dup = {}, []
    d = os.path.join(ROOT, folder, 'lang', lang)
    if not os.path.isdir(d):
        return out, dup
    for f in sorted(os.listdir(d)):
        if not f.endswith('.js'):
            continue
        src = read('%s/lang/%s/%s' % (folder, lang, f))
        for m in COMMA.finditer(src):        # 少一个逗号，整个包都读不进去，页面全是中文
            dup.append('%s/%s  第 %d 行末尾少了逗号' % (lang, f, src.count('\n', 0, m.end())))
        for k, v in entries(src):
            if k in out and out[k][0] != v:
                dup.append('%s/%s  同一条写了两种译文：%s' % (lang, f, k[:60]))
            out[k] = (v, f)
    return out, dup


def norm(k):
    return ws(k)


def check(course, quiet=False):
    need, errs = {}, []
    for f in sources(course):
        fk, fe = (keys_html if f.endswith('.html') else keys_js)(read(f), f[len(course) + 1:])
        for k, w in fk.items():
            need.setdefault(k, w)
        errs += fe
    bad = len(errs)
    res = {}
    page = os.path.join(ROOT, course, 'index.html')
    usekit = course != KIT and os.path.isfile(page) and 'kit/lang/' in read(course + '/index.html')
    for lg in LANGS:
        have, dup = pack(course, lg)
        kit = pack(KIT, lg)[0] if usekit else {}
        hn = {norm(x) for k in list(have) + list(kit) for x in (k, k.split('@@')[0])}
        plain = {norm(k.split('@@')[0]) for k in need}
        miss = [k for k in need if norm(k) not in hn and norm(k.split('@@')[0]) not in hn]
        # 运行时查 '原文@@场合' 会退回普通键，反过来不会：普通用法只有带场合的译文，页面上仍是中文
        full = {norm(x) for x in list(have) + list(kit)}
        only = [k for k in need if '@@' not in k and norm(k) in hn and norm(k) not in full]
        nn = {norm(k) for k in need} | plain
        extra = [k for k in have if norm(k) not in nn and norm(k.split('@@')[0]) not in nn and not k.startswith('--')]
        slots = [k for k in have if sorted(re.findall(r'\$\{\d+\}', k)) != sorted(re.findall(r'\$\{\d+\}', have[k][0])) and set(re.findall(r'\$\{\d+\}', have[k][0])) - set(re.findall(r'\$\{\d+\}', k))]
        left = [k for k in have if CJK.search(have[k][0]) and k in need]
        res[lg] = miss
        bad += len(miss) + len(dup) + len(slots)
        if not quiet:
            print('%s  %s：%d 条，缺 %d，多余 %d，重复 %d，占位符不对 %d，译文里还有中文 %d，只有场合译文 %d' % (course, lg, len(need), len(miss), len(extra), len(dup), len(slots), len(left), len(only)))
            for name, lst in (('缺', miss), ('多余', extra), ('占位符不对', slots), ('译文含中文', left), ('只有场合译文', only)):
                for k in lst[:12 if lst is not only else 60]:
                    print('   %s  %s  ← %s' % (name, ws(k)[:90], need.get(k, have.get(k, ('', '?'))[1])))
            for d in dup[:12]:
                print('   ' + d)
    if not quiet:
        for e in errs[:30]:
            print('   错误  ' + e)
    return bad, res, need


# ---------- 成批翻译：导出清单，译者只写「编号 + 译文」，不用重抄中文 ----------
def group(f):
    """源文件 → 包文件名：ch3.js 和 d3.js（这一章的习题）放进同一个包，其余都进 page"""
    m = re.match(r'(?:.*/)?(?:ch|c|d)0*(\d+)\.js$', f)
    return 'ch' + m.group(1) if m else 'page'


def export(course, folder):
    _, res, need = check(course, True)
    todo = set(res['en']) | set(res['de'])
    os.makedirs(folder, exist_ok=True)
    files = {}
    for k in need:                                     # need 按源码顺序排，上下文连贯
        if k in todo:
            files.setdefault(os.path.basename(need[k].split(':')[0]).rsplit('.', 1)[0], []).append(k)
    for name, ks in files.items():
        with io.open(os.path.join(folder, name + '.txt'), 'w', encoding='utf-8', newline='\n') as f:
            f.write(''.join('%d|%s\n' % (i + 1, k.replace('\\', '\\\\').replace('\n', '\\n')) for i, k in enumerate(ks)))
        print('%s.txt  %d 条  %d 字' % (name, len(ks), sum(map(len, ks))))
    return 0


def load(p):
    un = lambda s: re.sub(r'\\(.)', lambda m: {'n': '\n'}.get(m.group(1), m.group(1)), s)
    return un, [l for l in io.open(p, encoding='utf-8-sig').read().replace('\r\n', '\n').split('\n') if l.strip()]


def imp(course, folder):
    """清单 X.txt 的译文写在 X.out.txt：每条两行，「12e 英文」「12d 德文」"""
    packs, bad, warn = {}, [], []
    tags = lambda s: sorted(re.findall(r'</?[a-zA-Z][^>]*>', s))
    nums = lambda s: sorted(re.findall(r'\d+(?:\.\d+)?', re.sub(r'<[^>]*>|\$\{\d+\}', ' ', s)))
    for src in sorted(f for f in os.listdir(folder) if f.endswith('.txt') and not f.endswith('.out.txt')):
        name = src[:-4]
        un, rows = load(os.path.join(folder, src))
        keys = {int(l.split('|', 1)[0]): un(l.split('|', 1)[1]) for l in rows}
        o = os.path.join(folder, name + '.out.txt')
        if not os.path.isfile(o):
            print('还没译：' + src)
            continue
        got = {}
        for l in load(o)[1]:
            m = re.match(r'\s*(\d+)([ed])[ |:\t]\s?(.*)$', l)
            if not m:
                bad.append('%s 看不懂这一行：%s' % (name, l[:70]))
            else:
                got[int(m.group(1)), m.group(2)] = un(m.group(3)).rstrip() if keys.get(int(m.group(1)), '')[-1:] != ' ' else un(m.group(3))
        for i, k in keys.items():
            for lg, c in (('en', 'e'), ('de', 'd')):
                v, at = got.get((i, c)), '%s %d%s' % (name, i, c)
                if not v:
                    bad.append(at + ' 缺译文：' + k[:50]); continue
                if sorted(re.findall(r'\$\{\d+\}', k)) != sorted(re.findall(r'\$\{\d+\}', v)):
                    bad.append(at + ' 占位符不一致：' + v[:70])
                if tags(k) != tags(v):
                    bad.append(at + ' 标签不一致：' + v[:70])
                if CJK.search(v) and CJK.search(k):
                    warn.append(at + ' 译文里还有中文：' + v[:70])
                if nums(k) != nums(v):
                    warn.append(at + ' 数字不同：' + k[:46] + ' → ' + v[:60])
                a, b = (len(re.sub(r'<[^>]*>', '', x)) for x in (k, v))
                if b < 0.7 * a - 2 or b > 7 * a + 30:
                    warn.append(at + ' 长短悬殊，编号对错位了吗：' + k[:40] + ' → ' + v[:60])
                packs.setdefault((lg, group(name + '.js')), []).append((k, v))
    for t, lst in (('错误', bad), ('提醒', warn)):
        for x in lst[:60]:
            print('%s  %s' % (t, x))
    print('错误 %d，提醒 %d' % (len(bad), len(warn)))
    if bad:
        return 1
    q = lambda s: "'" + s.replace('\\', '\\\\').replace("'", "\\'").replace('\n', '\\n') + "'"
    for (lg, g), kv in packs.items():
        rel = '%s/lang/%s/%s.js' % (course, lg, g)
        p = os.path.join(ROOT, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        if os.path.isfile(p):                          # 补译：新条目接在原有内容后面
            head = read(rel).rstrip()
            assert head.endswith('});'), rel
            body = head[:-3].rstrip().rstrip(',') + ',\n'
        else:
            body = '/* 语言包 · %s（键 = 中文原文，值 = 译文；${0} ${1} 是数值的位置） */\nI18N.add({\n' % {'en': 'English', 'de': 'Deutsch'}[lg]
        body += ',\n'.join('  %s: %s' % (q(k), q(v)) for k, v in kv) + '\n});\n'
        io.open(p, 'w', encoding='utf-8', newline='\n').write(body)
        print('写入 %s  %d 条' % (rel, len(kv)))
    return 0


def main():
    if len(sys.argv) == 4 and sys.argv[1] in ('export', 'import'):
        sys.stdout.reconfigure(encoding='utf-8')
        return (export if sys.argv[1] == 'export' else imp)(sys.argv[2].strip('/\\').replace('\\', '/'), sys.argv[3])
    if len(sys.argv) < 2 or sys.argv[1] not in ('check', 'missing'):
        print(__doc__)
        return 2
    sys.stdout.reconfigure(encoding='utf-8')
    if sys.argv[1] == 'missing':
        _, res, need = check(sys.argv[2].strip('/\\').replace('\\', '/'), True)
        print('I18N.add({')
        for k in res[sys.argv[3]]:
            print('  %s: \'\',   // %s' % (json.dumps(k, ensure_ascii=False), need[k]))
        print('});')
        return 0
    todo = [a.strip('/\\').replace('\\', '/') for a in sys.argv[2:]]
    if not todo:
        base = os.path.join(ROOT, '网页源码')
        todo = [KIT] + [os.path.relpath(d, ROOT).replace(os.sep, '/') for d, ds, _ in sorted(os.walk(base)) if 'lang' in ds]
    return 1 if sum(check(c)[0] for c in todo) else 0


if __name__ == '__main__':
    sys.exit(main())
