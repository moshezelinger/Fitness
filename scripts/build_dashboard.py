"""Build self-contained Hebrew snapshots; no server or external dependencies."""
import argparse
import calendar
import html
import json
from collections import Counter
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
MUSCLES = {'legs': 'רגליים', 'core': 'ליבה', 'back': 'גב', 'chest': 'חזה', 'shoulders': 'כתפיים', 'arms': 'ידיים'}
KINDS = {'strength': 'כוח', 'cardio': 'אירובי', 'coordination': 'קואורדינציה', 'skill': 'מיומנות', 'mobility': 'תנועתיות', 'balance': 'שיווי משקל'}
LABELS = {'done': 'בוצע', 'missed': 'הוחמץ', 'unknown': 'ללא דיווח', 'planned': 'מתוכנן', 'rest': 'מנוחה', 'partial': 'בוצע חלקית', 'unplanned': 'פעילות נוספת'}


def esc(value):
    return html.escape(str(value), quote=True)


def day(value):
    return date.fromisoformat(value)


def active_reports(history):
    reports = history.get('reports', [])
    superseded = {r.get('supersedes') for r in reports if r.get('supersedes')}
    return [r for r in reports if r.get('id') not in superseded]


def proposal_state(proposal, reports, today):
    linked = [r for r in reports if r.get('proposal_id') == proposal['id']]
    if any(r.get('status') == 'completed' for r in linked):
        return 'done'
    if any(r.get('status') == 'partial' for r in linked):
        return 'partial'
    if any(r.get('status') == 'skipped' for r in linked):
        return 'missed'
    return 'planned' if day(proposal['date']) >= today else 'unknown'


def summarize(history, start, end, today):
    reports = active_reports(history)
    proposals = [p for p in history.get('daily_proposals', []) if start <= day(p['date']) <= end]
    actual = [r for r in reports if start <= day(r['activity_date']) <= min(end, today)]
    completed = [r for r in actual if r.get('status') in ('completed', 'partial')]
    states = Counter(proposal_state(p, reports, today) for p in proposals)
    muscles, kinds = Counter(), Counter()
    # Only actual activities with explicit tags contribute; never infer physiology.
    for report in completed:
        muscles.update(set(report.get('muscle_groups', [])))
        kinds.update(set(report.get('practice_types', [])))
    tagged = sum(bool(r.get('muscle_groups')) for r in completed)
    return dict(proposals=proposals, reports=reports, actual=actual, completed=completed,
                states=states, muscles=muscles, kinds=kinds, tagged=tagged)


def badge(state):
    return f'<span class="badge {state}">{LABELS[state]}</span>'


def bars(counts, labels):
    maximum = max(counts.values(), default=1) or 1
    return ''.join(f'<div class="bar-row"><span>{label}</span><div class="track"><i style="width:{counts[key] / maximum * 100:.1f}%"></i></div><b>{counts[key]}</b></div>' for key, label in labels.items())


