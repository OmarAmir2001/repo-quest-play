/* A small stand-in for docker build and docker run. It follows Docker's rules (order, folders, cache, user), the seconds are typical values.
   Quest.dockerSim(lines) -> {rows:[{i,text,secs}], err:{i,out,why}, size, root, secret, run:{ok,i,out,why}, again(file)} */
(function () {
  const Q = window.Quest;
  Q.dockerSim = function (lines) {
    const rows = [],
      files = new Set(),
      users = new Set(["root"]);
    let wd = "/",
      user = "root",
      pip = null,
      cmd = -1,
      size = 0,
      secret = -1,
      first = {};
    const bad = (i, out, why) => ({ rows, err: { i, out, why } });
    for (let i = 0; i < lines.length; i++) {
      const L = lines[i],
        [op, ...rest] = L.split(" "),
        arg = rest.join(" ");
      if (!i && op !== "FROM")
        return bad(
          0,
          "ERROR: no build stage in current context",
          "Every Dockerfile begins with <code>FROM</code>. Without a base image there is no Python and no Linux to put your files on."
        );
      if (i && op === "FROM")
        return bad(
          i,
          "Everything above this line is thrown away",
          "A second <code>FROM</code> starts a new, empty image. What you did above is lost."
        );
      let secs = 0.1;
      if (op === "FROM") {
        const slim = /slim/.test(arg);
        secs = slim ? 6 : 24;
        size = slim ? 130 : 1000;
      } else if (op === "WORKDIR") wd = arg;
      else if (op === "COPY") {
        const all = arg === ". .";
        for (const f of all ? ["main.py", "requirements.txt"] : [rest[0]]) files.add(wd + "|" + f);
        for (const f of all ? ["main.py", "requirements.txt", "any"] : [rest[0]])
          if (first[f] === undefined) first[f] = i;
        if (rest[0] === ".env") secret = i;
        secs = all ? 0.3 : 0.1;
        size += 1;
      } else if (op === "USER") user = arg;
      else if (op === "RUN") {
        if (!users.has(user))
          return bad(
            i,
            `ERROR: unable to find user ${user}: no matching entries in passwd file`,
            "You switched to a user that does not exist yet. Create it with <code>useradd</code> first."
          );
        if (/useradd/.test(arg)) {
          if (user !== "root")
            return bad(
              i,
              "useradd: Permission denied.",
              "Only root may create users. Do this before <code>USER</code>."
            );
          users.add("app");
          secs = 0.4;
        }
        if (/pip install/.test(arg)) {
          if (!files.has(wd + "|requirements.txt"))
            return bad(
              i,
              "ERROR: Could not open requirements file:\n[Errno 2] No such file or directory: 'requirements.txt'",
              files.size
                ? `pip looks in <code>${wd}</code>, but the file was copied to another folder. Look at where <code>WORKDIR</code> stands.`
                : "pip looks for <code>requirements.txt</code> <b>inside the image</b>, and nobody has copied it there yet."
            );
          pip = { i, user };
          secs = 41;
          size += 180;
        }
      } else if (op === "CMD") cmd = i;
      rows.push({ i, text: L, secs });
    }
    const main = files.has(wd + "|main.py");
    const run =
      cmd < 0
        ? {
            ok: false,
            i: lines.length - 1,
            out: "$ docker ps -a\nSTATUS: Exited (0)",
            why: "It stopped at once, because nobody told it what to start. A <code>CMD</code> block is missing."
          }
        : !users.has(user)
          ? {
              ok: false,
              i: lines.findIndex((l) => /^USER/.test(l)),
              out: `docker: Error response from daemon: unable to find user ${user}`,
              why: "You switched to a user that was never created. Add the <code>useradd</code> block above this one."
            }
          : !pip
            ? {
                ok: false,
                i: cmd,
                out: 'exec: "uvicorn": executable file not found in $PATH',
                why: "uvicorn was never installed. The image has Python, but none of your packages."
              }
            : pip.user !== "root"
              ? {
                  ok: false,
                  i: pip.i,
                  out: 'exec: "uvicorn": executable file not found in $PATH',
                  why: "pip ran as <code>app</code>, so it put uvicorn in that user’s own folder, where nobody finds it. Install first, switch the user afterwards."
                }
              : !main
                ? {
                    ok: false,
                    i: cmd,
                    out: 'ERROR: Error loading ASGI app. Could not import module "main".',
                    why:
                      files.size && [...files].some((f) => /main/.test(f))
                        ? "main.py was copied to another folder. Put <code>WORKDIR</code> before you copy."
                        : "Your code is not in the image. Which block copies <code>main.py</code>?"
                  }
                : { ok: true, i: cmd };
    return {
      rows,
      size,
      secret,
      root: user === "root",
      pip: pip && pip.i,
      run,
      copyAll: first.any,
      // what a second build does after one file changed: everything from its first COPY on runs again
      again: (f) =>
        rows.map((r) => ({
          ...r,
          cached: r.i < (first[f] === undefined ? 1e9 : first[f]),
          secs: r.i < (first[f] === undefined ? 1e9 : first[f]) ? 0 : r.secs
        }))
    };
  };
})();
