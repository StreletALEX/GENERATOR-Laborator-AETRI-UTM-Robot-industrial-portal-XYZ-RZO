"""Render the exact time boundaries and motor torques supplied by compute.js."""
import json
import sys
from pathlib import Path
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from matplotlib.ticker import FuncFormatter


def fmt(value, digits=2):
    return f'{value:.{digits}f}'.replace('.', ',')


def draw(data, dest):
    dest.mkdir(parents=True, exist_ok=True)
    tc = data['Tc']
    fig, ax = plt.subplots(figsize=(8.3, 3.6))
    rows = {'Z': 3, 'Y': 2, 'X': 1, 'P': 0}
    for key, start, length, label in data['blocks']:
        y = rows[key]
        color = {'Z': '#dfe5f7', 'P': '#f8e5c8'}.get(key, '#e2efd9')
        ax.add_patch(Rectangle((start, y-.3), length, .6, fc=color, ec='#334155', lw=.8))
        ax.text(start+length/2, y, label, ha='center', va='center', fontsize=7)
    ax.set(xlim=(0, tc), ylim=(-.6, 3.6), xlabel='Timp [s]')
    ax.set_yticks(list(rows.values()), ['Axa Z', 'Axa Y', 'Axa X', 'Prehensor'])
    ax.grid(axis='x', alpha=.25)
    ax.set_title(f"Tc = 4tZ + 2 max(tX, tY) + 2tp = {fmt(tc,2)} s       N = {fmt(data['cycles'],0)} cicluri/h",
                 color='#984319', fontsize=10)
    fig.tight_layout()
    fig.savefig(dest/'ciclograma.png', dpi=200)
    plt.close(fig)

    fig, panels = plt.subplots(3, 1, figsize=(7.8, 7.8), sharex=True)
    for ax, key in zip(panels, 'ZYX'):
        row = data['axes'][key]
        nominal, peak, rms = row['nominal'], row['peak'], row['rms']
        times, values = row['times'], row['torque']
        ax.stairs(values, times, baseline=None, color='#285ca8', lw=1.7)
        ax.stairs(values, times, fill=True, color='#285ca8', alpha=.13)
        ax.axhline(rms, color='#bf531b', ls='--', lw=1.3)
        for sign in (1,-1):
            ax.axhline(sign*nominal, color='#535d69', ls=':', lw=1.1)
        title = f"Axa {key}   ·   {row['motor']}   ·   {row['transmission']}"
        ax.set_title(title, loc='left', fontsize=9, weight='bold')
        ax.set_title(f'Mech = {fmt(rms,3)}    Mmax = {fmt(peak,3)}    MN = {fmt(nominal)} N·m', loc='right', fontsize=8)
        limit = max(nominal,peak)*1.12
        ax.set(xlim=(0,tc), ylim=(-limit,limit), ylabel='M [N·m]')
        ax.yaxis.set_major_formatter(FuncFormatter(lambda v,_: f'{v:g}'.replace('.',',')))
        ax.grid(alpha=.22)
    panels[-1].set_xlabel('Timp în ciclu [s]')
    fig.tight_layout()
    fig.savefig(dest/'diagrame_sarcina.png', dpi=200)
    plt.close(fig)


if __name__ == '__main__':
    source, target = sys.argv[1:]
    data = json.load(sys.stdin) if source == '-' else json.loads(Path(source).read_text('utf8'))
    draw(data, Path(target))
