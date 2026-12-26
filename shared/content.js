/* The files of the course project (ride duration, package "prodml"), used by all levels.
   Structure and "never commit" list follow the course handbook. */
(function () {
  const F = (Quest.files = {});
  F.pyproject = `[project]
name = "prodml"
version = "0.1.0"
description = "Ride-duration features, tested and ready to install"
requires-python = ">=3.10"

[project.optional-dependencies]
dev = ["pytest"]

[build-system]
requires = ["setuptools>=68"]
build-backend = "setuptools.build_meta"
`;
  F.features = `"""Turn one raw trip into the features the model was trained on."""


def make_features(trip: dict) -> dict:
    if trip["trip_distance"] <= 0:
        raise ValueError("trip_distance must be above 0")
    return {
        "PU_DO": f"{trip['PULocationID']}_{trip['DOLocationID']}",
        "trip_distance": float(trip["trip_distance"]),
    }
`;
  F.tests = `import pytest

from prodml.features import make_features

TRIP = {"PULocationID": 74, "DOLocationID": 41, "trip_distance": 2.5}


def test_joins_pickup_and_dropoff():
    assert make_features(TRIP)["PU_DO"] == "74_41"


def test_keeps_the_distance():
    assert make_features(TRIP)["trip_distance"] == 2.5


@pytest.mark.parametrize("distance", [0, -5])
def test_rejects_a_trip_with_no_distance(distance):
    with pytest.raises(ValueError):
        make_features({**TRIP, "trip_distance": distance})
`;
  F.predict = `"""Predict how long a ride takes, in minutes."""

from prodml.features import make_features

MINUTES_PER_MILE = 4.0  # stand-in until the trained model is loaded


def predict_one(trip: dict) -> float:
    return make_features(trip)["trip_distance"] * MINUTES_PER_MILE
`;
  F.ci = `name: ci

on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.11"
      - run: pip install -e ".[dev]"
      - run: pytest -v
`;
  F.readme = (extra) => `# prodml

Predicts how long a ride takes. Built while playing Repo Quest, a practice game
for the MLOps Practitioner course. Felucca Rides is an invented company.

## Run it

\`\`\`bash
git clone <this repo> && cd <this repo>
pip install -e ".[dev]"
pytest -v
\`\`\`
${extra || ""}`;
  F.init = `"""Ride-duration model as an installable package."""\n`;
})();