def render(history, start, end, today, title, demo=False):
    data = summarize(history, start, end, today)
    activity_days = len({r['activity_date'] for r in data['completed']})
    rests = len({r['activity_date'] for r in data['actual'] if r.get('status') == 'rest'})
    counts = data['states']
    tiles = [(activity_days, 'ימי פעילות', 'done'), (rests, 'ימי מנוחה', 'rest'),
             (counts['done'], 'אתגרים שהושלמו', 'done'), (counts['partial'], 'השלמה חלקית', 'partial'),
             (counts['missed'], 'הוחמצו בדיווח', 'missed'), (counts['unknown'], 'אתגרים ללא דיווח', 'unknown')]
    cards = ''.join(f'<div class="stat {state}"><b>{n}</b><span>{label}</span></div>' for n, label, state in tiles)
    days = []
    current = start
    proposals = data['proposals']
    while current <= end:
        items = []
        for p in proposals:
            if p['date'] != current.isoformat():
                continue
            state = proposal_state(p, data['reports'], today)
            linked = [r for r in data['reports'] if r.get('proposal_id') == p['id'] and r.get('status') in ('completed', 'partial')]
            timing = ''
            if linked:
                actual_day = day(linked[-1]['activity_date'])
                if actual_day != current:
                    timing = f'<small>בוצע ב־{actual_day:%d.%m} · {"מוקדם" if actual_day < current else "באיחור"}</small>'
            items.append(f'<div class="item">{badge(state)}<span>{esc(p["name"])}</span>{timing}</div>')
        for r in data['actual']:
            if r['activity_date'] != current.isoformat():
                continue
            if r.get('status') == 'rest':
                items.append(f'<div class="item">{badge("rest")}</div>')
            elif r.get('status') in ('completed', 'partial'):
                p = next((p for p in history.get('daily_proposals', []) if p['id'] == r.get('proposal_id')), None)
                # The event is shown on its actual day, even when its planned day is elsewhere.
                if not p or p['date'] != current.isoformat():
                    state = 'partial' if r['status'] == 'partial' else 'done'
                    items.append(f'<div class="item">{badge(state)}<span>{esc(r.get("name", "תרגול"))}</span><small>{"השלמה מיום אחר" if p else "פעילות נוספת"}</small></div>')
        empty = 'טרם דווח' if current <= today else 'טרם תוכנן'
        content = ''.join(items) or f'<span class="quiet">{empty}</span>'
        days.append(f'<article class="day"><header><b>{["ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "שבת", "א׳"][current.weekday()]}</b><span>{current:%d.%m}</span></header>{content}</article>')
        current += timedelta(days=1)
    banner = '<div class="demo">הדגמה בלבד · נתונים היפותטיים, אינם היסטוריית האימונים שלך</div>' if demo else ''
    empty_note = '<div class="empty">עדיין אין דיווחי אימון בתקופה הזאת</div>' if not data['actual'] and not proposals else ''
    return f'''<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{esc(title)}</title>
<style>
:root{{--ink:#183247;--muted:#617487;--line:#e0e8ed;--green:#187754;--red:#a63848;--amber:#8b640a}}*{{box-sizing:border-box}}body{{margin:0;background:#edf2f5;color:var(--ink);font:16px Arial,sans-serif}}main{{max-width:1120px;margin:auto;padding:32px 22px}}h1{{font-size:32px;margin:8px 0}}h2{{font-size:20px;margin:0 0 18px}}p{{line-height:1.6}}.sub,.quiet,small{{color:var(--muted)}}.demo{{background:#fff0c9;color:#73500b;border-radius:12px;padding:14px;font-weight:bold;margin-bottom:20px}}.top{{display:flex;justify-content:space-between;align-items:center;gap:16px}}.period{{font-size:19px}}.stats{{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin:24px 0}}.stat{{border:1px solid var(--line);background:white;border-radius:16px;padding:18px 10px;text-align:center}}.stat b{{display:block;font-size:32px;margin-bottom:8px}}.stat span{{font-size:13px}}.stat.done b{{color:var(--green)}}.stat.missed b{{color:var(--red)}}.stat.partial b{{color:var(--amber)}}.panel{{background:white;border:1px solid var(--line);border-radius:20px;padding:24px;margin:18px 0}}.grid{{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:9px}}.day{{border:1px solid var(--line);border-radius:12px;min-height:144px;padding:10px;overflow-wrap:anywhere}}.day header{{display:flex;justify-content:space-between;font-size:14px;border-bottom:1px solid var(--line);padding-bottom:10px;margin-bottom:10px}}.day header span{{color:var(--muted)}}.item{{margin:10px 0;font-size:13px;line-height:1.5}}.item>span:not(.badge),small{{display:block;margin-top:4px}}.badge{{display:inline-block;padding:3px 8px;border-radius:6px;font-size:12px;font-weight:bold}}.badge.done{{background:#e1f4e9;color:var(--green)}}.badge.missed{{background:#fde9ec;color:var(--red)}}.badge.unknown{{background:#edf0f3;color:#5d6c7a}}.badge.planned{{background:#e6effd;color:#365f98}}.badge.rest{{background:#e9e6f7;color:#655192}}.badge.partial{{background:#fff2cf;color:var(--amber)}}.balance{{display:grid;grid-template-columns:1fr 1fr;gap:18px}}.bar-row{{display:grid;grid-template-columns:100px 1fr 24px;align-items:center;gap:12px;margin:16px 0;font-size:14px}}.track{{height:12px;background:#edf2f4;border-radius:20px;overflow:hidden}}.track i{{display:block;height:100%;background:#278f87;border-radius:20px}}.balance .panel:nth-child(2) .track i{{background:#7984bb}}.legend{{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}}.empty{{padding:24px;background:#f1f6f8;border-radius:12px;text-align:center}}.note{{font-size:13px;color:var(--muted);margin-top:14px;line-height:1.6}}a{{color:#215c83}}@media(max-width:760px){{main{{padding:20px 12px}}h1{{font-size:27px}}.top{{display:block}}.stats{{grid-template-columns:repeat(3,1fr)}}.grid{{grid-template-columns:repeat(2,minmax(0,1fr))}}.balance{{grid-template-columns:1fr;gap:0}}.panel{{padding:16px}}}}@media print{{body{{background:white}}main{{padding:0}}.panel,.day{{break-inside:avoid}}.grid{{grid-template-columns:repeat(7,minmax(0,1fr))}}.stats{{grid-template-columns:repeat(6,1fr)}}.balance{{grid-template-columns:1fr 1fr}}}}
</style><main>{banner}<div class="top"><div><div class="sub">מעקב אימונים · תמונת מצב</div><h1>{esc(title)}</h1></div><div class="period">{start:%d.%m.%Y} — {end:%d.%m.%Y}</div></div><p class="sub">נכון ל־{today:%d.%m.%Y} · לפי תאריך הפעילות בפועל</p><div class="stats">{cards}</div>{empty_note}<section class="panel"><h2>מה קרה בכל יום</h2><div class="grid">{''.join(days)}</div><div class="legend">{''.join(badge(s) for s in ['done','partial','missed','unknown','planned','rest'])}</div><div class="note">ללא דיווח ≠ הוחמץ. השלמה מוקדמת או מאוחרת מסומנת ליד האתגר; ימי הפעילות נספרים לפי הביצוע בפועל.</div></section><div class="balance"><section class="panel"><h2>קבוצות שרירים · תרגולים שבוצעו</h2>{bars(data['muscles'], MUSCLES)}<div class="note">{data['tagged']} מתוך {len(data['completed'])} תרגולים עם סיווג שרירים. אפס פירושו שלא תועד תרגול מסווג. תרגול יכול להופיע בכמה קבוצות.</div></section><section class="panel"><h2>סוגי תרגול · מה עשית</h2>{bars(data['kinds'], KINDS)}<div class="note">מספר התרגולים שדווחו, כולל ביצוע חלקי. זו חלוקת פעילות, ללא הערכת עומס או קביעה של איזון רצוי.</div></section></div><section class="panel"><h2>תרגולים שטרם הושלמו</h2>{outstanding(data, today)}<div class="note">הסיווגים נלקחים מהדיווח ומהתכנון במפורש. מנוחה אינה החמצה.</div></section><footer class="note">תצוגה סטטית · נוצרת אוטומטית מתוך history.json · אין צורך בהתחברות או בהזנת נתונים בתצוגה</footer></main></html>'''


