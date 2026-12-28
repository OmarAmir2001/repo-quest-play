/* Pieces that several fastapi games use. */
(function () {
  const ASK = `
import json as _json, fastapi.routing as _r, fastapi.dependencies.utils as _u
async def _inline(f, *a, **k): return f(*a, **k)
_r.run_in_threadpool = _u.run_in_threadpool = _inline
def ask(method, url, body=None):
    path, _, query = url.partition("?")
    raw, got = b"" if body is None else _json.dumps(body).encode(), {"body": b""}
    async def receive(): return {"type": "http.request", "body": raw, "more_body": False}
    async def send(m):
        if m["type"] == "http.response.start": got["status"] = m["status"]
        else: got["body"] += m.get("body", b"")
    scope = {"type": "http", "asgi": {"version": "3.0"}, "http_version": "1.1", "method": method, "path": path, "raw_path": path.encode(), "query_string": query.encode(), "headers": [(b"content-type", b"application/json")], "server": ("x", 80), "client": ("x", 1), "scheme": "http", "root_path": ""}
    run = app(scope, receive, send)
    try:
        while True: run.send(None)
    except StopIteration: pass
    data = _json.loads(got["body"] or b"null")
    print(method, url, "->", got["status"], data if got["status"] < 422 else "refused")
    return got["status"], data
if "app" not in globals(): raise AssertionError("There is no variable called app. Keep the line app = FastAPI().")
`;

  const pk = { packages: ["fastapi"] };

  const APP =
    'from fastapi import FastAPI\n\napp = FastAPI()\nTRIPS = {7: {"km": 3}}\n\n@app.get("/trips/{trip_id}")\nasync def get_trip(trip_id: int):\n    return TRIPS[trip_id]';

  const PROBE = (q, goals, methods, paths, why, c) => ({
    kind: "probe",
    question: q,
    goals,
    code: APP,
    rows: [
      ["Method", methods],
      ["Address", paths]
    ],
    why,
    concept: c,
    hint: "Compare your question with the address above the function, letter by letter. Then look at the type behind trip_id.",
    ask: (m, p) => {
      const id = (p.match(/^\/trips\/(\w+)$/) || [])[1];
      if (!id) return [404, '{"detail": "Not Found"}', `No function listens to <code>${p}</code>.`];
      if (m !== "GET")
        return [405, '{"detail": "Method Not Allowed"}', `The address is known, but only for GET, not for ${m}.`];
      if (!/^\d+$/.test(id))
        return [422, '"Input should be a valid integer"', `The address fits, but “${id}” is not a whole number.`];
      return id === "7"
        ? [200, '{"km": 3}', "7 is a whole number, and trip 7 exists."]
        : [
            500,
            "Internal Server Error",
            `The type is right, but there is no trip ${id}. The code breaks with a KeyError.`
          ];
    }
  });

  Quest.shared.fastapi = { ASK, pk, APP, PROBE };
})();
