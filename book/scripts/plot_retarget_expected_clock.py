"""Render the expected-clock illustration from the companion bundle's checked CSV."""
from argparse import ArgumentParser
import csv
from io import TextIOWrapper
from pathlib import Path
from zipfile import ZipFile

import matplotlib

matplotlib.use("Agg")
from matplotlib import pyplot as plt


def render(bundle, output):
    with ZipFile(bundle) as package, TextIOWrapper(package.open("results/reachability_decay.csv")) as trace:
        rows = list(csv.DictReader(trace))
    workpoints = tuple(sorted({float(row["initial_work_eh"]) for row in rows}))
    estimates = {
        row["days"]: {float(item["initial_work_eh"]): float(item["expected_arrivals"])
                      for item in rows if item["days"] == row["days"] and item["required_arrivals"] == "445"}
        for row in rows if row["required_arrivals"] == "445"
    }
    focus = min(workpoints, key=lambda work: abs(work - 474.29))
    assert abs(estimates["inf"][focus] - 344.744) < 0.001

    plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False})
    fig, ax = plt.subplots(figsize=(7.9, 3.5), layout="constrained")
    for horizon, label, color, style in (("14", "Through day 14", "#a85e34", "--"),
                                         ("inf", "Infinite-horizon limit", "#17696f", "-")):
        ax.plot(workpoints, [estimates[horizon][x] for x in workpoints], "o", linestyle=style,
                color=color, label=label, linewidth=1.8, markersize=4)
    ax.axhline(445, color="#20374e", linewidth=1.5, label="445 old-target arrivals required")
    ax.annotate("Opening work 474.29 EH/s\nLimit 344.74 expected arrivals",
                xy=(focus, estimates["inf"][focus]), xytext=(135, 545),
                arrowprops={"arrowstyle": "-", "color": "#17696f"}, color="#20374e")
    ax.set(xlabel="Active work before the first decay step (EH/s)",
           ylabel="Cumulative expected arrivals",
           xlim=(-20, 1020), ylim=(0, 755))
    ax.grid(axis="y", alpha=.22)
    ax.legend(loc="lower right", frameon=False)
    fig.savefig(output, dpi=190, metadata={"Software": "Publication figure from replication CSV"})
    plt.close(fig)


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--bundle", type=Path, default=Path("downloads/final-development-replication.zip"))
    cli.add_argument("--output", type=Path, default=Path("figures/learning/retarget-expected-clock.png"))
    args = cli.parse_args()
    render(args.bundle, args.output)