def outstanding(data, today):
    rows = []
    for p in data['proposals']:
        state = proposal_state(p, data['reports'], today)
        if state in ('missed', 'unknown', 'partial'):
            tags = [MUSCLES.get(k, k) for k in p.get('muscle_groups', [])] + [KINDS.get(k, k) for k in p.get('practice_types', [])]
            rows.append(f'<div class="item">{badge(state)} {esc(p["name"])} · {day(p["date"]):%d.%m}<small>{esc(" · ".join(tags) or "ללא סיווג")}</small></div>')
    return ''.join(rows) or '<span class="quiet">אין תרגולים שממתינים להשלמה לפי הנתונים הזמינים</span>'


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--history', type=Path, default=ROOT / 'history.json')
    parser.add_argument('--today', type=date.fromisoformat, default=datetime.now(ZoneInfo('Asia/Jerusalem')).date())
    parser.add_argument('--output', type=Path, default=ROOT / 'dashboard')
    parser.add_argument('--demo', action='store_true')
    args = parser.parse_args()
    history = json.loads(args.history.read_text())
    args.output.mkdir(parents=True, exist_ok=True)
    today = args.today
    start = today - timedelta(days=(today.weekday() + 1) % 7)
    periods = [('weekly', start, start + timedelta(days=6), 'השבוע שלך'),
               ('monthly', today.replace(day=1), today.replace(day=calendar.monthrange(today.year, today.month)[1]), 'החודש שלך')]
    for name, start, end, title in periods:
        (args.output / f'{name}.html').write_text(render(history, start, end, today, title, args.demo))
    (args.output / 'index.html').write_text('<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>מעקב אימונים</title><style>body{font:22px Arial;background:#edf2f5;color:#183247;max-width:600px;margin:60px auto;padding:24px}a{display:block;background:white;padding:26px;border-radius:18px;margin:18px 0;color:#215c83}</style><h1>מעקב אימונים</h1><p>תמונת מצב פשוטה</p><a href="weekly.html">השבוע שלך ←</a><a href="monthly.html">החודש שלך ←</a></html>')


if __name__ == '__main__':
    main()
