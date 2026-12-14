import { files, lines, config } from "../lib.mjs";

const LABELS = ["Observed", "Counted", "Read", "Guessed"];
const NEEDS_EVIDENCE = new Set(["Observed", "Counted"]);

function cells(row) {
  const out = [];
  let cur = "";
  let tick = false;
  for (let i = 0; i < row.length; i++) {
    const ch = row[i];
    if (ch === "`") tick = !tick;
    if (ch === "\\" && row[i + 1] === "|") {
      cur += "|";
      i++;
    } else if (ch === "|" && !tick) {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  out.push(cur.trim());
  return out.slice(1, row.trimEnd().endsWith("|") ? -1 : undefined);
}

export function causesRows(text) {
  const rows = [];
  let fenced = false;
  let cols = null;
  text.forEach((l, i) => {
    if (/^\s*(```|~~~)/.test(l)) {
      fenced = !fenced;
      cols = null;
      return;
    }
    if (fenced || !l.trim().startsWith("|")) {
      cols = null;
      return;
    }
    const c = cells(l.trim());
    if (!cols) {
      const head = c.map((x) => x.toLowerCase());
      if (head.includes("claim") && head.includes("label") && head.includes("evidence")) {
        cols = { claim: head.indexOf("claim"), label: head.indexOf("label"), evidence: head.indexOf("evidence") };
        rows.push({ header: true, line: i + 1 });
      }
      return;
    }
    if (c.every((x) => /^:?-+:?$/.test(x))) return;
    rows.push({ line: i + 1, claim: c[cols.claim] ?? "", label: (c[cols.label] ?? "").replace(/\*/g, ""), evidence: c[cols.evidence] ?? "" });
  });
  return rows;
}

function unit(file) {
  const parts = file.split("/");
  for (let i = 0; i < parts.length; i++) {
    const d = parts[i].match(/\d{4}-\d{2}-\d{2}/);
    if (d) return { key: parts.slice(0, i + 1).join("/"), date: d[0] };
  }
  return null;
}

export default {
  id: "diagnosis-causes-table",
  why:
    "A diagnosis that mixes what the logs show with what was read in the code or guessed leads to fixes for " +
    "causes nobody proved. A dated report under the project's investigation folder (config.json " +
    "diagnosis.roots, dated on or after diagnosis.since) needs a causes table (columns Claim, Label, Evidence), " +
    "each row labelled Observed, Counted, Read or Guessed, and Observed and Counted rows must point at their " +
    "evidence. A fix plan rests only on Observed and Counted rows. Guessing is allowed, unlabelled guessing is " +
    "not. A report that claims no cause opts out with a line 'Not a diagnosis: <what it is>'. Method: the " +
    "diagnose skill.",
  run() {
    const { roots: ROOTS = ["docs/investigations"], since: SINCE = "9999-12-31" } = config().diagnosis ?? {};
    const out = [];
    const units = new Map();
    for (const f of files(ROOTS, [".md"])) {
      const text = lines(f);
      const rows = causesRows(text);
      const u = unit(f);
      const settled = rows.some((r) => r.header) || text.some((l) => /^Not a diagnosis:\s*\S/i.test(l.trim()));
      if (u && u.date >= SINCE) units.set(u.key, (units.get(u.key) ?? false) || settled);
      for (const r of rows.filter((x) => !x.header)) {
        if (!LABELS.includes(r.label))
          out.push({ file: f, line: r.line, msg: `label "${r.label}" is not one of ${LABELS.join(", ")}: ${r.claim.slice(0, 60)}` });
        else if (NEEDS_EVIDENCE.has(r.label) && (!r.evidence || /^(none|n\/a|-|—)$/i.test(r.evidence)))
          out.push({ file: f, line: r.line, msg: `${r.label} row has no evidence pointer: ${r.claim.slice(0, 60)}` });
      }
    }
    for (const [key, has] of units) if (!has) out.push({ file: key, msg: "no causes table (a table with Claim, Label and Evidence columns); if this report does not claim a cause, say so in one line: Not a diagnosis: <what it is>" });
    return out;
  },
};
