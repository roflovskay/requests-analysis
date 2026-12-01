"""Bar chart for appendix section 2 (data: v2 slide 3 «Данные для диаграммы»)."""
import sys, json
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
rows = json.loads(sys.argv[1]); out = sys.argv[2]
for f in ('/root/.fonts/Nunito-Regular.ttf', '/root/.fonts/Nunito-ExtraBold.ttf'): fm.fontManager.addfont(f)
plt.rcParams['font.family'] = 'Nunito'
labels = [r[0] for r in rows]; vals = [float(r[1].replace(',', '.')) for r in rows]
fig, ax = plt.subplots(figsize=(7.0, 2.6), dpi=200)
colors = ['#3047A8'] + ['#AEBBEF'] * (len(vals) - 1)
y = range(len(vals))[::-1]
ax.barh(list(y), vals, color=colors, height=0.62)
for yi, v, raw in zip(y, vals, [r[1] for r in rows]):
    ax.text(v + 0.8, yi, raw, va='center', fontsize=10, color='#0B0D26')
ax.set_yticks(list(y)); ax.set_yticklabels(labels, fontsize=10, color='#0B0D26')
ax.set_xlim(0, 75); ax.set_xticks([])
for s in ('top', 'right', 'bottom', 'left'): ax.spines[s].set_visible(False)
ax.tick_params(left=False)
plt.tight_layout(); plt.savefig(out); print('ok')
