/* The files of the weekly quest. The same three files run in the browser, on a laptop and on GitHub. */
(function () {
  const ORDERS = `"""Made-up shop data. The same seed gives everyone the same orders."""

import numpy as np
import pandas as pd

rng = np.random.default_rng(7)
N_CUSTOMERS = 400
_habit = rng.normal(0, 0.7, N_CUSTOMERS)  # some people return more than others


def _orders(n, finished):
    customer = rng.integers(0, N_CUSTOMERS, n)
    price = rng.gamma(3, 180, n).round()
    days = rng.integers(1, 12, n)
    x = -2.6 + 0.28 * days + 0.0012 * price + _habit[customer]
    returned = (rng.random(n) < 1 / (1 + np.exp(-x))).astype(int)
    refund = np.where(returned == 1, rng.integers(5, 90, n), 0)
    return pd.DataFrame({
        "customer": customer,
        "price_egp": price,
        "delivery_days": days,
        "refund_minutes": refund if finished else 0,  # nobody has asked for a refund yet
        "returned": returned,
    })


_past, _next = _orders(1600, True), _orders(1600, False)


def past_orders():
    return _past.copy()


def next_month():
    return _next.copy()
`;
  const CHECK = `"""Does the notebook's score hold on next month's orders?

Run it on your own laptop:  python check.py
"""

import json
import sys

from sklearn.metrics import roc_auc_score

from orders import next_month, past_orders


def verdict(ns):
    """ns: the variables of the notebook, after all cells ran."""
    missing = [n for n in ("model", "features", "score") if n not in ns]
    if missing:
        return {"ok": False, "why": "missing", "missing": missing}
    orders, past = next_month(), past_orders()
    known = past.groupby("customer")["returned"].mean()
    orders["customer_rate"] = orders["customer"].map(known).fillna(past["returned"].mean())
    unknown = [f for f in ns["features"] if f not in orders or f == "returned"]
    if unknown:
        return {"ok": False, "why": "unknown", "missing": unknown}
    real = roc_auc_score(orders["returned"], ns["model"].predict_proba(orders[ns["features"]])[:, 1])
    said = float(ns["score"])
    out = {"said": round(said, 2), "real": round(float(real), 2)}
    if said - real > 0.08:
        return {**out, "ok": False, "why": "refund" if "refund_minutes" in ns["features"] else "rate"}
    if real < 0.6:
        return {**out, "ok": False, "why": "weak"}
    return {**out, "ok": True, "why": "honest"}


if __name__ == "__main__":
    ns = {"__name__": "notebook"}
    with open("notebooks/find-the-leak.ipynb", encoding="utf-8") as f:
        for cell in json.load(f)["cells"]:
            if cell["cell_type"] == "code":
                exec("".join(cell["source"]), ns)
    result = verdict(ns)
    print(result)
    sys.exit(0 if result["ok"] else 1)
`;
  const CELLS = [
`import pandas as pd
from orders import past_orders

orders = past_orders()
orders.head()`,
`# how often did each customer return something?
rate = orders.groupby("customer")["returned"].mean()
orders["customer_rate"] = orders["customer"].map(rate)
orders.groupby("returned").mean().round(2)`,
`from sklearn.model_selection import train_test_split

features = ["price_egp", "delivery_days", "refund_minutes", "customer_rate"]
train, test = train_test_split(orders, test_size=0.3, random_state=0)
len(train), len(test)`,
`from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

model = make_pipeline(StandardScaler(), LogisticRegression())
model.fit(train[features], train["returned"])

score = roc_auc_score(test["returned"], model.predict_proba(test[features])[:, 1])
print(f"score on the test set: {score:.2f}   (0.50 is guessing, 1.00 is perfect)")`
  ];
  const CI = `name: check

on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install -r requirements.txt
      - run: python check.py
`;
  Quest.leak = { ORDERS, CHECK, CELLS, CI };
})();
