const M = Modifier, P = ColorProvider;
const K = { ground: P("#F4F1EA", "#1E1C19"), ink: P("#2B2A27", "#EDE8DF"), soft: P("#5E5A52", "#B9B2A6"), accent: P("#A8500F", "#F0A050"), onAccent: P("#FFFFFF", "#1E1C19"),
  track: P("#DDD6C8", "#3A3631"), line: P("#8E877A", "#7A7368"), box: P("#E6E0D3", "#2C2925") };

const STOPS = [
  { where: "Owoce, pieczywo", shelf: "1A, 2A, 5", at: [82, 600], items: ["Banany", "Chleb"] },
  { where: "Dania, ciastka", shelf: "6A, 16A", at: [82, 330], items: ["Sałatka"] },
  { where: "Wędliny, sery, mięso", shelf: "7, 11", at: [82, 145], items: ["Ser żółty", "Mięso mielone"] },
  { where: "Mleko, masło", shelf: "10", at: [472, 57], items: ["Mleko", "Masło"] },
  { where: "Papier", shelf: "20", at: [537, 300], items: ["Papier toaletowy"] },
  { where: "Jajka, mąka, makaron", shelf: "19B", at: [537, 410], items: ["Jajka", "Mąka"] },
  { where: "Warzywa, słoiki", shelf: "2B, 21A", at: [195, 560], items: ["Ziemniaki", "Olej"] },
  { where: "Papryka, pomidory", shelf: "1B", at: [195, 670], items: ["Papryka"] },
  { where: "Worki", shelf: "21B", at: [305, 718], items: ["Worki na śmieci"] },
  { where: "Przy kasie", shelf: "kasy", at: [380, 772], items: ["Gumy"] },
];
const ALL = STOPS.flatMap(s => s.items);
const gotOf = s => s.got ?? {};  // przykładowe produkty: podmień listy items w STOPS na własne
const SHELVES = [[60, 10, 170, 34], [235, 10, 155, 34], [395, 10, 155, 34], [10, 70, 50, 150], [10, 270, 50, 180], [10, 490, 50, 210], [10, 708, 50, 50],
  [570, 70, 50, 150], [570, 230, 50, 160], [570, 490, 50, 210],
  ...[105, 215, 325, 435].flatMap(x => [[x, 70, 70, 150], [x, 270, 70, 180]]), ...[215, 325, 435].map(x => [x, 490, 70, 210]),
  [105, 495, 70, 20], [105, 520, 70, 85], [105, 630, 70, 70], [215, 740, 70, 28], [325, 740, 70, 28], [435, 740, 70, 28]];
const ROUTE = "M82 785 L82 57 L537 57 L537 470 L195 470 L195 718 L305 718 L305 772 L380 772";

const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const pill = (text, onClick, fill, ink, m = M, high = 40) => Button(m.height(high), { onClick, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ horizontal: 14 }) }, say(text, 15, FontWeight.SemiBold));
const quiet = (text, onClick, says, m = M) => OutlinedButton(m.height(32).semantics({ contentDescription: says }), { onClick, shape: CircleShape, border: BorderStroke(1, K.line), colors: ButtonDefaults.outlinedButtonColors({ contentColor: K.ink }), contentPadding: PaddingValues({ horizontal: 10 }) }, say(text, 13, FontWeight.Medium));
const iconBtn = (icon, says, onClick, enabled = true) => IconButton(M.size(20).requiredSize(32), { onClick, enabled }, Icon(icon, M.size(20), { tint: K.ink, contentDescription: says }));
const ring = (says, s) => Box(M.size(s).border(2, K.soft, CircleShape).semantics({ contentDescription: says }));

