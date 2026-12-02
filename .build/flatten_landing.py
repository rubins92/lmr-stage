# -*- coding: utf-8 -*-
"""Новый лендинг (30.11.2026) → плоская папка для деплоя на lumir.photo.

Прод плоский: deploy.sh кладёт файлы корнем, а promote.sh выпрямляет пути только в index.html.
Страницы нового лендинга ссылаются на assets/compact/, assets/templates/, assets/mironova/ и др.,
поэтому для них этот скрипт делает то же, что promote.sh, но для всех страниц:
  - копирует каждый ассет, на который ссылается страница, в корень папки (имена уникальны, проверяется);
  - выпрямляет пути в HTML (assets/…/x.jpg → x.jpg, url(ui/x.jpg) → url(x.jpg));
  - включает аналитику (window.ANALYTICS_ENABLED = true), как promote.sh;
  - кладёт рядом fonts.css + шрифты, llms.txt, sitemap.xml, robots.txt, shablony.md.

Запуск из корня стейджинга:
    python3 .build/flatten_landing.py ../production
потом как обычно: ./deploy.sh "Новый лендинг"
"""
import os, re, sys, shutil

PAGES = ['index.html', 'fotobuk.html', 'galerei.html', 'marketing.html', 'crm.html', 'shablony.html', 'faq.html', 'how.html',
         'privacy.html', 'terms.html', 'consent.html', 'consent-by.html', '404.html']
EXTRA = ['fonts.css', 'llms.txt', 'sitemap.xml', 'robots.txt', 'shablony.md', 'op1-replay.js']
ASSET = r'(?:jpg|jpeg|png|svg|webp|css|js)'

def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    root, out = os.getcwd(), os.path.abspath(sys.argv[1])
    os.makedirs(out, exist_ok=True)
    flat, problems = {}, []
    for fn in PAGES:
        h = open(os.path.join(root, fn), encoding='utf-8').read()
        h = re.sub(r'\s*<script src="assets/compact/comments\.js[^"]*"></script>', '', h)  # комментарии команды на прод не идут
        # ассеты страницы: явные пути и картинки сцен (url() в --img считается от assets/compact/scenes.css)
        for rel in set(re.findall(r'(?<![\w.])/?(assets/[\w/.\-]+\.' + ASSET + ')', h)):
            flat.setdefault(rel.split('/')[-1], set()).add(rel)
        for u in set(re.findall(r'--img:url\(([^)]+)\)', h)):
            rel = os.path.normpath(os.path.join('assets/compact', u))
            flat.setdefault(rel.split('/')[-1], set()).add(rel)
        for name in set(re.findall(r'https://lumir\.photo/([\w.\-]+\.(?:jpg|png))', h)):  # картинки превью ссылок
            hits = [os.path.join(dp, name)[len(root) + 1:] for dp, _, fs in os.walk(os.path.join(root, 'assets')) if name in fs]
            if hits: flat.setdefault(name, set()).add(hits[0])
        if fn == '404.html':  # открывается с любого адреса: пути от корня
            h = re.sub(r'="/assets/(?:[\w-]+/)*', '="/', h)
        h = re.sub(r'--img:url\((?:\.\./)?(?:[\w-]+/)*([\w.\-]+)\)', r'--img:url(\1)', h)
        h = re.sub(r'(?<![\w/.])/?assets/(?:[\w-]+/)*([\w.\-]+\.' + ASSET + ')', r'\1', h)
        h = h.replace('window.ANALYTICS_ENABLED = false;', 'window.ANALYTICS_ENABLED = true;')
        open(os.path.join(out, fn), 'w', encoding='utf-8').write(h)
    for name, rels in sorted(flat.items()):
        if len(rels) > 1:
            problems.append('одно имя у разных файлов: %s' % sorted(rels)); continue
        rel = rels.pop()
        src = os.path.join(root, rel)
        if os.path.isfile(src): shutil.copy2(src, os.path.join(out, name))
        else: problems.append('нет файла: %s' % rel)
    for f in EXTRA + [f for f in os.listdir(root) if f.startswith('font-') and f.endswith('.woff2')]:
        if os.path.isfile(os.path.join(root, f)): shutil.copy2(os.path.join(root, f), os.path.join(out, f))
    print('готово: %d страниц, %d ассетов → %s' % (len(PAGES), len(flat), out))
    for p in problems: print('  ПРОБЛЕМА:', p)
    sys.exit(1 if problems else 0)

if __name__ == '__main__':
    main()
