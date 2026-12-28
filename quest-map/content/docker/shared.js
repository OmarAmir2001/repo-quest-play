/* Pieces that several docker games use. */
(function () {
  const PIP = "RUN pip install --no-cache-dir -r requirements.txt";

  const CMD = 'CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]';

  const GOOD = `FROM python:3.11-slim\nWORKDIR /app\nCOPY requirements.txt .\n${PIP}\nCOPY . .\n${CMD}`;

  const CACHE = ["The build cache", "When one step changes, this step and all steps after it run again."];

  Quest.shared.docker = { PIP, CMD, GOOD, CACHE };
})();