widget = {
  initialState: { done: {}, got: null, log: [], sel: null, miss: {} },
  actions: {
    toggle(ctx, a) { const g = { ...gotOf(ctx.state) }; g[a.name] = 1; ctx.state.got = g; ctx.state.log = [...(ctx.state.log ?? []), a.name].slice(-30); },
    lack(ctx, a) { ctx.state.miss = { ...(ctx.state.miss ?? {}), [a.name]: 1 }; ctx.state.log = [...(ctx.state.log ?? []), "x:" + a.name].slice(-30); },
    undo(ctx) {
      const log = [...(ctx.state.log ?? [])], n = log.pop();
      if (n?.startsWith("x:")) { const m = { ...(ctx.state.miss ?? {}) }; delete m[n.slice(2)]; ctx.state.miss = m; }
      else if (n) { const g = { ...gotOf(ctx.state) }; delete g[n]; ctx.state.got = g; }
      ctx.state.log = log;
    },
    reset(ctx) { ctx.state.got = {}; ctx.state.done = {}; ctx.state.log = []; ctx.state.sel = null; ctx.state.miss = {}; },
  },
  leftOut: { small: ["lack"], tall: ["lack"], wide: ["lack"] },
  render(ctx) {
    const W = ctx.width, H = ctx.height, E = edge(ctx), size = ctx.size, flat = H < 160, g = gotOf(ctx.state), miss = ctx.state.miss ?? {}, log = ctx.state.log ?? [];
    const remain = i => STOPS[i].items.filter(n => !g[n] && !miss[n]);
    const missing = ALL.filter(n => miss[n] && !g[n]);
    const left = ALL.filter(n => !g[n] && !miss[n]).length, nextI = STOPS.findIndex((_, i) => remain(i).length);
    const large = size === "large", tall = size === "tall", wide = size === "wide";
    let s = 0;
    if (large) s = Math.min((W - 2 * E - 12 - 110) / 640, (H - 2 * E - 8 - 150) / 790);
    else if (tall) s = Math.min((W - 2 * E) / 640, (H * 0.45) / 790);
    else if (wide && !flat && W >= 330) s = Math.min((H - 2 * E) / 790, (W * 0.45) / 640);
    s = Math.max(0, s);
    const mapW = Math.round(640 * s), mapH = Math.round(790 * s);
    const lw = large ? W - 2 * E : wide && flat ? W - 2 * E - 12 - Math.round(W * 0.3) : wide && s ? W - mapW - 3 * E : W - 2 * E, narrow = lw < 260, tiny = lw < 130, rs = narrow ? 13 : 15;

    const look = i => remain(i).length === 0 ? "done" : i === nextI ? "lit" : "open";
    const map = () => Canvas(M.size(mapW, mapH).semantics({ contentDescription: "Mapa sklepu z trasą" }), { viewport: [640, 790] }, d => {
      SHELVES.forEach(([x, y, sw, sh]) => d.drawRoundRect({ color: K.track, topLeft: Offset(x, y), size: Size(sw, sh), cornerRadius: CornerRadius(8) }));
      d.drawPath({ path: Path(ROUTE), color: K.line, style: Stroke({ width: 2, cap: StrokeCap.Round }) });
      STOPS.forEach((st, i) => { const l = look(i); d.drawCircle({ color: l === "lit" ? K.accent : l === "done" ? K.line : K.ink, radius: l === "lit" ? 44 : 24, center: Offset(st.at[0], st.at[1]) }); });
    });

    const gap = tiny ? 4 : 10, tw = tiny ? 16 : 24, pitch = tiny ? 56 : wide && flat ? 40 : 46;
    const rows = [...STOPS.flatMap((_, i) => { const r = remain(i); return r.length ? [{ key: "h" + i, head: i }, ...r.map(name => ({ key: name, name }))] : []; }),
      ...(missing.length ? [{ key: "hm", head: -1 }, ...missing.map(name => ({ key: "m:" + name, name, gone: true }))] : [])];
    const headRow = (i, k) => Row(M.fillMaxWidth().fillParentMaxHeight(1 / k), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(gap) },
      Box(M.width(tw), { contentAlignment: Alignment.Center }, i < 0 ? Icon("prohibit", M.size(tiny ? 16 : 20), { tint: K.soft }) : tiny ? say(i + 1, 13, FontWeight.Bold, i === nextI ? K.accent : K.ink, M, { softWrap: false }) : Box(M.size(22).background(i === nextI ? K.accent : K.box, CircleShape), { contentAlignment: Alignment.Center }, say(i + 1, 13, FontWeight.Bold, i === nextI ? K.onAccent : K.ink))),
      say(i < 0 ? "Brak w sklepie" : narrow ? STOPS[i].where : STOPS[i].where + " · " + STOPS[i].shelf, rs, FontWeight.SemiBold, i < 0 ? K.soft : K.ink, M.weight(1), { maxLines: 2 }));
    const itemRow = (r, k) => Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).toggleable(false, action("toggle", { name: r.name })), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(gap) },
      Box(M.width(tw), { contentAlignment: Alignment.Center }, ring("Do kupienia", tiny ? 16 : 22)),
      say(r.name, rs, FontWeight.Normal, r.gone ? K.soft : K.ink, M.weight(1), { maxLines: tiny ? 3 : 2 }),
      r.gone || lw < 170 ? null : lw < 260 ? IconButton(M.size(32), { onClick: action("lack", { name: r.name }) }, Icon("prohibit", M.size(20), { tint: K.soft, contentDescription: "Brak w sklepie: " + r.name })) : quiet("Brak", action("lack", { name: r.name }), "Brak w sklepie: " + r.name));
    const empty = m => Column(m.fillMaxWidth().background(K.box, RoundedCornerShape(16)).padding(12), { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.CenterHorizontally },
      say("Wszystko kupione", 15, FontWeight.SemiBold, K.ink, M, { maxLines: 2, textAlign: TextAlign.Center }),
      Spacer(M.height(8)), pill("Nowa lista", action("reset"), K.accent, K.onAccent));
    const list = (m, room) => { if (!rows.length) return empty(m); const k = Math.max(1, Math.floor(room / (pitch * Math.max(1, ctx.fontScale))));
      return LazyColumn(m, items(rows, { key: r => r.key }, r => r.name ? itemRow(r, k) : headRow(r.head, k))); };
    const undo = iconBtn("arrowBendUpLeft", "Cofnij", action("undo"), log.length > 0);
    const countText = left ? left + " do kupienia" : missing.length ? "Reszty brak" : "Gotowe";
    const bw = wide && flat ? Math.round(W * 0.3) : wide && s ? lw : W - 2 * E, bs = bw < 180 ? 13 : 15;
    const bar = Row(M.fillMaxWidth().heightIn({ min: 34 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) },
      say(countText, bs, FontWeight.SemiBold, K.soft, M.weight(1), { maxLines: 2, minLines: bw < 180 ? 2 : 1 }), undo);
    const root = body => Surface({ color: K.ground, contentColor: K.ink }, body);

    if (large) {
      const side = Column(M.weight(1).height(mapH), { verticalArrangement: Arrangement.spacedBy(8) },
        say(countText, 15, FontWeight.SemiBold, K.soft, M, { maxLines: 2, minLines: 2 }), undo);
      return root(Column(M.fillMaxSize().padding({ horizontal: E, top: E }),
        Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(12) }, map(), side),
        Spacer(M.height(8)), list(M.weight(1).padding({ bottom: 8 }), H - E - mapH - 16)));
    }
    if (wide && flat) return root(Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { horizontalArrangement: Arrangement.spacedBy(12) },
      Column(M.width(Math.round(W * 0.3)), bar), list(M.weight(1).fillMaxHeight(), H - 24)));
    if (wide) return root(Row(M.fillMaxSize(), s ? Box(M.padding({ start: E, top: E, bottom: E }), map()) : null,
      Column(M.weight(1).fillMaxHeight().padding({ horizontal: E, top: E - 4 }), bar, Spacer(M.height(4)), list(M.weight(1).padding({ bottom: 8 }), H - E - 44))));
    if (tall) return root(Column(M.fillMaxSize().padding({ horizontal: E, top: E }), { horizontalAlignment: Alignment.CenterHorizontally },
      map(), Spacer(M.height(8)), bar, Spacer(M.height(4)), list(M.weight(1).fillMaxWidth().padding({ bottom: 8 }), H - E - mapH - 52)));
    return root(Column(M.fillMaxSize().padding({ horizontal: E, top: E - 4 }), bar, Spacer(M.height(4)), list(M.weight(1).padding({ bottom: 8 }), H - E - 44)));
  },
};
