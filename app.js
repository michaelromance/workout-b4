/* ================================================================
   Block 5: Barbara's Six — Painted Sky PWA
   Barbara's six-day program, run through the same engine.
   Completion-based weeks: finish all 6 days to advance.
   ================================================================ */

const BLOCK = {
  name: "Block 5: Barbara's Six",
  weeks: 6,
  // Week 4 is a hard deload. Not a prompt. A spa week.
  deloadWeek: 4,
  rpeCap: { 1: 8, 2: 8, 3: 8, 4: 6, 5: 9, 6: 9 },
};

/*
 Exercise fields:
  key        stable id for progression tracking
  name       display name (primary variant)
  type       'weighted' | 'bodyweight'
  repRange   [bottom, top]
  start      Block 4 calibrated starting weight (null = find your weight)
  inc        weight increment when set-1 trigger fires
  rest       rest seconds after a done set
  implement  'smith' | 'db' | 'stack' | 'bw' | 'barbell'  (plate math)
  isCore     mandatory finisher
  amrapTotal true = progression target is total reps across all sets (pull-ups)
  cue        coaching cue
  alts       swap variants: [{name, implement, start, inc, note}] — each variant keeps its own history
*/
/*
 Barbara's programming is baked into the three Block 4 days (not a separate mode).
 Where her lift and the old Block 4 lift fill the same slot, hers is primary and
 the old lift is an alt, so every variant keeps its own progression history.
 Day-level extras (all optional, all days have them now):
  warmup / cooldown   phase cards before the first and after the last exercise
  supersets           [{label, indices}] UI grouping; rest:0 = go straight to partner
  isAb                reps count toward the 200-rep ab accumulator
*/
const DAY_COLORS = { d1: "#4f6b8a", d2: "#7a2f2b", d3: "#3b5a48", fb1: "#5a5f66", bb: "#8a6d3b", // slate, oxblood, bottle green, ochre (Barbara)
  b5d1: "#3b5a48", b5d2: "#7a2f2b", b5d3: "#4f6b8a", b5d4: "#3e5d63", b5d5: "#8a6d3b", b5d6: "#6b3d2e" }; // Block 5: pull green, leg oxblood, push slate, petrol, Barbara ochre, rust
const LAYOUT = 6; // bump when a day's exercise list changes; old open sessions are ignored
const BARBARA_WARMUP = [
  "Neck circles",
  "Shoulder rolls",
  "Torso twists",
  "Plank shoulder taps",
  "Band pull-aparts",
  "Leg swings",
];
const BARBARA_COOLDOWN = [
  "Across-and-above stretch",
  "Chest / biceps stretch",
  "Figure 4 stretch",
  "Thread the needle",
];
/* Barbara's Oct 30 full-body page: her newer warm-up and cool-down. Used on Lower. */
const BARBARA_WARMUP_A = [
  { t:"Leg swings, front/back", dose:"10 per leg" },
  { t:"Leg swings, side to side", dose:"10 per leg" },
  { t:"Arm swings", dose:"10" },
  { t:"Knees-to-chest hugs", dose:"5" },
  { t:"Torso rotations", dose:"10" },
  { t:"Inchworm + push-up", dose:"4" },
];
const BARBARA_COOLDOWN_A = [
  { t:"Scorpion stretch" },
  { t:"Child's pose, lat bias" },
  { t:"Cobra (Barbara's \"snake\")" },
  { t:"Foam rolling" },
];
/* Warm-up and cool-down are tracked steps (Nov 2026), not text on exercise 1.
   StairMaster opens every day. Its minutes are adjustable, remembered as the default,
   and the session logs what you actually did. Phase items are keyed by their text. */
const STAIR = { t:"StairMaster", stair:true };
const RUN = { t:"Run", stair:true, run:true }; // Block 5 Day 4: same stepper + timer, longer default
const STAIR_DEFAULT = 5, STAIR_MIN = 1, STAIR_MAX = 30, RUN_DEFAULT = 20, RUN_MAX = 60;
function normPhase(list) { return (list || []).map(x => typeof x === "string" ? { t:x } : x); }
function opener(day) { return day && day.cardio ? RUN : STAIR; }
function phaseList(day, kind) {
  if (kind === "warmup") return [opener(day), ...normPhase(day.warmup)];
  return normPhase(day.cooldown);
}
function phaseMap(s, kind) { s.phases = s.phases || {}; return (s.phases[kind] = s.phases[kind] || {}); }
function phaseCount(s, day, kind) {
  const items = phaseList(day, kind), got = (s && s.phases && s.phases[kind]) || {};
  return { n: items.filter(it => got[it.t]).length, of: items.length };
}
/* ---- Workout 04: sessions with Barbara (Nov 2026) ----
   Her programming changes every time, so there's no template: start blank, add what she had you do.
   These count for attendance, streaks, PRs and estimated maxes. They never drive the app days'
   "beat this" targets (lastPerformance skips them) and never touch the week counter (DAYS only). */
const FLEX_DAY = { id:"bb", label:"Barbara", exercises:[] };
const FLEX_EXTRAS = [
  { name:"EZ-Bar Curl", implement:"barbell" },
  { name:"Leg Extension", implement:"stack" },
  { name:"Barbell Romanian Deadlift", implement:"barbell" },
  { name:"Cable Lat Pulldown", implement:"stack" },
  { name:"Seated Cable Row", implement:"stack" },
  { name:"Treadmill / bike intervals", implement:"bw" },
];
function flexLibrary() {
  const seen = new Map();
  const add = (name, implement) => { if (name && !seen.has(name)) seen.set(name, implement || "lb"); };
  DAYS.concat(B4_DAYS).forEach(d => d.exercises.forEach(ex => { add(ex.name, ex.implement); ex.alts.forEach(a => add(a.name, a.implement)); }));
  FLEX_EXTRAS.forEach(x => add(x.name, x.implement));
  Object.values(D.sessions).filter(s => s.flex).forEach(s => (s.exercises || []).forEach(e => add(e.variantName, e.implement)));
  return [...seen.entries()].map(([name, implement]) => ({ name, implement })).sort((a, b) => a.name.localeCompare(b.name));
}
function flexImplement(name) {
  const hit = flexLibrary().find(x => x.name.toLowerCase() === String(name).toLowerCase());
  if (hit) return hit.implement;
  return /\(pin\)\s*$/i.test(name) ? "pin" : "lb";
}
function stairMinutes(s, day) {
  if (s && s.phases && s.phases.stairMin) return s.phases.stairMin;
  if (day && day.cardio) return (D && D.prefs && D.prefs.runMin) || RUN_DEFAULT;
  return (D && D.prefs && D.prefs.stairMin) || STAIR_DEFAULT;
}

/* Russian twist is a swap option on every day's core lift (Nov 18), not its own slot.
   Alts may carry their own repRange and cue; variantOf passes them through. */
const RTWIST = { name:"Russian Twist (weighted)", implement:"db", start:10, inc:5, note:"one DB or plate", repRange:[20,30],
  cue:"Lean back about 45 degrees. Turn the ribs, not just the arms. Every touch counts: 20 = 10 per side. Hit 30 and the weight goes up." };
/* ---- LEGACY: Block 4 days (Oct-Nov 2026). Not selectable since Block 5. Kept so Block 4
   sessions (dayId d1/d2/d3) still render in history, feed progression by name, and keep their titles. ---- */
const B4_DAYS = [
  /* v3 (Oct 14): rebuilt from 9 logged sessions + research.
     Budget: ~15 working sets/day, so 3-min natural rests still finish near 45 min.
     Biggest lifts first with ramp sets; supersets only pair NON-competing muscles;
     core rides inside a superset instead of being the last thing standing. */
  {
    id: "d1", label: "Upper Push",
    warmup: BARBARA_WARMUP, cooldown: BARBARA_COOLDOWN,
    supersets: [
      { label: "Delts + Core", station: "DB rack + floor beside it", indices: [3, 4] },
    ],
    exercises: [
      // Barbara's bench format, run solo: ramp up, ONE heavy top set, then two lighter back-off sets.
      // topset.back = back-off rep range, topset.pct = back-off load as a share of the top set.
      { key:"bench_top", name:"Barbell Bench Press", type:"weighted", repRange:[4,6], start:135, inc:5, rest:180, implement:"barbell", ramp:true,
        topset:{ back:[6,8], pct:0.825 },
        cue:"Barbara's format. One heavy top set, then two back-off sets. Feet planted, shoulder blades pinned, bar to the chest every rep.",
        alts:[
          {name:"Smith Bench Press", implement:"smith", start:115, inc:5, note:"smith bar"},
        ] },
      { key:"btnpress", name:"BB Behind-the-Neck Press", type:"weighted", repRange:[8,10], start:55, inc:5, rest:150, implement:"barbell", ramp:true,
        cue:"Barbara's pick. Bar just past the ears. Controlled press. Don't force depth.",
        alts:[
          {name:"Seated DB Shoulder Press", implement:"db", start:40, inc:5, note:"per DB"},
          {name:"Seated BB OHP", implement:"barbell", start:65, inc:5, note:"standard press"},
        ] },
      { key:"cgbp", name:"Close Grip Bench Press", type:"weighted", repRange:[12,14], start:85, inc:5, rest:120, implement:"barbell",
        cue:"Barbara's pick. Hands shoulder-width. Elbows tucked. Tricep emphasis.",
        alts:[{name:"Cable Rope Pushdown (pin)", implement:"pin", start:null, inc:1, note:"if the bench is taken"}] },
      /* SS Delts + Core: side delts and abs don't compete */
      { key:"latraise", name:"DB Lateral Raise", type:"weighted", repRange:[10,15], start:15, inc:5, rest:45, implement:"db",
        cue:"Slow eccentric. No momentum. Build to 15 before going heavier.", alts:[] },
      { key:"crunch_p", name:"Cable Crunch (pin)", type:"weighted", repRange:[12,20], start:null, inc:1, rest:60, implement:"pin", isCore:true, isAb:true,
        cue:"Curl ribs to pelvis. Don't bow at hips. Climb toward Barbara's 20 before adding weight.",
        alts:[
          {name:"Cable Crunch", implement:"stack", start:60, inc:5, note:"lb stack, other gyms"},
          {name:"Reverse Crunch", implement:"bw", start:null, inc:0, note:"bodyweight"},
          RTWIST,
        ] },
    ],
  },
  {
    id: "d2", label: "Lower",
    warmup: BARBARA_WARMUP_A.concat([
      { t:"Side plank reach & kick back", dose:"12 per side · Barbara's activation" },
      { t:"Glute bridge", dose:"12 · bodyweight or light" },
    ]),
    cooldown: BARBARA_COOLDOWN_A,
    supersets: [
      { label: "Floor", station: "a mat, a stability ball and one DB", indices: [3, 4] },
    ],
    exercises: [
      { key:"squat_b", name:"BB Front Squat", type:"weighted", repRange:[8,10], start:95, inc:5, rest:180, implement:"barbell", ramp:true,
        cue:"Barbara's pick. Elbows high, chest up. Depth to parallel.",
        alts:[
          {name:"Goblet Squat", implement:"db", start:40, inc:5, note:"wrist-friendly"},
          {name:"Barbell Squat", implement:"barbell", start:115, inc:5, note:"back squat"},
        ] },
      { key:"hinge", name:"Barbell Deadlift (Form)", type:"weighted", repRange:[8,10], start:135, inc:5, rest:150, implement:"barbell", ramp:true,
        cue:"Barbara's form protocol. Hip hinge, flat back, controlled. No ego weight.",
        alts:[{name:"DB Romanian Deadlift", implement:"db", start:55, inc:5, note:"per DB"}] },
      { key:"legpress", name:"DB Reverse Lunge", type:"weighted", repRange:[10,12], start:30, inc:5, rest:90, implement:"db",
        cue:"Long step back. Controlled descent. Alternate legs each rep.",
        alts:[{name:"Leg Press", implement:"stack", start:null, inc:10, note:"machine"}] },
      /* SS Floor: hamstrings by knee flexion (not another hinge) + abs */
      { key:"hamcurl", name:"Stability Ball Hamstring Curl", type:"bodyweight", repRange:[10,15], start:null, inc:0, rest:30, implement:"bw",
        cue:"Hips up the whole set. Heels pull the ball in, slow on the way out.",
        alts:[
          {name:"Seated Leg Curl", implement:"stack", start:120, inc:5, note:"machine"},
          {name:"Single-Leg DB RDL", implement:"db", start:30, inc:5, note:"per side"},
        ] },
      { key:"knees", name:"Hanging Knee Raise", type:"bodyweight", repRange:[10,15], start:null, inc:0, rest:60, implement:"bw", isCore:true, isAb:true,
        cue:"Posterior pelvic tilt at top. No swinging.",
        alts:[{name:"Lying Leg Raise", implement:"bw", start:null, inc:0, note:"bodyweight"}, RTWIST] },
    ],
  },
  {
    id: "d3", label: "Upper Pull",
    warmup: BARBARA_WARMUP, cooldown: BARBARA_COOLDOWN,
    supersets: [
      { label: "Row + Press", station: "one incline bench + one pair of DBs", indices: [1, 2] },
      { label: "Lats + Rear Delts", station: "cable, high pulley, rope", indices: [3, 4] },
      { label: "Biceps + Core", station: "cable, low pulley + floor beside it, one DB", indices: [5, 6] },
    ],
    exercises: [
      { key:"pullups", name:"Pull-ups", type:"bodyweight", repRange:[5,10], start:null, inc:0, rest:150, implement:"bw", amrapTotal:true,
        cue:"First lift of the day, on purpose. Fresh arms, clean reps, log every one.",
        alts:[{name:"Lat Pulldown (wide neutral)", implement:"stack", start:100, inc:5, note:"machine fallback"}] },
      /* SS Row + Press: agonist-antagonist, the pairing research says keeps volume */
      { key:"csrow", name:"Chest-Supported DB Row", type:"weighted", repRange:[8,12], start:45, inc:5, rest:60, implement:"db",
        cue:"Face down on the incline bench, same angle as the press. Squeeze at top.",
        alts:[{name:"One-Arm DB Row", implement:"db", start:50, inc:5, note:"per side, flat bench"}] },
      { key:"incline", name:"DB Incline Bench Press", type:"weighted", repRange:[8,10], start:50, inc:5, rest:60, implement:"db",
        cue:"30-45 degree incline. Controlled press.", alts:[] },
      /* SS Lats + Rear Delts */
      { key:"pullover_c", name:"Cable Straight-Arm Pulldown (pin)", type:"weighted", repRange:[12,15], start:null, inc:1, rest:30, implement:"pin",
        cue:"Barbara's pullover, cable version. Same rope as the face pull. Arms long, sweep to the hips.",
        alts:[{name:"DB Pullover", implement:"db", start:25, inc:5, note:"Barbara's original, bench + DB"}] },
      { key:"facepull_p", name:"Cable Face Pull (pin)", type:"weighted", repRange:[12,20], start:null, inc:1, rest:60, implement:"pin",
        cue:"Rope to forehead, elbows high, thumbs back. Balances all the pressing.",
        alts:[{name:"Band Pull-Apart", implement:"bw", start:null, inc:0, note:"band"}] },
      /* SS Biceps + Core */
      { key:"bbcurl_p", name:"Behind-Back Cable Curl (pin)", type:"weighted", repRange:[12,15], start:null, inc:1, rest:30, implement:"pin",
        cue:"Barbara's pick. Low pulley, cable behind you. Long head stretch. Full ROM.",
        alts:[
          {name:"Behind-Back Cable Curl", implement:"stack", start:15, inc:5, note:"lb stack, other gyms"},
          {name:"DB Hammer Curl", implement:"db", start:15, inc:5, note:"if the cable is taken"},
        ] },
      { key:"pallof_p", name:"Pallof Press (pin)", type:"weighted", repRange:[10,10], start:null, inc:1, rest:60, implement:"pin", isCore:true, isAb:true,
        cue:"Press + hold 2 sec. 10 per side. Anti-rotation.",
        alts:[
          {name:"Pallof Press", implement:"stack", start:25, inc:5, note:"lb stack, other gyms"},
          {name:"Dead Bug", implement:"bw", start:null, inc:0, note:"bodyweight, 10/side"},
          RTWIST,
        ] },
    ],
  },
];

/* ================================================================
   BLOCK 5 (Dec 2026): Barbara's six-day program, run through the engine.
   Her sheet, her order. Rep ranges are [her number - 2, her number] so the
   engine still has room to climb: hit her number on set 1 and the weight goes up.
   New day-level flags:
    coach    her supervised day (Friday). Her loads, her call. Logged like any day and
             counts for the week, but never sets solo targets (lastPerformance skips it).
    cardio   the run replaces the StairMaster as the day's opener.
   New exercise fields:
    sets     prescribed set count (default 3)
    timed    reps are seconds (planks)
    pct1rm   load = this share of the estimated bench max (Day 3 volume bench)
   ================================================================ */
const ABS_ANY = key => ({ key, name:"Ab Finisher (any)", type:"bodyweight", repRange:[20,50], start:null, inc:0, rest:45, implement:"bw", isCore:true, isAb:true,
  cue:"Barbara's \"Abs!!\". Any ab move you like, as many clean reps as you can. Every rep goes on the accumulator.",
  alts:[
    {name:"Hanging Knee Raise", implement:"bw", start:null, inc:0, note:"bodyweight"},
    {name:"Reverse Crunch", implement:"bw", start:null, inc:0, note:"bodyweight"},
    RTWIST,
  ] });
const DAYS = [
  {
    id: "b5d1", label: "Back + Biceps",
    warmup: BARBARA_WARMUP, cooldown: BARBARA_COOLDOWN,
    exercises: [
      { key:"b5_latwide", name:"Wide-Grip Lat Pulldown", type:"weighted", sets:4, repRange:[8,10], start:null, inc:5, rest:90, implement:"stack",
        cue:"Hands outside shoulder width. Chest up, pull to the collarbone, no leaning back to cheat it.",
        alts:[
          {name:"Lat Pulldown (wide neutral)", implement:"stack", start:100, inc:5, note:"neutral handles"},
          {name:"Pull-ups", implement:"bw", start:null, inc:0, note:"if the machine is taken"},
        ] },
      { key:"b5_latclose", name:"Neutral-Grip Lat Pulldown", type:"weighted", repRange:[8,10], start:null, inc:5, rest:90, implement:"stack",
        cue:"Close neutral handle. Elbows drive down to the ribs. Full stretch at the top.",
        alts:[
          {name:"Reverse-Grip Lat Pulldown", implement:"stack", start:null, inc:5, note:"underhand, Barbara's other option"},
          {name:"Cable Straight-Arm Pulldown (pin)", implement:"pin", start:null, inc:1, note:"if the pulldown is taken"},
        ] },
      { key:"b5_bbrow", name:"Barbell Bent-Over Row", type:"weighted", repRange:[8,10], start:null, inc:5, rest:120, implement:"barbell", ramp:true,
        cue:"Hinge to about 45 degrees, flat back. Bar to the belly button. No standing up into it.",
        alts:[{name:"Chest-Supported DB Row", implement:"db", start:45, inc:5, note:"per DB, back-friendly"}] },
      { key:"b5_dbrow", name:"One-Arm DB Row", type:"weighted", repRange:[10,12], start:50, inc:5, rest:60, implement:"db",
        cue:"Hand and knee on the bench. Pull the elbow to the hip, not the shoulder. 12 per side.",
        alts:[{name:"Seated Cable Row", implement:"stack", start:null, inc:5, note:"machine"}] },
      { key:"b5_bbcurl", name:"Barbell Curl", type:"weighted", sets:4, repRange:[8,10], start:null, inc:5, rest:75, implement:"barbell",
        cue:"Elbows pinned to your sides. No hip swing. Lower it slower than you lift it.",
        alts:[
          {name:"EZ-Bar Curl", implement:"barbell", start:null, inc:5, note:"easier on the wrists"},
          {name:"DB Curl", implement:"db", start:null, inc:5, note:"per DB"},
        ] },
      { key:"b5_hammer", name:"DB Hammer Curl", type:"weighted", repRange:[8,10], start:15, inc:5, rest:60, implement:"db",
        cue:"Thumbs up, full range, no momentum.",
        alts:[{name:"Cable Rope Hammer Curl (pin)", implement:"pin", start:null, inc:1, note:"low pulley, rope"}] },
      { key:"b5_wrist", name:"Behind-the-Back Wrist Curl", type:"weighted", repRange:[10,12], start:null, inc:5, rest:45, implement:"barbell",
        cue:"Bar behind you, palms back. Let it roll to the fingertips, then curl it up with the wrists only.",
        alts:[{name:"DB Wrist Curl", implement:"db", start:null, inc:5, note:"forearm on the bench"}] },
      { key:"b5_plank1", name:"Plank", type:"bodyweight", timed:true, repRange:[60,90], start:null, inc:0, rest:45, implement:"bw", isCore:true,
        cue:"Log seconds, not reps. Glutes tight, ribs down, straight line. Shaking is fine. Sagging isn't.",
        alts:[] },
    ],
  },
  {
    id: "b5d2", label: "Quads + Calves",
    warmup: BARBARA_WARMUP_A, cooldown: BARBARA_COOLDOWN_A,
    exercises: [
      { key:"b5_fsquat", name:"BB Front Squat", type:"weighted", sets:4, repRange:[8,10], start:95, inc:5, rest:150, implement:"barbell", ramp:true,
        cue:"Elbows high, chest up. Depth to parallel.",
        alts:[{name:"Goblet Squat", implement:"db", start:40, inc:5, note:"wrist-friendly"}] },
      { key:"b5_bsquat", name:"Barbell Squat", type:"weighted", repRange:[8,10], start:115, inc:5, rest:150, implement:"barbell", ramp:true,
        cue:"Back squat. Bar on the traps, brace, sit between the hips. Second squat of the day, so own the reps.",
        alts:[{name:"Leg Press", implement:"stack", start:null, inc:10, note:"if the rack is taken"}] },
      { key:"b5_flunge", name:"DB Front Lunge", type:"weighted", repRange:[8,10], start:null, inc:5, rest:75, implement:"db",
        cue:"Step forward, back knee kisses the floor, push back to start. 10 per side.",
        alts:[{name:"DB Reverse Lunge", implement:"db", start:30, inc:5, note:"per DB, knee-friendlier"}] },
      { key:"b5_bss", name:"Bulgarian Split Squat", type:"weighted", repRange:[8,10], start:null, inc:5, rest:75, implement:"db",
        cue:"Back foot on the bench. Torso tall for quads. 10 per side, weaker leg first.",
        alts:[{name:"Bodyweight Bulgarian Split Squat", implement:"bw", start:null, inc:0, note:"no DBs"}] },
      { key:"b5_legext", name:"Leg Extension", type:"weighted", repRange:[10,12], start:null, inc:5, rest:60, implement:"stack",
        cue:"Pause one second at the top. Slow down.",
        alts:[{name:"Goblet Squat (heels up)", implement:"db", start:null, inc:5, note:"no machine"}] },
      { key:"b5_calf", name:"Standing Calf Raise (DBs)", type:"weighted", repRange:[10,12], start:null, inc:5, rest:45, implement:"db",
        cue:"Full stretch at the bottom, one second squeeze at the top. No bouncing.",
        alts:[{name:"Seated Calf Raise", implement:"stack", start:null, inc:5, note:"machine"}] },
    ],
  },
  {
    id: "b5d3", label: "Chest + Triceps",
    warmup: BARBARA_WARMUP, cooldown: BARBARA_COOLDOWN,
    exercises: [
      { key:"b5_benchvol", name:"Barbell Bench Press (Volume)", type:"weighted", repRange:[12,14], pct1rm:0.5, start:null, inc:5, rest:120, implement:"barbell", ramp:true,
        cue:"Barbara's volume bench. About half your max, 3 sets of 12-14. Same setup as a heavy set: feet planted, shoulder blades pinned.",
        alts:[{name:"Smith Bench Press (Volume)", implement:"smith", start:null, inc:5, note:"smith bar"}] },
      { key:"b5_dbbench", name:"DB Bench Press", type:"weighted", repRange:[8,10], start:null, inc:5, rest:90, implement:"db",
        cue:"Flat bench. DBs touch the chest line, press up and slightly in.",
        alts:[{name:"Machine Chest Press", implement:"stack", start:null, inc:5, note:"machine"}] },
      { key:"b5_incline", name:"DB Incline Bench Press", type:"weighted", repRange:[8,10], start:50, inc:5, rest:90, implement:"db",
        cue:"30-45 degree incline. Controlled press.",
        alts:[{name:"Incline Machine Press", implement:"stack", start:null, inc:5, note:"machine"}] },
      { key:"b5_fly", name:"DB Chest Fly", type:"weighted", repRange:[8,10], start:null, inc:5, rest:60, implement:"db",
        cue:"Soft elbows, wide arc, stretch at the bottom. It's a hug, not a press.",
        alts:[{name:"Cable Chest Fly (pin)", implement:"pin", start:null, inc:1, note:"Barbara's other option"}] },
      { key:"b5_dbcg", name:"DB Close-Grip Bench Press", type:"weighted", sets:4, repRange:[6,8], start:null, inc:5, rest:90, implement:"db",
        cue:"DBs pressed together the whole rep, elbows tucked. Triceps do the work.",
        alts:[{name:"Close Grip Bench Press", implement:"barbell", start:85, inc:5, note:"barbell"}] },
      { key:"b5_pdbar", name:"Cable Straight-Bar Pushdown (pin)", type:"weighted", repRange:[8,10], start:null, inc:1, rest:60, implement:"pin",
        cue:"Straight bar. Elbows pinned, full lockout, slow on the way up.",
        alts:[{name:"Cable Straight-Bar Pushdown", implement:"stack", start:null, inc:5, note:"lb stack, other gyms"}] },
      { key:"b5_pdrope", name:"Cable Rope Pushdown (pin)", type:"weighted", repRange:[8,10], start:null, inc:1, rest:60, implement:"pin",
        cue:"Same station, swap to the rope. Spread it at the bottom.",
        alts:[
          {name:"Cable Rope Pushdown", implement:"stack", start:35, inc:5, note:"lb stack, other gyms"},
          {name:"DB Overhead Extension", implement:"db", start:40, inc:5, note:"single DB, both hands"},
        ] },
    ],
  },
  {
    id: "b5d4", label: "Cardio + Core", cardio: true,
    warmup: [], cooldown: BARBARA_COOLDOWN_A,
    exercises: [
      { key:"b5_plank4", name:"Plank", type:"bodyweight", timed:true, repRange:[60,90], start:null, inc:0, rest:45, implement:"bw",
        cue:"Barbara said a minute each. Log seconds. Past 90 is showing off; slow the breathing instead.",
        alts:[] },
      { key:"b5_side", name:"Side Plank", type:"bodyweight", timed:true, sets:2, repRange:[30,45], start:null, inc:0, rest:30, implement:"bw",
        cue:"Log the seconds per side. Hips high, stacked feet or staggered.",
        alts:[] },
      { key:"b5_crunch", name:"Cable Crunch (pin)", type:"weighted", repRange:[12,15], start:null, inc:1, rest:60, implement:"pin", isCore:true, isAb:true,
        cue:"Curl ribs to pelvis. Don't bow at the hips.",
        alts:[
          {name:"Cable Crunch", implement:"stack", start:60, inc:5, note:"lb stack, other gyms"},
          {name:"Reverse Crunch", implement:"bw", start:null, inc:0, note:"bodyweight"},
          RTWIST,
        ] },
      ABS_ANY("b5_abs4"),
    ],
  },
  {
    id: "b5d5", label: "Power · with Barbara", coach: true,
    warmup: BARBARA_WARMUP, cooldown: BARBARA_COOLDOWN,
    exercises: [
      { key:"b5_power", name:"Barbell Bench Press", type:"weighted", repRange:[5,5], start:155, inc:5, rest:180, implement:"barbell",
        cue:"Power bench with Barbara. Her weight, her spot. Log what actually went up.", alts:[] },
      { key:"b5_cj", name:"Clean and Jerk", type:"weighted", sets:4, repRange:[2,2], start:null, inc:5, rest:120, implement:"barbell",
        cue:"Technique lift. Barbara coaches it; you just log it.", alts:[] },
      { key:"b5_snatch", name:"DB Snatch", type:"weighted", sets:4, repRange:[6,6], start:null, inc:5, rest:90, implement:"db",
        cue:"One arm, floor to overhead in one move. 6 per arm.", alts:[] },
      { key:"b5_pushpress", name:"BB Push Press", type:"weighted", repRange:[8,8], start:null, inc:5, rest:120, implement:"barbell",
        cue:"Dip and drive with the legs, finish with the arms.", alts:[] },
      { key:"b5_dbpress", name:"Seated DB Shoulder Press", type:"weighted", repRange:[10,10], start:40, inc:5, rest:75, implement:"db",
        cue:"Back on the pad, press straight up.", alts:[] },
      { key:"b5_lat", name:"DB Lateral Raise", type:"weighted", repRange:[10,10], start:15, inc:5, rest:45, implement:"db",
        cue:"Slow eccentric. No momentum.", alts:[] },
      { key:"b5_front", name:"DB Front Raise", type:"weighted", repRange:[10,10], start:null, inc:5, rest:45, implement:"db",
        cue:"To eye level, no higher. Control the way down.", alts:[] },
      { key:"b5_rdf", name:"DB Rear Delt Fly", type:"weighted", repRange:[10,10], start:null, inc:5, rest:45, implement:"db",
        cue:"Bent over, light DBs, lead with the elbows.", alts:[] },
      { key:"b5_serratus", name:"Serratus Push-up", type:"bodyweight", sets:2, repRange:[10,10], start:null, inc:0, rest:45, implement:"bw",
        cue:"Arms locked. Shoulder blades pinch, then push the floor away.", alts:[] },
    ],
  },
  {
    id: "b5d6", label: "Glutes + Hams",
    warmup: BARBARA_WARMUP_A.concat([
      { t:"Side plank reach & kick back", dose:"12 per side · Barbara's activation" },
      { t:"Glute bridge", dose:"12 · bodyweight or light" },
    ]),
    cooldown: BARBARA_COOLDOWN_A,
    exercises: [
      { key:"b5_dead", name:"Barbell Deadlift", type:"weighted", sets:4, repRange:[4,6], start:null, inc:5, rest:180, implement:"barbell", ramp:true,
        cue:"Heavier than the form sets, same rules. Hip hinge, flat back, bar drags the legs. No ego weight.",
        alts:[
          {name:"Barbell Deadlift (Form)", implement:"barbell", start:135, inc:5, note:"lighter form work"},
          {name:"DB Romanian Deadlift", implement:"db", start:55, inc:5, note:"per DB"},
        ] },
      { key:"b5_thrust", name:"Barbell Hip Thrust", type:"weighted", sets:4, repRange:[6,8], start:null, inc:10, rest:120, implement:"barbell",
        cue:"Upper back on the bench, chin tucked. Drive through the heels, squeeze one second at the top.",
        alts:[
          {name:"DB Hip Thrust", implement:"db", start:null, inc:5, note:"one DB on the hips"},
          {name:"Weighted Glute Bridge", implement:"db", start:45, inc:5, note:"floor version"},
        ] },
      { key:"b5_legpress", name:"Leg Press", type:"weighted", repRange:[8,10], start:null, inc:10, rest:90, implement:"stack",
        cue:"Feet high on the plate for glutes and hams. Don't let the low back peel off the pad.",
        alts:[{name:"Goblet Squat", implement:"db", start:40, inc:5, note:"no machine"}] },
      { key:"b5_legcurl", name:"Seated Leg Curl", type:"weighted", repRange:[8,10], start:120, inc:5, rest:60, implement:"stack",
        cue:"Pull all the way under, slow on the way back.",
        alts:[
          {name:"Stability Ball Hamstring Curl", implement:"bw", start:null, inc:0, note:"no machine"},
          {name:"Single-Leg DB RDL", implement:"db", start:30, inc:5, note:"per side"},
        ] },
      { key:"b5_rlunge", name:"DB Reverse Lunge", type:"weighted", repRange:[8,10], start:30, inc:5, rest:75, implement:"db",
        cue:"Long step back. Controlled descent. 10 per side.",
        alts:[{name:"Bodyweight Reverse Lunge", implement:"bw", start:null, inc:0, note:"no DBs"}] },
      ABS_ANY("b5_abs6"),
    ],
  },
];
// Her day's lifts carry the flag themselves, so getTarget can tell without knowing the day.
DAYS.forEach(d => { if (d.coach) d.exercises.forEach(ex => { ex.coach = true; }); });
const ALL_DAYS = () => DAYS.concat(B4_DAYS, TRAINER_DAYS);
function dayById(id) { return ALL_DAYS().find(d => d.id === id) || null; }
function setsOf(ex) { return ex.sets || 3; }
function isCoachSess(s) { const d = s && dayById(s.dayId); return !!(d && d.coach); }
// RPE cap for a session: Barbara's day is her call, everything else follows the block.
function sessCap(s) { return isCoachSess(s) ? 10 : rpeCap(s.week); }

const RULES = [
  { icon:"01", title:"One number to beat", desc:"Set 1 is the number. Later sets are allowed to fall off a rep each. That's normal, not failure." },
  { icon:"02", title:"Weight moves on set 1", desc:"Hit Barbara's number on set 1 at cap or under = weight goes up next time." },
  { icon:"03", title:"RPE ceiling", desc:"" },
  { icon:"04", title:"Hit the cap? Hold.", desc:"If last time hit the RPE cap, the target holds instead of asking for +1. Earn it first." },
  { icon:"05", title:"Six days, in order", desc:"The week moves when all six are done, not when the calendar says so. Miss a day and it slides. Nothing breaks." },
  { icon:"06", title:"Friday is Barbara's", desc:"Power day gets logged with her. Her loads, her call, no RPE cap. It never sets your solo targets." },
  { icon:"07", title:"Volume bench is half your max", desc:"Day 3 bench is 3 × 12-14 at about 50% of your estimated max. Friday moves the max; Day 3 follows it." },
  { icon:"08", title:"Drop if you struggle", desc:"Barbara's rule. Miss your set's target by 2+? Go down for the next one." },
  { icon:"09", title:"Core is the exit door", desc:"Days 1, 4 and 6 end on core. Every set, or the session doesn't close." },
  { icon:"10", title:"Week 4 is a spa week", desc:"Mandatory deload on your solo days. -20%, cap 6. Friday is still Barbara's call." },
  { icon:"11", title:"Stairs first, stretch last", desc:"StairMaster opens every day except Day 4, where the run is the cardio. Planks log seconds." },
];

/* ================================================================
   LEGACY: Barbara's standalone Full-Body day (Sept 20 build).
   No longer selectable. Kept only so any sessions logged under
   dayId "fb1" still render in history and feed progression.
   ================================================================ */
const TRAINER_BLOCK = {
  name: "Barbara's Block",
  type: "trainer",
};

const TRAINER_DAYS = [
  {
    id: "fb1", label: "Full Body",
    warmup: [
      "Neck circles",
      "Shoulder rolls",
      "Torso twists",
      "Plank shoulder taps",
      "Band pull-aparts",
      "Leg swings",
    ],
    cooldown: [
      "Across-and-above stretch",
      "Chest / biceps stretch",
      "Figure 4 stretch",
      "Thread the needle",
    ],
    supersets: [
      { label: "Activation", indices: [0, 1] },
      { label: "Compound", indices: [2, 3] },
      { label: "Push", indices: [4, 5] },
      { label: "Posterior Chain", indices: [6, 7] },
      { label: "Arms", indices: [8, 9, 10] },
    ],
    exercises: [
      /* SS1 — Activation */
      { key:"sideplank", name:"Side Plank Reach & Kick Back", type:"bodyweight", repRange:[12,12], start:null, inc:0, rest:0, implement:"bw",
        cue:"Reach under, extend, kick back. 12 per side. Controlled tempo.",
        alts:[] },
      { key:"glutebridge", name:"Weighted Glute Bridge", type:"weighted", repRange:[12,12], start:45, inc:5, rest:60, implement:"db",
        cue:"Squeeze glutes at top. 2-sec hold. DB or plate on hips.",
        alts:[{name:"BW Glute Bridge", implement:"bw", start:null, inc:0, note:"bodyweight"}] },

      /* SS2 — Compound */
      { key:"frontsquat", name:"BB Front Squat", type:"weighted", repRange:[10,12], start:95, inc:5, rest:0, implement:"barbell",
        cue:"Elbows high, chest up. Depth to parallel.",
        alts:[
          {name:"Goblet Squat", implement:"db", start:40, inc:5, note:"wrist-friendly"},
          {name:"BB Back Squat", implement:"barbell", start:115, inc:5, note:"back squat"},
        ] },
      { key:"btnpress", name:"BB Behind-the-Neck Press", type:"weighted", repRange:[8,10], start:55, inc:5, rest:60, implement:"barbell",
        cue:"Bar behind head, just past ears. Controlled press. Don't force depth.",
        alts:[{name:"Seated BB OHP", implement:"barbell", start:65, inc:5, note:"standard press"}] },

      /* SS3 — Push */
      { key:"cgbp", name:"Close Grip Bench Press", type:"weighted", repRange:[12,14], start:85, inc:5, rest:0, implement:"barbell",
        cue:"Hands shoulder-width. Elbows tucked. Tricep emphasis.",
        alts:[] },
      { key:"pullover", name:"DB Pullover", type:"weighted", repRange:[12,12], start:25, inc:5, rest:60, implement:"db",
        cue:"Elbows slightly bent, tucked. Stretch lats at bottom. Wrist neutral.",
        alts:[] },

      /* SS4 — Posterior Chain */
      { key:"deadlift_form", name:"Barbell Deadlift (Form)", type:"weighted", repRange:[8,10], start:135, inc:10, rest:0, implement:"barbell",
        cue:"Barbara's form protocol. Hip hinge, flat back, controlled. No ego weight.",
        alts:[] },
      { key:"abs_t", name:"Cable Crunch", type:"weighted", repRange:[20,20], start:60, inc:5, rest:60, implement:"stack",
        cue:"200-rep session goal. Every rep counts toward the high score.",
        isAb: true,
        alts:[
          {name:"Hanging Knee Raise", implement:"bw", start:null, inc:0, note:"bodyweight · aim 50/set"},
          {name:"Reverse Crunch", implement:"bw", start:null, inc:0, note:"bodyweight · aim 50/set"},
          {name:"Pallof Press", implement:"stack", start:25, inc:5, note:"cable · 20/set"},
          {name:"Dead Bug", implement:"bw", start:null, inc:0, note:"bodyweight · aim 50/set"},
        ] },

      /* SS5 — Arms */
      { key:"bbcablecurl", name:"Behind-Back Cable Curl", type:"weighted", repRange:[12,12], start:15, inc:5, rest:0, implement:"stack",
        cue:"Cable behind you. Long head stretch. Full ROM.",
        alts:[] },
      { key:"hammer_t", name:"DB Hammer Curl", type:"weighted", repRange:[12,12], start:20, inc:5, rest:0, implement:"db",
        cue:"Full ROM. No momentum. Controlled.",
        alts:[] },
      { key:"tri_t", name:"Cable Rope Pushdown", type:"weighted", repRange:[10,10], start:35, inc:5, rest:60, implement:"stack",
        cue:"Elbows pinned. Spread the rope at bottom. Full lockout.",
        alts:[{name:"DB Overhead Extension", implement:"db", start:40, inc:5, note:"single DB, both hands"}] },
    ],
  },
];

const TRAINER_RULES = [
  { icon:"01", title:"Drop if you struggle", desc:"Can't finish a set? Go down in weight. No shame, that's the rule." },
  { icon:"02", title:"Supersets are paired", desc:"Do exercise A, then B, then rest. That's one round." },
  { icon:"03", title:"3 sets, every exercise", desc:"No more, no less. Barbara's orders." },
  { icon:"04", title:"Ab accumulator", desc:"200 total ab reps is the session high score. Build up to it." },
  { icon:"05", title:"Beat last time", desc:"Same weight, more reps. Or same reps, more weight. Small wins." },
];

/* ---- Block mode helpers ---- */
function isTrainerMode() { return false; } // trainer mode retired: Barbara lives inside DAYS now
function activeDays() { return isTrainerMode() ? TRAINER_DAYS : DAYS; } // Block 5's six
function activeBlock() { return isTrainerMode() ? TRAINER_BLOCK : BLOCK; }
function activeRules() { return isTrainerMode() ? TRAINER_RULES : RULES; }

const LS_KEY = "workout-b4-data";

/* ---- State ---- */
let D = null;
let active = null;        // active session id
let focusIdx = 0;
let timerInt = null, restInt = null, restEnd = null;
let wakeLock = null;
let restHook = null;      // StairMaster timer: {start, fn(elapsedSec)} fires on finish or SKIP

function load() {
  try { D = JSON.parse(localStorage.getItem(LS_KEY)); } catch (e) {}
  if (!D) D = { sessions:{}, body:[], prefs:{ smithBar:25, sky:"on", variants:{} }, blockStart:null, lastExport:null, imported:[], blockMode:"b4", abHighScore:0 };
  D.prefs = Object.assign({ smithBar:25, sky:"on", variants:{} }, D.prefs);
  if (!D.imported) D.imported = [];
  if (!D.body) D.body = [];
  D.blockMode = "b5";
  // Block 5 starts clean: Block 4's sessions stay in history (and keep feeding targets by name),
  // but the week counter and block start are Block 5's own.
  if (!D.block5) { D.block5 = new Date().toISOString(); D.b4Start = D.blockStart || null; D.blockStart = null; }
  if (!D.abHighScore) D.abHighScore = 0;
  ensureGame();
  // v3: keep the core variant you actually use (you've been doing Reverse Crunch / Dead Bug)
  const pv = D.prefs.variants;
  if (pv.crunch === 1 && pv.crunch_p == null) pv.crunch_p = 2;
  if (pv.pallof === 1 && pv.pallof_p == null) pv.pallof_p = 2;
  // v3: a started-but-abandoned session from an earlier day with real work in it counts as done (partial),
  // so the week can advance instead of waiting on a session the new layout can't reopen.
  for (const s of Object.values(D.sessions)) {
    if (s.finishedAt || !s.startedAt || s.date >= todayStr()) continue;
    const real = (s.exercises || []).flatMap(e => e.sets || []).filter(validSet);
    if (real.length >= 3) {
      const ats = (s.exercises || []).flatMap(e => e.sets || []).map(x => x.at).filter(Boolean).sort();
      s.finishedAt = ats[ats.length - 1] || s.startedAt; s.partial = true;
    }
  }
  // Nov 2026: days gained an exercise (Russian twist). Give in-progress sessions the new slot.
  for (const s of Object.values(D.sessions)) {
    if (s.finishedAt || s.flex) continue;
    const day = DAYS.find(d => d.id === s.dayId);
    if (!day || !Array.isArray(s.exercises)) continue;
    while (s.exercises.length < day.exercises.length) {
      const ex = day.exercises[s.exercises.length];
      let w = null; try { w = getTarget(ex, s.week || 1).w ?? null; } catch (e) {}
      s.exercises.push({ variantName: variantOf(ex).name, sets: Array.from({ length: setsOf(ex) }, () => ({ r:null, w, rpe:null, done:false })) });
    }
  }
  setTimeout(() => { try { save(); } catch (e) {} }, 0); // persist one-time migrations
  // One-time fix: pin numbers (1-15) logged under the lb-stack names since the Barbara merge move to the (pin) variants
  const PIN_NAMES = ["Cable Rope Pushdown", "Cable Crunch", "Pallof Press", "Behind-Back Cable Curl"];
  const LB_START = { "Cable Rope Pushdown": 35, "Cable Crunch": 60, "Pallof Press": 25, "Behind-Back Cable Curl": 15 };
  for (const s of Object.values(D.sessions)) {
    if (s.layout !== 2 && s.layout !== 3) continue;
    for (const el of s.exercises || []) {
      if (!PIN_NAMES.includes(el.variantName)) continue;
      const ws = (el.sets || []).map(x => x.w).filter(w => w != null);
      if (ws.length && ws.every(w => w > 0 && w <= 15 && w !== LB_START[el.variantName])) el.variantName += " (pin)";
    }
  }
}
let _saveT = null;
function save() { localStorage.setItem(LS_KEY, JSON.stringify(D)); }
function autosave() { clearTimeout(_saveT); _saveT = setTimeout(save, 400); }
setInterval(() => { if (D) save(); }, 10000);

/* ---- Dates & weeks ---- */
// Local calendar day, not UTC: a 7pm Chicago session is still today (the UTC version logged it as tomorrow).
function localDateStr(d) { const p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
function todayStr() { return localDateStr(new Date()); }
function dayDiff(a, b) { return Math.round((new Date(b) - new Date(a)) / 86400000); }

// COMPLETION-BASED WEEK: all 6 Block 5 days must be finished before the week advances.
// Trainer mode has no weeks/deload — returns 1 always.
function currentWeek() {
  if (isTrainerMode()) return 1;
  if (!D.blockStart) return 1;
  let w = 1;
  while (w <= BLOCK.weeks) {
    const allDone = DAYS.every(day =>
      Object.values(D.sessions).some(s => s.dayId === day.id && s.week === w && s.finishedAt)
    );
    if (allDone) w++;
    else break;
  }
  return w;
}
function weekLabel(w) { return isTrainerMode() ? "TRAINER" : w === BLOCK.deloadWeek ? `W${w} · DELOAD` : `W${w}`; }
function rpeCap(w) { return isTrainerMode() ? 10 : BLOCK.rpeCap[Math.min(Math.max(w,1),6)] || 8; }
function blockDone() { return isTrainerMode() ? false : D.blockStart && currentWeek() > BLOCK.weeks; }

/* ---- Units: pin-loaded cables log the pin number, everything else is lb ---- */
function unitOf(v) { return v && v.implement === "pin" ? "pin" : "lb"; }
function fmtLoad(w, v) { return unitOf(v) === "pin" ? `pin ${w}` : `${w} lb`; }

/* ---- Exercise variant handling ---- */
function variantOf(ex) {
  const vi = D.prefs.variants[ex.key] || 0;
  if (vi === 0) return { name: ex.name, implement: ex.implement, start: ex.start, inc: ex.inc, note: ex.note, vi: 0 };
  const a = ex.alts[vi - 1];
  return a ? { name: a.name, implement: a.implement, start: a.start, inc: a.inc, note: a.note, repRange: a.repRange, cue: a.cue, vi } : { name: ex.name, implement: ex.implement, start: ex.start, inc: ex.inc, vi: 0 };
}

/* ---- Unified history (baked career + local Block 4 + trainer sessions) ---- */
const CORE_NAMES = new Set(DAYS.concat(B4_DAYS).flatMap(d => d.exercises.filter(e => e.isCore).flatMap(e => [e.name, ...e.alts.map(a => a.name)])));
function localAsCareer() {
  const out = [];
  for (const s of Object.values(D.sessions)) {
    // Try both block types
    const day = s.flex ? FLEX_DAY : dayById(s.dayId);
    if (!day) continue;
    const isTrainer = TRAINER_DAYS.some(d => d.id === s.dayId);
    const exs = [];
    // Read what the session actually logged (by stored variant name), not by today's day layout:
    // layouts change between program versions and positional lookups scramble history.
    (s.exercises || []).forEach((el, i) => {
      const vname = el.variantName || day.exercises[i]?.name;
      if (!vname) return;
      const minR = CORE_NAMES.has(vname) ? 3 : 1; // 1-rep "core sets" were gate taps, not training
      const sets = (el.sets || []).filter(x => validSet(x) && x.r >= minR).map(x => ({ w: x.w || null, r: x.r, rpe: x.rpe }));
      if (sets.length) exs.push({ n: vname, s: sets });
    });
    if (s.flex) { if (exs.length) out.push({ b:"Barbara", d:s.date, l:"With Barbara", e:exs, fin:!!s.finishedAt, deload:false, trainer:true, _local:s.id }); continue; }
    const b5 = DAYS.includes(day);
    const blockName = isTrainer ? "Barbara's Block" : b5 ? "Block 5" : "Block 4";
    const label = isTrainer ? day.label : `${day.label}${s.week ? " · " + weekLabel(s.week) : ""}`;
    // Barbara's Friday: her loads. trainer:true keeps it out of the solo days' targets, like the free-form log.
    if (exs.length) out.push({ b:blockName, d:s.date, l:label, e:exs, fin:!!s.finishedAt, deload:!isTrainer && !day.coach && s.week === BLOCK.deloadWeek, trainer: !!day.coach || undefined, _local:s.id });
  }
  return out;
}
function allHistory() {
  return CAREER.concat(D.imported).concat(localAsCareer()).sort((a,b) => (a.d||"").localeCompare(b.d||""));
}
function validSet(s) {
  if (!s.done) return false;
  const r = typeof s.r === "number" ? s.r : parseInt(s.r);
  if (isNaN(r) || r <= 0) return false;
  if (r <= 2 && (s.rpe == null || s.rpe <= 2)) return false; // button-clicking, not lifting
  return true;
}

/* ---- Progression engine ---- */
// Most recent non-deload session containing this variant name.
function lastPerformance(name, opts = {}) {
  const hist = allHistory();
  for (let i = hist.length - 1; i >= 0; i--) {
    const sess = hist[i];
    if (sess.deload && !opts.includeDeload) continue;
    if (sess.trainer && !opts.includeTrainer) continue; // her day, her loads: not the app's targets
    if (opts.excludeLocalId && sess._local === opts.excludeLocalId) continue;
    for (const ex of sess.e) {
      if (ex.n === name && ex.s.length) return { date: sess.d, sets: ex.s, block: sess.b };
    }
  }
  return null;
}

/*
 Target for this session. Returns:
  { mode:'beat'|'newWeight'|'calibrate'|'deload'|'beatTotal', w, reps, why, last }
*/
function getTarget(ex, week, excludeLocalId) {
  const v = variantOf(ex);
  if (v.repRange) ex = Object.assign({}, ex, { repRange: v.repRange }); // e.g. twist swapped in for a crunch
  if (ex.coach) return coachTarget(ex, v, excludeLocalId);
  const cap = rpeCap(week);
  // For bodyweight rep work, deload sessions still count as real history (the reps weren't discounted).
  const bw = ex.amrapTotal || v.implement === "bw";
  const last = lastPerformance(v.name, { excludeLocalId, includeDeload: bw });
  const [bot, top] = ex.repRange;

  // Deload week: -20% off last working weight, bottom reps, cap 6.
  if (week === BLOCK.deloadWeek) {
    if (ex.amrapTotal || v.implement === "bw") {
      // Pull-ups chase a total; everything else is per set (it used to ask for 70% of the TOTAL every set).
      const t = !last ? bot : ex.amrapTotal ? Math.max(1, Math.round(last.sets.reduce((n,s)=>n+s.r,0) * 0.7)) : Math.max(1, Math.round(last.sets[0].r * 0.7));
      return { mode:"deload", w:null, reps:t, why:`Deload: about 70% of your usual ${ex.amrapTotal ? "total reps" : ex.timed ? "time" : "reps"}. Easy day.`, last };
    }
    const ref = last ? bestWorkingWeight(last.sets) : v.start;
    const w = ref ? Math.max(5, Math.round(ref * 0.8 / 5) * 5) : null;
    return { mode:"deload", w, reps:bot, why:`Deload week: -20% off ${ref || "?"} lb. Cap RPE 6. This is the plan, not a failure.`, last };
  }

  // Top set + back-offs (bench): the one lift where Barbara's sessions feed the target.
  if (ex.topset) return topsetTarget(ex, v, cap, excludeLocalId);
  // Half-your-max volume bench (Block 5 Day 3). Alternate implements run the plain engine.
  if (ex.pct1rm && v.vi === 0) return pctTarget(ex, v, week, excludeLocalId);

  // Bodyweight AMRAP-total (pull-ups)
  if (ex.amrapTotal) {
    if (!last) return { mode:"beatTotal", w:null, reps:null, total:null, why:"First session: log every clean rep across 3 sets. That total is the number to beat.", last };
    const total = last.sets.reduce((n,s) => n + s.r, 0);
    return { mode:"beatTotal", w:null, total:total + 1, why:`Last time: ${total} total reps (${last.sets.map(s=>s.r).join("/")}). One more anywhere wins.`, last };
  }

  // Plain bodyweight rep work (knee raises etc.). Timed holds count seconds and climb by 5.
  if (v.implement === "bw") {
    const u = ex.timed ? " sec" : " reps", step = ex.timed ? 5 : 1;
    if (!last) return { mode:"beat", w:null, reps:bot, why:`First session: start at ${bot}${ex.timed ? " seconds" : " clean reps"} per set.`, last };
    const s1 = last.sets[0];
    if (s1.r >= top) return { mode:"beat", w:null, reps:top, why:`You own the top of the range (${top}${ex.timed ? " sec" : ""}). Hold it clean${ex.timed ? ", breathe slower" : ", slow the tempo"}.`, last };
    if (s1.rpe != null && s1.rpe >= cap) return { mode:"beat", w:null, reps:s1.r, why:`Last set 1: ${s1.r}${u} at RPE ${s1.rpe}. Hold ${s1.r} and make it cleaner.`, last };
    return { mode:"beat", w:null, reps:Math.min(Math.max(s1.r + step, bot), top), why:`Last set 1: ${s1.r}${u}. Beat it by ${ex.timed ? "5 seconds" : "one"}.`, last };
  }

  // Weighted
  if (!last) {
    if (v.start == null) return { mode:"calibrate", w:null, reps:bot, why:`No history for ${v.name}. Find a weight that's RPE 7 for ${bot}. Log it and the engine takes over.`, last };
    return { mode:"beat", w:v.start, reps:bot, why:`Starting weight on file. Build reps from ${bot} toward ${top}.`, last };
  }
  const s1 = last.sets[0];
  const w1 = s1.w || bestWorkingWeight(last.sets) || v.start;
  const U = unitOf(v);
  const trigger = s1.r >= top && (s1.rpe == null || s1.rpe <= cap);
  if (trigger) {
    return { mode:"newWeight", w:(w1 || 0) + v.inc, reps:bot,
      why:`Set 1 hit ${s1.r} @ RPE ${s1.rpe ?? "?"} last time. Earned +${v.inc}. Back to ${bot}s, climb again.`, last };
  }
  // Below the range AND it was a grind: the load is too heavy for this range. Step down and own it.
  if (s1.r < bot && s1.rpe != null && s1.rpe >= cap && v.inc > 0 && w1 - v.inc >= (v.implement === "pin" ? 1 : 5)) {
    return { mode:"beat", w:w1 - v.inc, reps:bot,
      why:`Last set 1: ${s1.r} @ ${fmtLoad(w1, v)}, RPE ${s1.rpe}, under the ${bot}-rep floor. Step down to ${fmtLoad(w1 - v.inc, v)} and own the range.`, last };
  }
  // Autoregulation: at/over the cap last time = hold the number, don't stack +1 on a grind.
  if (s1.rpe != null && s1.rpe >= cap) {
    return { mode:"beat", w:w1, reps:s1.r, why:`Last set 1: ${s1.r} @ ${fmtLoad(w1, v)} hit RPE ${s1.rpe} (cap ${cap}). Hold ${s1.r} and make it look easier.`, last };
  }
  const target = Math.min(s1.r + 1, top);
  return { mode:"beat", w:w1, reps:target, why:`Last set 1: ${s1.r} @ ${fmtLoad(w1, v)} (RPE ${s1.rpe ?? "?"}). Beat ${s1.r} by one.`, last };
}
/* Barbara's Friday: no "beat this". Show what you did with her last time and prefill her weight. */
function coachTarget(ex, v, excludeLocalId) {
  const last = lastPerformance(v.name, { excludeLocalId, includeTrainer: true, includeDeload: true });
  const [, top] = ex.repRange;
  let w = v.start ?? null;
  if (last) { const ws = last.sets.map(x => x.w).filter(Boolean); if (ws.length) w = Math.max(...ws); }
  if (v.implement === "bw") w = null;
  const sets = last ? last.sets.map(x => `${x.w ? x.w + " × " : ""}${x.r}`).join(", ") : "";
  return { mode:"coach", w, reps: top, last,
    why: last ? `Last time (${last.date}): ${sets}. Barbara's call today. Log what actually happened.` : `Barbara's call. ${w ? "Last on file: " + fmtLoad(w, v) + ". " : ""}Log what actually happened.` };
}
/* Estimated bench max: best Barbell Bench Press set (10 reps or fewer) in the last 90 days, else ever.
   Solo, Friday with Barbara and the free-form Barbara log all count. */
function benchMax() {
  const today = todayStr(); let recent = null, ever = null;
  for (const sess of allHistory()) {
    if (sess.deload) continue;
    for (const x of sess.e) {
      if (x.n !== "Barbell Bench Press") continue;
      for (const t of x.s) {
        if (!t.w || t.r < 1 || t.r > 10) continue;
        const c = { e1: t.w * (1 + t.r / 30), w: t.w, r: t.r, d: sess.d, barbara: !!sess.trainer };
        if (!ever || c.e1 > ever.e1) ever = c;
        if (dayDiff(sess.d, today) <= 90 && (!recent || c.e1 > recent.e1)) recent = c;
      }
    }
  }
  return recent || ever;
}
function pctTarget(ex, v, week, excludeLocalId) {
  const mx = benchMax();
  const base = mx ? Math.max(45, Math.round(mx.e1 * ex.pct1rm / 5) * 5) : null;
  const pct = Math.round(ex.pct1rm * 100);
  const src = mx ? `${pct}% of your ~${Math.round(mx.e1)} max (${mx.w} × ${mx.r}${mx.barbara ? " with Barbara" : ""})` : "";
  const std = getTarget(Object.assign({}, ex, { pct1rm: null }), week, excludeLocalId);
  if (!std.last) {
    if (!base) return std;
    return { mode:"beat", w:base, reps:ex.repRange[0], last:null, why:`${src} = ${fmtLoad(base, v)}. ${ex.repRange[0]}-${ex.repRange[1]} reps a set.` };
  }
  if (base && std.w != null && base > std.w)
    return { mode:"newWeight", w:base, reps:ex.repRange[0], last:std.last, why:`Your max moved. ${src} = ${fmtLoad(base, v)}. Back to ${ex.repRange[0]}s.` };
  return std;
}
/* Top-set lifts: one heavy set in ex.repRange, then back-off sets at topset.pct of it.
   Reads the HEAVIEST set of the last session with this lift, Barbara's included, so both
   bench days push the same number. Volume-style history (8s) converts to an equal-strength 5. */
function topsetTarget(ex, v, cap, excludeLocalId) {
  const last = lastPerformance(v.name, { excludeLocalId, includeTrainer: true });
  const [bot, top] = ex.repRange, back = ex.topset.back;
  const r5 = x => Math.round(x / 5) * 5;
  const out = (mode, w, reps, why) => {
    const backW = Math.max(v.implement === "barbell" ? 45 : 5, r5(w * ex.topset.pct));
    return { mode, w, reps, last, topset:true, backW, backReps:back[1],
      why:`${why} Then 2 back-off sets: ${back[1]} × ${fmtLoad(backW, v)}.` };
  };
  if (!last) return out("beat", v.start, bot, `Starting weight on file. One heavy set of ${bot} to ${top}.`);
  let h = null;
  for (const x of last.sets) if (x.w && (!h || x.w > h.w || (x.w === h.w && x.r > h.r))) h = x;
  if (!h) return out("beat", v.start, bot, `No weight on file. One heavy set of ${bot} to ${top}.`);
  const src = last.block === "Barbara" ? " with Barbara" : "";
  const was = `${h.r} @ ${fmtLoad(h.w, v)}${src}`;
  if (h.r > top) {
    const w = Math.max(45, Math.floor(h.w * (1 + h.r / 30) / (1 + (bot + 1) / 30) / 5) * 5);
    return out("beat", w, bot + 1, `Last time: ${was}. Same strength, heavier bar.`);
  }
  const grind = h.rpe != null && h.rpe >= cap;
  if (h.r >= top && !grind) return out("newWeight", h.w + v.inc, bot, `Top set hit ${was}. Earned +${v.inc}.`);
  if (h.r < bot && grind && h.w - v.inc >= 45) return out("beat", h.w - v.inc, bot, `Last top set: ${was}, RPE ${h.rpe}, under ${bot}. Step down and own it.`);
  if (grind) return out("beat", h.w, Math.max(bot, h.r), `Last top set: ${was} at RPE ${h.rpe}. Hold it and make it look easier.`);
  return out("beat", h.w, Math.max(bot, Math.min(h.r + 1, top)), `Last top set: ${was}. Beat it by one.`);
}
// Weight for set k: top-set lifts drop to the back-off load after set 1.
function setW(tgt, k) { return tgt && tgt.topset && k > 0 ? tgt.backW : (tgt ? tgt.w ?? null : null); }
function bestWorkingWeight(sets) {
  let w = 0; for (const s of sets) if (s.w && s.w > w) w = s.w; return w || null;
}

/* Session length estimate: straight sets = work (~45s) + prescribed rest; superset sets ~105s
   each since the partner's set fills the rest. Plus ~8 min warm-up/cool-down and the StairMaster. */
function dayMinutes(day) {
  const inSS = i => (day.supersets || []).some(x => x.indices.includes(i));
  const sec = day.exercises.reduce((n, ex, i) => n + setsOf(ex) * (inSS(i) ? 105 : ex.rest + (ex.timed ? ex.repRange[0] : 45)), 0);
  return Math.round(sec / 60 + 8 + stairMinutes(null, day));
}

/* Per-set rep expectation. Set 1 = the number; later sets may fall off ~1 rep each
   (normal set-to-set decline), floored at the bottom of the range. */
function setReps(tgt, ex, k) {
  if (!tgt || !tgt.reps) return null;
  if (tgt.topset && k > 0) return tgt.backReps;
  if (k === 0 || tgt.mode === "deload" || tgt.mode === "coach") return tgt.reps;
  const floor = Math.min(ex.repRange[0], tgt.reps);
  return Math.max(floor, tgt.reps - k);
}

/* ---- PRs (career-wide, weight and rep PRs both count) ---- */
function prTable() {
  const t = {}; // name -> {w, r, date, e1: est 1RM}
  for (const sess of allHistory()) {
    if (sess.deload) continue;
    for (const ex of sess.e) for (const s of ex.s) {
      const cur = t[ex.n];
      const e1 = s.w ? s.w * (1 + s.r / 30) : null;
      const better = !cur
        || (e1 && (!cur.e1 || e1 > cur.e1 + 0.01))
        || (!s.w && s.r > (cur.r || 0));
      if (better) t[ex.n] = { w:s.w, r:s.r, date:sess.d, e1 };
    }
  }
  return t;
}
function checkPR(name, w, r) {
  const t = prTable(); const cur = t[name];
  if (!cur) return null;
  if (w) {
    const e1 = w * (1 + r / 30);
    if (e1 > (cur.e1 || 0) + 0.01) return w > (cur.w||0) ? "WEIGHT PR" : "REP PR";
  } else if (r > (cur.r || 0)) return "REP PR";
  return null;
}

/* ---- Sessions ---- */
function findOpenSession(dayId) {
  // Unfinished sessions started under an older exercise layout are skipped (their slots no longer line up).
  const ok = s => s.dayId === dayId && !s.finishedAt && (s.layout === LAYOUT || TRAINER_DAYS.some(d => d.id === dayId));
  return Object.values(D.sessions).find(s => ok(s) && s.date === todayStr())
      || Object.values(D.sessions).find(ok);
}
function createSession(dayIdx) {
  const days = activeDays();
  const day = days[dayIdx];
  const week = isTrainerMode() ? 1 : Math.min(currentWeek(), BLOCK.weeks);
  const id = "s" + Date.now();
  const s = {
    id, dayId: day.id, date: todayStr(), week,
    blockMode: D.blockMode, layout: LAYOUT,
    exercises: day.exercises.map(ex => {
      const v = variantOf(ex);
      const tgt = getTarget(ex, week);
      const n = setsOf(ex);
      return { variantName: v.name,
        sets: Array.from({ length: n }, (_, k) => ({ r:null, w: setW(tgt, k), rpe:null, done:false })) };
    }),
    startedAt: null, finishedAt: null,
  };
  s.abReps = 0;
  D.sessions[id] = s;
  save();
  return s;
}
function markStarted(s) {
  if (!s.startedAt) { s.startedAt = new Date().toISOString(); startTimer(s); }
}
function sessionDurMin(s) {
  const ats = [];
  for (const e of s.exercises) for (const st of e.sets || []) if (st.at) ats.push(st.at);
  if (s.startedAt) ats.push(s.startedAt);
  if (ats.length < 2) return null;
  ats.sort();
  return Math.round((new Date(ats[ats.length-1]) - new Date(ats[0])) / 60000);
}
function coreOK(s, day) {
  return day.exercises.every((ex, i) => {
    if (!ex.isCore) return true;
    const el = s.exercises[i];
    const minR = Math.max(3, Math.floor(ex.repRange[0] / 2));
    const done = (el?.sets || []).filter(x => validSet(x) && x.r >= minR).length;
    return done >= setsOf(ex); // every prescribed core set, and each one a real set
  });
}
function junkSets(s) {
  let n = 0;
  for (const e of s.exercises) for (const st of e.sets || []) {
    if (st.done && !validSet(st)) n++;
  }
  return n;
}
function consecutiveDays() {
  // finished sessions on the two previous distinct calendar days?
  const dates = new Set(Object.values(D.sessions).filter(x => x.finishedAt).map(x => x.date));
  const t = new Date();
  const d1 = new Date(t); d1.setDate(t.getDate() - 1);
  const d2 = new Date(t); d2.setDate(t.getDate() - 2);
  const f = localDateStr;
  return dates.has(f(d1)) && dates.has(f(d2));
}
// Calendar days in a row with a finished session, counting back from yesterday (today's doesn't make you tired yet).
function trainedStreak() {
  const dates = new Set(Object.values(D.sessions).filter(x => x.finishedAt).map(x => x.date));
  let n = 0; const t = new Date();
  for (let k = 1; k <= 14; k++) { const d = new Date(t); d.setDate(t.getDate() - k); if (dates.has(localDateStr(d))) n++; else break; }
  return n;
}
/* What's up next: an open session from today, else Friday is Barbara's if she's still owed this week,
   else the first unfinished day in order (her day goes last on other weekdays, since it needs her). */
function nextDayIdx() {
  const week = Math.min(currentWeek(), BLOCK.weeks);
  const fin = d => Object.values(D.sessions).some(s => s.dayId === d.id && s.week === week && s.finishedAt);
  const openToday = DAYS.findIndex(d => !fin(d) && (findOpenSession(d.id) || {}).date === todayStr());
  if (openToday !== -1) return openToday;
  const coach = DAYS.findIndex(d => d.coach && !fin(d));
  if (coach !== -1 && new Date().getDay() === 5) return coach;
  const solo = DAYS.findIndex(d => !d.coach && !fin(d));
  if (solo !== -1) return solo;
  return coach !== -1 ? coach : 0;
}
const SESSION_MAX = 75; // Barbara's days run longer than the old 3-day split; 75 is the honest ceiling
function lastTrainedDaysAgo() {
  const dates = Object.values(D.sessions).filter(x => x.finishedAt).map(x => x.date).sort();
  if (!dates.length) return null;
  return dayDiff(dates[dates.length - 1], todayStr());
}

/* ================================================================
   RENDERING
   ================================================================ */
function showScreen(name) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById("screen-" + name).classList.add("active");
  const tabFor = { home:"home", focus:"today", summary:"today", progress:"progress" };
  document.querySelectorAll(".tabbar button").forEach(b => b.classList.toggle("active", b.dataset.tab === tabFor[name]));
  sky.setScene(name);
}

/* ---- Home ---- */
function renderHome() {
  const trainer = isTrainerMode();
  const days = activeDays();
  const block = activeBlock();
  const rules = activeRules();
  const started = trainer ? true : !!D.blockStart;
  const week = trainer ? 1 : Math.min(currentWeek(), BLOCK.weeks);
  const cap = rpeCap(week);
  const over = blockDone();

  // Block mode switcher
  const switcher = document.getElementById("block-switcher");
  if (switcher) { switcher.innerHTML = ""; switcher.style.display = "none"; }
  if (false) {
    switcher.innerHTML = `<button class="mode-btn ${!trainer ? "active" : ""}" data-mode="b4">BLOCK 4</button><button class="mode-btn ${trainer ? "active" : ""}" data-mode="trainer1">BARBARA'S</button>`;
    switcher.querySelectorAll(".mode-btn").forEach(b => {
      b.addEventListener("click", () => {
        D.blockMode = b.dataset.mode;
        save();
        renderHome();
      });
    });
  }

  const [kick, nm] = block.name.includes(":") ? block.name.split(":").map(x => x.trim()) : ["", block.name];
  document.getElementById("home-kicker").textContent = kick.toUpperCase();
  document.getElementById("home-title").textContent = nm.toUpperCase();
  document.getElementById("home-sub").textContent = trainer
    ? "FULL BODY · SUPERSETS · DROP ON FAILURE"
    : !started ? "STARTS ON YOUR FIRST FINISHED SESSION"
    : over ? "BLOCK COMPLETE · SEE REPORT CARD IN CAREER"
    : `${weekLabel(week)} OF ${BLOCK.weeks} · ${DAYS.length} DAYS · RPE ≤${cap}`;

  // Week strip: hide in trainer mode
  const ws = document.getElementById("week-strip");
  if (trainer) {
    // Show trainer session count instead
    const trainerSessions = Object.values(D.sessions).filter(s => TRAINER_DAYS.some(d => d.id === s.dayId) && s.finishedAt).length;
    ws.innerHTML = `<div class="trainer-count"><span class="tc-num">${trainerSessions}</span><span class="tc-label">sessions with Barbara's program</span></div>`;
  } else {
    let h = "";
    for (let w = 1; w <= BLOCK.weeks; w++) {
      const done = DAYS.filter(d => Object.values(D.sessions).some(s => s.dayId === d.id && s.week === w && s.finishedAt)).length;
      const pct = Math.round((done / DAYS.length) * 100);
      const cur = started && w === week && !over;
      let color = "rgba(255,255,255,0.35)";
      if (done >= DAYS.length) color = "#fff"; else if (cur) color = "var(--red)";
      h += `<div class="week-col">
        <div class="wl ${cur ? "current" : ""} ${w === BLOCK.deloadWeek ? "deload-w" : ""}">${w === BLOCK.deloadWeek ? "W4·DL" : "W" + w}</div>
        <div class="week-bar"><div class="week-bar-fill" style="width:${pct}%;background:${color};"></div></div>
      </div>`;
    }
    ws.innerHTML = h;
  }

  // Banners
  const bh = document.getElementById("home-banners");
  let bhtml = "";
  // Block 5 is six days a week, so back-to-back days are the plan now. The warning moved to a full week with no rest day.
  if (!trainer && trainedStreak() >= 6) {
    bhtml += `<div class="banner warn"><span class="label">REST DAY</span>Six days straight. Today's a rest day, not a test of character. The week waits for you.</div>`;
  }
  if (!trainer && started && week === BLOCK.deloadWeek && !over) {
    bhtml += `<div class="banner deload"><span class="label">DELOAD WEEK</span>Your solo days are -20% and capped at RPE 6 this week automatically. Friday is still Barbara's call. Every previous block collapsed in the back half; this is the fix.</div>`;
  }
  if (!trainer && started && !over) {
    const missing = DAYS.filter(d => !Object.values(D.sessions).some(s => s.dayId === d.id && s.week === week && s.finishedAt));
    if (missing.length > 0 && missing.length < DAYS.length) {
      bhtml += `<div class="banner info"><span class="label">WEEK ${week}</span>${missing.map(d => d.label).join(" + ")} still needed to advance to W${week + 1}.</div>`;
    }
  }
  if (D.abHighScore > 0) {
    bhtml += `<div class="banner info"><span class="label">AB HIGH SCORE</span>${D.abHighScore} reps in a single session. Can you beat it?</div>`;
  }
  const unexported = Object.values(D.sessions).filter(s => s.finishedAt && (!D.lastExport || s.finishedAt > D.lastExport)).length;
  if (unexported >= 3 || (unexported >= 1 && D.lastExport && dayDiff(D.lastExport.split("T")[0], todayStr()) > 7)) {
    bhtml += `<div class="banner info"><span class="label">BACKUP</span>${unexported} session${unexported>1?"s":""} not backed up. iPhone storage is a handshake deal with Apple.<br><button id="banner-export">EXPORT NOW</button></div>`;
  }
  bh.innerHTML = bhtml;
  const be = document.getElementById("banner-export");
  if (be) be.addEventListener("click", doExport);

  renderBodyweight();

  // Session cards
  const sc = document.getElementById("sessions-card");
  if (trainer) {
    const trainerToday = Object.values(D.sessions).find(s => TRAINER_DAYS.some(d => d.id === s.dayId) && !s.finishedAt);
    let scHtml = `<div class="card-head"><span class="label">FULL BODY · SUPERSETS</span><span class="label" id="last-trained"></span></div>`;
    days.forEach((day, i) => {
      const open = findOpenSession(day.id);
      let cls = "", status = "→";
      if (open) { cls = "in-progress"; status = "IN PROGRESS"; }
      scHtml += `<button class="day-btn ${cls}" data-day="${i}">
        <span><span class="db-day">${day.label.toUpperCase()}</span>
        <span class="db-sub">${day.exercises.length} exercises · ${day.supersets.length} supersets</span></span>
        <span class="db-status">${status}</span>
      </button>
      <div class="day-detail" data-detail="${i}"><div id="day-detail-${i}" style="padding:4px 0 14px;"></div></div>`;
    });
    sc.innerHTML = scHtml;
  } else {
    const doneThisWeek = DAYS.filter(d => Object.values(D.sessions).some(s => s.dayId === d.id && s.week === week && s.finishedAt)).length;
    let scHtml = `<div class="card-head"><span class="label">${started ? weekLabel(week) : "WEEK 1"} · ${doneThisWeek}/${DAYS.length} SESSIONS</span><span class="label" id="last-trained"></span></div>`;
    days.forEach((day, i) => {
      const fin = Object.values(D.sessions).find(s => s.dayId === day.id && s.week === week && s.finishedAt);
      const open = findOpenSession(day.id);
      let cls = "", status = "→";
      if (fin) { cls = "is-done"; status = "DONE"; }
      else if (open) { cls = "in-progress"; status = "IN PROGRESS"; }
      scHtml += `<button class="day-btn ${cls}" data-day="${i}">
        <span class="db-chip" style="background:${DAY_COLORS[day.id] || "#5a5f66"}">0${i + 1}</span>
        <span class="db-text"><span class="db-label">${day.label}</span>
        <span class="db-sub">${day.exercises.length} exercises${day.supersets && day.supersets.length ? " · " + day.supersets.length + " superset" + (day.supersets.length > 1 ? "s" : "") : ""} · ~${dayMinutes(day)} min</span></span>
        <span class="db-status">${status}</span>
      </button>
      <div class="day-detail" data-detail="${i}"><div id="day-detail-${i}" style="padding:4px 0 14px;"></div></div>`;
    });
    {
      const flexAll = Object.values(D.sessions).filter(s => s.flex);
      const openF = flexAll.find(s => !s.finishedAt);
      const lastF = flexAll.filter(s => s.finishedAt).map(s => s.date).sort().pop();
      const ago = lastF ? dayDiff(lastF, todayStr()) : null;
      const status = openF ? "IN PROGRESS" : ago != null && ago < 7 ? "DONE" : "LOG →";
      scHtml += `<button class="day-btn bb-btn ${openF ? "in-progress" : ago != null && ago < 7 ? "is-done" : ""}" id="bb-btn">
        <span class="db-chip" style="background:${DAY_COLORS.bb}">+</span>
        <span class="db-text"><span class="db-label">Barbara, off-script</span>
        <span class="db-sub">She changed the plan? Log it free-form${lastF ? ` · last ${lastF.slice(5).replace("-", "/")}` : ""}</span></span>
        <span class="db-status">${status}</span>
      </button>`;
    }
    sc.innerHTML = scHtml;
    sc.querySelector("#bb-btn").addEventListener("click", openFlex);
  }
  const lt = lastTrainedDaysAgo();
  document.getElementById("last-trained").textContent = lt == null ? "" : lt === 0 ? "TRAINED TODAY" : `LAST: ${lt}D AGO`;

  sc.querySelectorAll(".day-btn[data-day]").forEach(b => {
    b.addEventListener("click", () => {
      const i = parseInt(b.dataset.day);
      const det = sc.querySelector(`[data-detail="${i}"]`);
      const isOpen = det.classList.contains("open");
      sc.querySelectorAll(".day-detail").forEach(d => d.classList.remove("open"));
      if (!isOpen) { det.classList.add("open"); renderDayDetail(i); }
    });
  });

  // Rules
  document.getElementById("rules-list").innerHTML = rules.map(r => {
    const desc = (!trainer && r.title === "RPE ceiling") ? `≤${cap} this week` : r.desc;
    return `<div class="rule-row"><div class="rule-icon">${r.icon}</div><div><span class="rule-title">${r.title}</span><span class="rule-desc">${desc}</span></div></div>`;
  }).join("");
  try { const gst = gameState(); renderGameHome(gst); celebrate(gst); } catch (e) { console.error(e); }
}

function renderBodyweight() {
  const b = D.body.slice().sort((a, b2) => a.d.localeCompare(b2.d));
  const el = document.getElementById("bw-val");
  const tr = document.getElementById("bw-trend");
  if (!b.length) { el.innerHTML = `<span style="opacity:0.45">--.-</span><span class="unit"> lb</span>`; tr.textContent = "Log your first weigh-in"; tr.className = "bw-trend"; }
  else {
    const last = b[b.length - 1];
    el.innerHTML = `${last.w}<span class="unit"> lb</span>`;
    const weekAgo = b.filter(x => dayDiff(x.d, last.d) >= 6);
    if (weekAgo.length) {
      const ref = weekAgo[weekAgo.length - 1];
      const delta = Math.round((last.w - ref.w) * 10) / 10;
      tr.textContent = `${delta > 0 ? "+" : ""}${delta} lb vs ${dayDiff(ref.d, last.d)}d ago`;
      tr.className = "bw-trend " + (delta < 0 ? "down" : delta > 0 ? "up" : "");
    } else { tr.textContent = `Logged ${last.d}`; tr.className = "bw-trend"; }
  }
  // sparkline
  const c = document.getElementById("bw-spark"), ctx = c.getContext("2d");
  ctx.clearRect(0, 0, c.width, c.height);
  const pts = b.slice(-14);
  if (pts.length >= 2) {
    const ws2 = pts.map(p => p.w), min = Math.min(...ws2) - 0.5, max = Math.max(...ws2) + 0.5;
    ctx.strokeStyle = "#3d5fa8"; ctx.lineWidth = 2; ctx.beginPath();
    pts.forEach((p, i) => {
      const x = (i / (pts.length - 1)) * (c.width - 4) + 2;
      const y = c.height - 3 - ((p.w - min) / (max - min)) * (c.height - 6);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.stroke();
  }
}

function renderDayDetail(dayIdx) {
  const host = document.getElementById(`day-detail-${dayIdx}`);
  const days = activeDays();
  const day = days[dayIdx];
  const trainer = isTrainerMode();
  const week = trainer ? 1 : Math.min(currentWeek(), BLOCK.weeks);
  const open = findOpenSession(day.id);
  let h = "";
  const phLine = kind => {
    const items = phaseList(day, kind), c = open ? phaseCount(open, day, kind) : { n: 0, of: items.length };
    const meta = kind === "warmup" ? `${items[0].t} ${stairMinutes(open, day)} min${items.length > 1 ? " + " + (items.length - 1) : ""}` : `${items.length} moves`;
    return `<div class="ex-line"><span class="exl-status">${c.of && c.n >= c.of ? "✓" : c.n || ""}</span><span class="exl-name">${kind === "warmup" ? "Warm-up" : "Cool-down"}</span><span class="exl-meta">${meta}</span></div>`;
  };
  h += phLine("warmup");

  day.exercises.forEach((ex, i) => {
    const ss = (day.supersets || []).find(x => x.indices[0] === i);
    if (ss) h += `<div class="ss-label-detail">SUPERSET · ${ss.label}${ss.station ? ` <span style="font-weight:400;letter-spacing:0.5px;text-transform:none;">· ${ss.station}</span>` : ""}</div>`;
    const v = variantOf(ex);
    const tgt = getTarget(ex, week, open?.id);
    let meta = "";
    if (tgt.mode === "beatTotal") meta = tgt.total ? `beat ${tgt.total - 1} total` : "AMRAP test";
    else if (tgt.mode === "calibrate") meta = "find weight";
    else meta = `${setsOf(ex)} × ${tgt.w ? fmtLoad(tgt.w, v) + " · " : ""}${tgt.reps ? (tgt.mode === "coach" ? "" : "aim ") + tgt.reps + (ex.timed ? "s" : "") : ""}`;
    const doneSets = open ? (open.exercises[i]?.sets || []).filter(s => s.done).length : 0;
    h += `<div class="ex-line">
      <span class="exl-status">${doneSets >= setsOf(ex) ? "✓" : doneSets > 0 ? doneSets : ""}</span>
      <span class="exl-name">${v.name}${ex.isCore ? '<span class="exl-core">CORE</span>' : ""}</span>
      <span class="exl-meta">${meta}${tgt.mode === "newWeight" ? " ↑" : ""}</span>
    </div>`;
  });
  h += phLine("cooldown");
  h += `<button class="day-start-btn" data-launch="${dayIdx}">${open ? "CONTINUE SESSION" : "START SESSION"}</button>`;
  host.innerHTML = h;
  host.querySelector("[data-launch]").addEventListener("click", e => {
    e.stopPropagation(); openSession(dayIdx);
  });
}

/* ---- Session flow ---- */
function openSession(dayIdx) {
  const days = activeDays();
  const day = days[dayIdx];
  let s = findOpenSession(day.id);
  if (!s) s = createSession(dayIdx);
  active = s.id;
  // first exercise with an unfinished set
  // Land where you left off: warm-up if nothing's logged yet, cool-down once every set is done.
  const anyDone = s.exercises.some(e => (e.sets || []).some(x => x.done));
  const firstOpen = day.exercises.findIndex((_, i) => !(s.exercises[i]?.sets || []).every(x => x.done));
  const wc = phaseCount(s, day, "warmup");
  if (!anyDone && wc.n < wc.of) focusIdx = -1;
  else if (firstOpen === -1) focusIdx = day.exercises.length;
  else focusIdx = firstOpen;
  if (s.startedAt) startTimer(s);
  acquireWake();
  showScreen("focus");
  renderFocus();
}

function renderFocus() {
  const s = D.sessions[active];
  if (!s) { showScreen("home"); renderHome(); return; }
  if (s.flex) { renderFlex(s); return; }
  const trainer = TRAINER_DAYS.some(d => d.id === s.dayId);
  const day = dayById(s.dayId);
  if (focusIdx < 0 || focusIdx >= day.exercises.length) { renderPhase(s, day, focusIdx < 0 ? "warmup" : "cooldown"); return; }
  const ex = day.exercises[focusIdx];
  const el = s.exercises[focusIdx];
  const v = variantOf(ex);
  const week = s.week, cap = sessCap(s);
  const tgt = getTarget(ex, week, s.id);
  if (el.variantName !== v.name && !el.sets.some(x => x.done)) {
    el.variantName = v.name;
    el.sets.forEach((x, k) => { if (!x.done) x.w = setW(tgt, k); });
  }
  const total = day.exercises.length;

  // Superset context
  let ssInfo = null;
  if (day.supersets) {
    ssInfo = day.supersets.find(ss => ss.indices.includes(focusIdx));
  }

  let h = `<div class="focus-top">
    <button class="focus-back" id="f-back">← BLOCK</button>
    <div style="display:flex;gap:14px;align-items:center;">
      <button class="focus-back" id="f-prev">← PREV</button>
      <span class="focus-counter">${String(focusIdx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span>
    </div>
  </div>
  <div class="session-banner"><span>${trainer ? "TRAINER" : weekLabel(week)}</span>${trainer ? "" : day.coach ? `<span>WITH BARBARA</span>` : `<span>RPE CAP <b style="color:${cap <= 6 ? "#c9b8e8" : cap <= 8 ? "#f4f1ea" : "var(--warn)"}">${cap}</b></span>`}${xpSpan(s)}<span class="sb-timer" id="sb-timer">--</span></div>
  ${segBar(day, focusIdx)}`;

  // Superset label
  if (ssInfo) {
    const posInSS = ssInfo.indices.indexOf(focusIdx) + 1;
    const round = Math.min(setsOf(ex), Math.min(...ssInfo.indices.map(i => (s.exercises[i]?.sets || []).filter(x => x.done).length)) + 1);
    const split = isSplit(s, ssInfo);
    h += `<div class="ss-banner ${split ? "split" : ""}"><span class="ss-tag">${ssInfo.label}</span><span class="ss-pos">${split ? "STRAIGHT SETS" : `${posInSS} of ${ssInfo.indices.length} · ROUND ${round}`}</span>
      <button class="ss-split" id="ss-split" type="button">${split ? "RE-PAIR" : "SPLIT · BUSY"}</button></div>
      ${ssInfo.station && !split ? `<div class="ss-station">One station: ${ssInfo.station}. Can't get both? Tap SPLIT.</div>` : ""}`;
  }

  h += `<div class="focus-hero">
    <div class="fh-label">EX ${String(focusIdx + 1).padStart(2, "0")} · ${setsOf(ex)} SETS${ex.timed ? " · SECONDS" : ""}${ex.isCore ? " · CORE" : ""}${ex.isAb ? " · ABS" : ""}${ex.amrapTotal ? " · AMRAP" : ""}</div>
    <div class="fh-name">${el.variantName}</div>
    <div class="fh-cue">${v.cue || ex.cue}</div>
  </div>`;

  // Ab accumulator widget
  if (ex.isAb) {
    const abReps = calcAbReps(s, day);
    const abPct = Math.min(100, Math.round((abReps / 200) * 100));
    h += `<div class="ab-accum"><div class="ab-header"><span class="ab-label">AB ACCUMULATOR</span><span class="ab-count">${abReps} / 200</span></div>
      <div class="ab-bar"><div class="ab-fill" style="width:${abPct}%;"></div></div>
      ${D.abHighScore > 0 ? `<div class="ab-hs">Session high score: ${D.abHighScore}</div>` : ""}</div>`;
  }

  // The one number to beat
  let beatVal = "", beatUnit = "", modeCls = "";
  if (tgt.mode === "beatTotal") { beatVal = tgt.total ?? "TEST"; beatUnit = tgt.total ? " total reps" : ""; }
  else if (tgt.mode === "calibrate") { beatVal = "FIND IT"; }
  const U = " " + unitOf(v);
  if (tgt.mode === "newWeight") { beatVal = `${tgt.reps} × ${tgt.w}`; beatUnit = U; modeCls = "mode-new"; }
  const RU = ex.timed ? " sec" : " reps";
  if (tgt.mode === "deload") { beatVal = tgt.w ? `${tgt.reps} × ${tgt.w}` : `${tgt.reps}`; beatUnit = tgt.w ? U : RU; modeCls = "mode-deload"; }
  else if (tgt.mode !== "beatTotal" && tgt.mode !== "calibrate" && tgt.mode !== "newWeight") { beatVal = tgt.w ? `${tgt.reps} × ${tgt.w}` : `${tgt.reps}`; beatUnit = tgt.w ? U : RU; }
  h += `<div class="beat-card ${modeCls}">
    <span class="label">${tgt.mode === "newWeight" ? "NEW WEIGHT EARNED" : tgt.mode === "deload" ? "DELOAD TARGET" : tgt.mode === "calibrate" ? "CALIBRATE" : tgt.mode === "coach" ? "BARBARA'S PLAN" : "BEAT THIS"}</span>
    <div class="beat-val">${beatVal}<span class="beat-unit">${beatUnit}</span></div>
    <div class="beat-why">${tgt.why}</div>
  </div>`;

  // Drop-weight suggestion (trainer mode)
  {
    const dropSuggestion = getDropSuggestion(el, ex, v, tgt);
    if (dropSuggestion) {
      h += `<div class="drop-card"><span class="label">DROP WEIGHT</span><div class="drop-msg">${dropSuggestion}</div></div>`;
    }
  }

  // Last time strip
  if (tgt.last) {
    h += `<div class="last-time">LAST (${tgt.last.date}): ${tgt.last.sets.map(x => `${x.w ? x.w + "×" : ""}${x.r}${x.rpe ? "@" + x.rpe : ""}`).join("  ·  ")}</div>`;
  }

  // Ramp sets for big lifts (Ribeiro et al. 2021: ~40% and ~80% of work load before work sets)
  if (ex.ramp && tgt.w && !el.sets.some(x => x.done)) {
    const r5 = x => Math.max(5, Math.round(x / 5) * 5);
    const bar = v.implement === "barbell" ? 45 : 0;
    const steps = (tgt.topset ? [[0.5, 5], [0.7, 3], [0.85, 1]] : [[0.5, 6], [0.75, 3]]).map(([p, n]) => [Math.max(bar, r5(tgt.w * p)), n]).filter(([w], i, a) => w < tgt.w && (i === 0 || w !== a[i - 1][0]));
    if (steps.length) h += `<div class="plate-hint ramp-hint"><b>RAMP</b> · ${steps.map(([w, n]) => `${fmtLoad(w, v)} × ${n}`).join("  ·  ")}  · then work. Don't log these.</div>`;
  }

  // Plate math
  const w0 = el.sets[0]?.w;
  if (w0 && v.implement === "smith") {
    const bar = D.prefs.smithBar || 25;
    const ps = Math.round(((w0 - bar) / 2) * 10) / 10;
    h += `<div class="plate-hint">${ps > 0 ? ps + " lb each side + " + bar + " lb bar" : "bar only (" + bar + " lb)"}</div>`;
  } else if (w0 && v.implement === "barbell") {
    const bar = 45;
    const ps = Math.round(((w0 - bar) / 2) * 10) / 10;
    h += `<div class="plate-hint">${ps > 0 ? plateMath(ps) + " each side + " + bar + " lb bar" : "bar only (45 lb)"}</div>`;
  } else if (w0 && v.implement === "pin") {
    h += `<div class="plate-hint">Pin ${w0} on the stack${String(w0).includes(".5") ? " + the add-on weight" : ""}</div>`;
  } else if (w0 && v.implement === "db") {
    h += `<div class="plate-hint">${w0} lb ${v.note || "per DB"}</div>`;
  }

  // Variant swap
  if (ex.alts.length) {
    h += `<div class="swap-row">
      <button data-v="0" class="${v.vi === 0 ? "active" : ""}">${ex.name}</button>
      ${ex.alts.map((a, ai) => `<button data-v="${ai + 1}" class="${v.vi === ai + 1 ? "active" : ""}">${a.name}</button>`).join("")}
    </div>`;
  }

  // Set grid
  const hasW = v.implement !== "bw";
  h += `<div class="set-wrap"><div class="set-grid-header ${hasW ? "with-weight" : "no-weight"}"><div>#</div>${hasW ? `<div>${unitOf(v).toUpperCase()}</div>` : ""}<div>${ex.timed ? "SEC" : "REPS"}</div><div>RPE</div><div></div></div>`;
  el.sets.forEach((st, si) => {
    const rpeCls = !trainer && st.rpe && st.rpe > cap ? "rpe-over" : !trainer && st.rpe && st.rpe >= cap ? "rpe-warn" : "";
    h += `<div class="set-row ${st.done ? "done" : ""} ${hasW ? "with-weight" : "no-weight"}" data-si="${si}">
      <div class="sno">${si + 1}</div>
      ${hasW ? `<input type="number" inputmode="decimal" data-f="w" value="${st.w ?? ""}" placeholder="${setW(tgt, si) ?? unitOf(v)}">` : ""}
      <input type="number" inputmode="numeric" data-f="r" value="${st.r ?? ""}" placeholder="${setReps(tgt, ex, si) ?? tgt.total ?? "reps"}">
      <input type="number" inputmode="decimal" data-f="rpe" value="${st.rpe ?? ""}" placeholder="${trainer ? "RPE" : "≤" + cap}" class="${rpeCls}">
      <button class="check" data-act="done">${st.done ? "✓" : ""}</button>
    </div>`;
  });
  if (!trainer && el.sets.some(x => x.done && x.rpe > cap)) {
    h += `<div class="rpe-warning">Cap is ${cap} this week. You're over it. Drop ${v.inc || 5} lb or shave reps; the ramp only works if it stays a ramp.</div>`;
  }
  h += `<button class="add-set" id="f-addset">+ ADD SET</button></div>`;

  // Next / finish
  if (focusIdx < total - 1) {
    const nv = variantOf(day.exercises[focusIdx + 1]);
    const nextSS = day.supersets ? day.supersets.find(ss => ss.indices.includes(focusIdx + 1)) : null;
    const sameSuperset = ssInfo && nextSS && ssInfo.label === nextSS.label && !isSplit(s, ssInfo);
    const nextLabel = sameSuperset ? `NEXT IN ${ssInfo.label.toUpperCase()}: ${nv.name.toUpperCase()}` : `NEXT: ${nv.name.toUpperCase()}`;
    h += `<button class="focus-next ${sameSuperset ? "same-ss" : ""}" id="f-next">${nextLabel}</button>`;
  } else {
    const ok = trainer ? trainerOK(s, day) : coreOK(s, day);
    h += `<button class="focus-next ${ok ? "" : "disabled"}" id="f-next">${ok ? "NEXT: COOL-DOWN" : trainer ? "COMPLETE ALL EXERCISES" : "FINISH EVERY CORE SET"}</button>`;
  }
  const fi = document.getElementById("focus-inner");
  fi.style.setProperty("--day", DAY_COLORS[s.dayId] || "#5a5f66");
  fi.innerHTML = h;
  updateWarmth(); // reopening a session restores its sky, not just logging a set
  updateTimerEl();
  wireFocus(s, day, ex, el, v, cap);
}

/* ---- Trainer helpers ---- */
function calcAbReps(s, day) {
  let total = 0;
  day.exercises.forEach((ex, i) => {
    if (!ex.isAb) return;
    const el = s.exercises[i];
    if (!el) return;
    (el.sets || []).filter(validSet).forEach(st => { total += (st.r || 0); });
  });
  return total;
}

function trainerOK(s, day) {
  // All exercises must have at least 1 valid set
  return day.exercises.every((ex, i) => {
    const el = s.exercises[i];
    return (el?.sets || []).filter(validSet).length >= 1;
  });
}

function getDropSuggestion(el, ex, v, tgt) {
  // Barbara's rule: couldn't finish a set -> go down for the next one.
  // "Couldn't finish" = missed today's aim by 2+ reps, or ground it out at RPE 10.
  if (!(el.sets || []).some(x => !x.done)) return null;           // nothing left to adjust
  const doneSets = (el.sets || []).filter(x => x.done && validSet(x));
  if (!doneSets.length) return null;
  const last = doneSets[doneSets.length - 1];
  const aim = setReps(tgt, ex, el.sets.indexOf(last)) || ex.repRange[0];
  if (tgt && tgt.topset && el.sets.indexOf(last) === 0) return null; // set 2 already drops to the back-off load
  const missed = tgt && tgt.topset ? last.r < ex.topset.back[0] : last.r <= aim - 2;
  const ground = last.rpe != null && last.rpe >= 10;
  if (!(missed || ground) || !last.w || !(v.inc > 0)) return null;
  const dropW = Math.max(v.implement === "pin" ? 1 : 5, last.w - v.inc);
  return `Set ${doneSets.length}: ${last.r} reps vs ${aim} aimed${ground ? " at RPE 10" : ""}. Drop to ${fmtLoad(dropW, v)} for the next set.`;
}

/* ---- Barbell plate math ---- */
function plateMath(perSide) {
  if (perSide <= 0) return "0 lb";
  const plates = [45, 25, 10, 5, 2.5];
  const used = [];
  let rem = perSide;
  for (const p of plates) {
    while (rem >= p - 0.01) { used.push(p); rem -= p; }
  }
  if (!used.length) return perSide + " lb";
  // group: "45+10" or "2x25+5"
  const counts = {};
  used.forEach(p => { counts[p] = (counts[p] || 0) + 1; });
  return Object.entries(counts).map(([p, n]) => n > 1 ? `${n}×${p}` : p).join("+") + " lb";
}

function isSplit(s, ss) { return !!(s && ss && s.split && s.split[ss.label]); }
/* ---- Warm-up / cool-down: their own steps, every item tracked ---- */
function segBar(day, idx) {
  const n = day.exercises.length; let h = "";
  for (let i = -1; i <= n; i++) h += `<div class="seg ${i === -1 || i === n ? "phase" : ""} ${i < idx ? "past" : i === idx ? "current" : ""}"></div>`;
  return `<div class="progress-segments">${h}</div>`;
}
function renderPhase(s, day, kind) {
  const warm = kind === "warmup";
  const items = phaseList(day, kind), got = phaseMap(s, kind);
  const n = items.filter(it => got[it.t]).length;
  const trainer = TRAINER_DAYS.some(d => d.id === s.dayId);
  const week = s.week, cap = sessCap(s), sm = stairMinutes(s, day);
  let h = `<div class="focus-top">
    <button class="focus-back" id="f-back">← BLOCK</button>
    <div style="display:flex;gap:14px;align-items:center;">
      ${warm ? "" : '<button class="focus-back" id="f-prev">← PREV</button>'}
      <span class="focus-counter">${warm ? "WARM-UP" : "COOL-DOWN"}</span>
    </div>
  </div>
  <div class="session-banner"><span>${trainer ? "TRAINER" : weekLabel(week)}</span>${trainer ? "" : `<span>RPE CAP <b>${cap}</b></span>`}${xpSpan(s)}<span class="sb-timer" id="sb-timer">--</span></div>
  ${segBar(day, focusIdx)}
  <div class="focus-hero">
    <div class="fh-label">${warm ? "BEFORE THE FIRST SET" : "AFTER THE LAST SET"}</div>
    <div class="fh-name">${warm ? "Warm-up" : "Cool-down"}</div>
    <div class="fh-cue">${warm ? "Part of the workout. Tap each one as you do it." : "Last step. Tap each one as you do it, then finish."}</div>
  </div>
  <div class="phase-card ${kind} phase-live">
    <div class="phase-head"><span class="phase-title">${warm ? "WARM-UP" : "COOL-DOWN"}</span><span class="phase-count">${n} / ${items.length}</span></div>`;
  items.forEach((it, i) => {
    const done = !!got[it.t];
    const dose = it.stair ? (done && s.phases.stairMin ? `${s.phases.stairMin} min logged` : it.run ? "Barbara's \"Run!!\" · treadmill or outside" : "treadmill if it's taken") : (it.dose || "");
    h += `<div class="phase-row ${done ? "done" : ""}">
      <div class="ph-text"><span class="ph-t">${it.t}</span>${dose ? `<span class="ph-d">${dose}</span>` : ""}</div>
      ${it.stair && !done ? `<div class="ph-stair">
        <button class="ph-step" data-stair="-1" aria-label="One minute less">−</button>
        <button class="ph-go" data-stair-go>${sm} MIN ▶</button>
        <button class="ph-step" data-stair="1" aria-label="One minute more">+</button>
      </div>` : ""}
      <button class="check" data-pi="${i}" aria-label="Done">${done ? "✓" : ""}</button>
    </div>`;
  });
  h += `</div>`;
  if (warm) {
    const nv = variantOf(day.exercises[0]);
    h += `<button class="focus-next" id="f-next">${n < items.length ? `SKIP TO LIFTING (${items.length - n} LEFT)` : `START: ${nv.name.toUpperCase()}`}</button>`;
  } else {
    const ok = trainer ? trainerOK(s, day) : coreOK(s, day);
    h += `<button class="focus-next finish ${ok ? "" : "disabled"}" id="f-next">${ok ? "FINISH SESSION" : trainer ? "COMPLETE ALL EXERCISES" : "FINISH EVERY CORE SET"}</button>`;
    if (ok && n < items.length) h += `<div class="phase-note">${items.length - n} left. Finishing now shows it on the summary.</div>`;
  }
  const fi = document.getElementById("focus-inner");
  fi.style.setProperty("--day", DAY_COLORS[s.dayId] || "#5a5f66");
  fi.innerHTML = h;
  updateWarmth();
  updateTimerEl();
  wirePhase(s, day, kind);
}
function wirePhase(s, day, kind) {
  document.getElementById("f-back").addEventListener("click", () => { showScreen("home"); renderHome(); });
  const prev = document.getElementById("f-prev");
  if (prev) prev.addEventListener("click", () => { focusIdx = day.exercises.length - 1; renderFocus(); });
  const items = phaseList(day, kind), got = phaseMap(s, kind);
  document.querySelectorAll(".phase-row [data-pi]").forEach(b => b.addEventListener("click", () => {
    const it = items[parseInt(b.dataset.pi)];
    if (got[it.t]) { delete got[it.t]; if (it.stair) delete s.phases.stairMin; }
    else { got[it.t] = new Date().toISOString(); if (it.stair) s.phases.stairMin = stairMinutes(s, day); }
    save(); renderFocus();
  }));
  document.querySelectorAll("[data-stair]").forEach(b => b.addEventListener("click", () => {
    const m = Math.min(day.cardio ? RUN_MAX : STAIR_MAX, Math.max(STAIR_MIN, stairMinutes(s, day) + parseInt(b.dataset.stair)));
    D.prefs[day.cardio ? "runMin" : "stairMin"] = m; save(); renderFocus();
  }));
  const go = document.querySelector("[data-stair-go]");
  if (go) go.addEventListener("click", () => {
    const sid = s.id, op = opener(day);
    startRest(stairMinutes(s, day) * 60, op.t);
    // Logs the minutes actually done, whether the timer runs out, gets +30s, or gets skipped.
    restHook = { start: Date.now(), fn: sec => {
      if (sec < 45) return; // a fat-fingered start isn't a StairMaster session
      const ss = D.sessions[sid]; if (!ss) return;
      phaseMap(ss, "warmup")[op.t] = new Date().toISOString();
      ss.phases.stairMin = Math.max(1, Math.round(sec / 60));
      save();
      if (active === sid && focusIdx === -1) renderFocus();
    } };
  });
  document.getElementById("f-next").addEventListener("click", () => {
    if (kind === "warmup") { focusIdx = 0; renderFocus(); return; }
    const isT = TRAINER_DAYS.some(d => d.id === s.dayId);
    if (isT ? !trainerOK(s, day) : !coreOK(s, day)) return;
    finishSession(s, day);
  });
}

function openFlex() {
  let s = Object.values(D.sessions).find(x => x.flex && !x.finishedAt);
  if (!s) {
    const id = "s" + Date.now();
    s = { id, dayId: FLEX_DAY.id, flex: true, date: todayStr(), week: Math.min(currentWeek(), BLOCK.weeks),
      blockMode: D.blockMode, layout: LAYOUT, exercises: [], notes: "", mins: null, phases: {}, startedAt: null, finishedAt: null };
    D.sessions[id] = s; save();
  }
  active = s.id; focusIdx = 0;
  showScreen("focus"); renderFlex(s);
}
function flexSetCount(s) { return (s.exercises || []).reduce((n, e) => n + (e.sets || []).filter(validSet).length, 0); }
function flexPRs(s) {
  // Compare against everything except this session, so a PR means a PR.
  const t = {};
  for (const sess of allHistory()) {
    if (sess._local === s.id || sess.deload) continue;
    for (const ex of sess.e) for (const st of ex.s) {
      const e1 = st.w ? st.w * (1 + st.r / 30) : null, cur = t[ex.n];
      if (!cur || (e1 && e1 > (cur.e1 || 0)) || (!st.w && st.r > (cur.r || 0))) t[ex.n] = { w: st.w, r: st.r, e1 };
    }
  }
  const out = [];
  (s.exercises || []).forEach(e => {
    const cur = t[e.variantName]; if (!cur) return; // first time doing it isn't a PR, it's a baseline
    let best = null;
    (e.sets || []).filter(validSet).forEach(st => {
      const e1 = st.w ? st.w * (1 + st.r / 30) : null;
      const beat = e1 ? e1 > (cur.e1 || 0) + 0.01 : (!cur.w && st.r > (cur.r || 0));
      if (beat && (!best || (e1 || st.r) > (best.e1 || best.r))) best = { name: e.variantName, w: st.w, r: st.r, e1 };
    });
    if (best) out.push(best);
  });
  return out;
}
function renderFlex(s) {
  const lib = flexLibrary(), sm = stairMinutes(s), stairDone = !!(s.phases && s.phases.warmup && s.phases.warmup[STAIR.t]);
  const n = flexSetCount(s);
  let h = `<div class="focus-top">
    <button class="focus-back" id="f-back">← BLOCK</button>
    <span class="focus-counter">OFF-SCRIPT</span>
  </div>
  <div class="focus-hero">
    <div class="fh-label">WITH BARBARA · LOG IT AFTER</div>
    <div class="fh-name">Barbara</div>
    <div class="fh-cue">For when she changes the plan. Friday's Power day already has its own button. Counts for streaks, PRs and your bench max. Never sets the app days' targets.</div>
  </div>
  <div class="paper bb-details">
    <div class="bb-field"><span class="label">DATE</span><input type="date" id="bb-date" value="${s.date}"></div>
    <div class="bb-field"><span class="label">MINUTES</span><input type="number" inputmode="numeric" id="bb-mins" placeholder="60" value="${s.mins ?? ""}"></div>
    <div class="phase-row ${stairDone ? "done" : ""}">
      <div class="ph-text"><span class="ph-t">StairMaster</span><span class="ph-d">${stairDone && s.phases.stairMin ? `${s.phases.stairMin} min logged` : "before her warm-up"}</span></div>
      ${stairDone ? "" : `<div class="ph-stair">
        <button class="ph-step" data-stair="-1" aria-label="One minute less">−</button>
        <button class="ph-go" data-stair-go>${sm} MIN ▶</button>
        <button class="ph-step" data-stair="1" aria-label="One minute more">+</button>
      </div>`}
      <button class="check" data-stair-check aria-label="Done">${stairDone ? "✓" : ""}</button>
    </div>
  </div>`;
  (s.exercises || []).forEach((e, ei) => {
    const hasW = e.implement !== "bw", unit = e.implement === "pin" ? "PIN" : "LB";
    h += `<div class="set-wrap bb-ex" data-ei="${ei}">
      <div class="bb-ex-head"><span class="bb-ex-name">${e.variantName}</span><button class="bb-remove" data-rm="${ei}" aria-label="Remove exercise">×</button></div>
      <div class="set-grid-header ${hasW ? "with-weight" : "no-weight"}"><div>#</div>${hasW ? `<div>${unit}</div>` : ""}<div>REPS</div><div>RPE</div><div></div></div>`;
    e.sets.forEach((st, si) => {
      h += `<div class="set-row ${st.done ? "done" : ""} ${hasW ? "with-weight" : "no-weight"}" data-ei="${ei}" data-si="${si}">
        <div class="sno">${si + 1}</div>
        ${hasW ? `<input type="number" inputmode="decimal" data-f="w" value="${st.w ?? ""}" placeholder="${unit.toLowerCase()}">` : ""}
        <input type="number" inputmode="numeric" data-f="r" value="${st.r ?? ""}" placeholder="reps">
        <input type="number" inputmode="decimal" data-f="rpe" value="${st.rpe ?? ""}" placeholder="RPE">
        <button class="check" data-act="done">${st.done ? "✓" : ""}</button>
      </div>`;
    });
    h += `<button class="add-set" data-addset="${ei}">+ ADD SET</button></div>`;
  });
  h += `<div class="paper bb-add">
    <div class="card-head"><span class="label">ADD WHAT SHE HAD YOU DO</span></div>
    <select id="bb-pick"><option value="">Pick an exercise…</option>${lib.map(x => `<option value="${x.name}">${x.name}</option>`).join("")}</select>
    <div class="bb-custom"><input type="text" id="bb-custom" placeholder="or type a new one"><button id="bb-custom-add">ADD</button></div>
  </div>
  <div class="paper"><div class="card-head"><span class="label">NOTES FROM BARBARA</span></div>
    <textarea id="bb-notes" rows="3" placeholder="Cues, what worked, what to steal for our days">${s.notes || ""}</textarea></div>
  <button class="focus-next finish ${n ? "" : "disabled"}" id="f-next">${n ? `SAVE SESSION · ${n} SET${n > 1 ? "S" : ""}` : "LOG AT LEAST ONE SET"}</button>
  <button class="add-set bb-discard" id="bb-discard">DISCARD THIS SESSION</button>`;
  const fi = document.getElementById("focus-inner");
  fi.style.setProperty("--day", DAY_COLORS.bb);
  fi.innerHTML = h;
  updateWarmth();
  wireFlex(s);
}
function wireFlex(s) {
  const fi = document.getElementById("focus-inner");
  const $ = id => fi.querySelector("#" + id);
  const refreshFinish = () => {
    const b = $("f-next"), n = flexSetCount(s);
    b.classList.toggle("disabled", !n);
    b.textContent = n ? `SAVE SESSION · ${n} SET${n > 1 ? "S" : ""}` : "LOG AT LEAST ONE SET";
  };
  $("f-back").addEventListener("click", () => { showScreen("home"); renderHome(); });
  $("bb-date").addEventListener("change", e => { if (e.target.value) { s.date = e.target.value; save(); } });
  $("bb-mins").addEventListener("input", e => { const v = parseInt(e.target.value); s.mins = isNaN(v) ? null : v; autosave(); });
  $("bb-notes").addEventListener("input", e => { s.notes = e.target.value; autosave(); });
  // StairMaster: same stepper and timer as the app days
  fi.querySelectorAll("[data-stair]").forEach(b => b.addEventListener("click", () => {
    D.prefs.stairMin = Math.min(STAIR_MAX, Math.max(STAIR_MIN, stairMinutes(s) + parseInt(b.dataset.stair))); save(); renderFlex(s);
  }));
  const sc = fi.querySelector("[data-stair-check]");
  if (sc) sc.addEventListener("click", () => {
    const m = phaseMap(s, "warmup");
    if (m[STAIR.t]) { delete m[STAIR.t]; delete s.phases.stairMin; }
    else { m[STAIR.t] = new Date().toISOString(); s.phases.stairMin = stairMinutes(s); }
    save(); renderFlex(s);
  });
  const go = fi.querySelector("[data-stair-go]");
  if (go) go.addEventListener("click", () => {
    const sid = s.id;
    startRest(stairMinutes(s) * 60, "StairMaster");
    restHook = { start: Date.now(), fn: sec => {
      if (sec < 45) return;
      const ss = D.sessions[sid]; if (!ss) return;
      phaseMap(ss, "warmup")[STAIR.t] = new Date().toISOString();
      ss.phases.stairMin = Math.max(1, Math.round(sec / 60));
      save();
      if (active === sid) renderFlex(ss);
    } };
  });
  // Adding exercises
  const addEx = name => {
    name = String(name || "").trim(); if (!name) return;
    if (s.exercises.some(e => e.variantName.toLowerCase() === name.toLowerCase())) return;
    s.exercises.push({ variantName: name, implement: flexImplement(name), sets: [{ r:null, w:null, rpe:null, done:false }] });
    save(); renderFlex(s);
  };
  $("bb-pick").addEventListener("change", e => addEx(e.target.value));
  $("bb-custom-add").addEventListener("click", () => addEx($("bb-custom").value));
  fi.querySelectorAll("[data-rm]").forEach(b => b.addEventListener("click", () => {
    const e = s.exercises[parseInt(b.dataset.rm)];
    if (e.sets.some(validSet) && !confirm(`Remove ${e.variantName} and its sets?`)) return;
    s.exercises.splice(parseInt(b.dataset.rm), 1); save(); renderFlex(s);
  }));
  fi.querySelectorAll("[data-addset]").forEach(b => b.addEventListener("click", () => {
    const e = s.exercises[parseInt(b.dataset.addset)], last = e.sets[e.sets.length - 1];
    e.sets.push({ r:null, w: last ? last.w : null, rpe:null, done:false }); save(); renderFlex(s);
  }));
  // Sets: typing reps counts the set. No re-render while typing (it would eat the keyboard).
  fi.querySelectorAll(".bb-ex .set-row").forEach(row => {
    const st = s.exercises[parseInt(row.dataset.ei)].sets[parseInt(row.dataset.si)];
    const paint = () => { row.classList.toggle("done", !!st.done); row.querySelector('[data-act="done"]').textContent = st.done ? "✓" : ""; refreshFinish(); };
    row.querySelectorAll("input").forEach(inp => inp.addEventListener("input", () => {
      const f = inp.dataset.f, val = inp.value.trim();
      if (f === "r") { st.r = val === "" ? null : parseInt(val); st.done = st.r > 0; if (st.done && !st.at) st.at = new Date().toISOString(); }
      else if (f === "w") st.w = val === "" ? null : parseFloat(val);
      else if (f === "rpe") st.rpe = val === "" ? null : parseFloat(val);
      autosave(); paint();
    }));
    row.querySelector('[data-act="done"]').addEventListener("click", () => {
      if (!st.done && !(st.r > 0)) return; // a set needs reps
      st.done = !st.done; save(); paint();
    });
  });
  $("bb-discard").addEventListener("click", () => {
    if (!confirm("Discard this Barbara session? Nothing from it will be kept.")) return;
    delete D.sessions[s.id]; active = null; save(); showScreen("home"); renderHome();
  });
  $("f-next").addEventListener("click", () => {
    if (!flexSetCount(s)) return;
    s.exercises = s.exercises.filter(e => e.sets.some(validSet)); // drop empty rows
    const prs = flexPRs(s);
    s.finishedAt = new Date().toISOString(); s.startedAt = s.startedAt || s.finishedAt;
    save(); showScreen("summary"); renderFlexSummary(s, prs);
  });
}
function renderFlexSummary(s, prs) {
  const n = flexSetCount(s);
  const gst = gameState(), gentry = gst.ledger.find(x => x.sess && x.sess.id === s.id), gbefore = D.game.seen ? D.game.seen.level : gst.level;
  const bench = (s.exercises || []).filter(e => /bench press/i.test(e.variantName) && !/close grip/i.test(e.variantName) && e.implement === "barbell")
    .flatMap(e => e.sets.filter(validSet).map(st => ({ name: e.variantName, w: st.w, r: st.r, e1: st.w ? Math.round(st.w * (1 + st.r / 30)) : 0 })))
    .sort((a, b) => b.e1 - a.e1)[0];
  document.getElementById("summary-content").innerHTML = `
    <div class="summary-wrap">
      <div class="summary-title">That counts.</div>
      <div class="summary-sub">With Barbara · ${s.date}${s.mins ? " · " + s.mins + " min" : ""}${s.phases && s.phases.stairMin ? " · stairs " + s.phases.stairMin + " min" : ""}</div>
      ${gameSummaryHTML(gst, gentry, gbefore, s)}
      <div class="paper">
        <div class="card-head"><span class="label">LOGGED</span></div>
        <div class="big-stat">${n}<span class="unit"> sets · ${s.exercises.length} exercise${s.exercises.length === 1 ? "" : "s"}</span></div>
        ${bench && bench.e1 ? `<div class="check-row"><div class="check-icon pass">↗</div><div><span class="check-label">Bench estimate</span><span class="check-detail">${bench.w} × ${bench.r} ≈ ${bench.e1} lb max</span></div></div>` : ""}
      </div>
      <div class="paper">
        <div class="card-head"><span class="label">PRS</span></div>
        ${prs.length ? prs.map(p => `<div class="pr-row"><span class="pr-name">${p.name}</span><span class="pr-val">${p.w ? p.w + " × " : ""}${p.r}</span></div>`).join("") : `<div style="font-size:12px;color:var(--ink-dim);">No PRs this time. First-time lifts set your baseline.</div>`}
      </div>
      <button class="focus-next" id="sum-done" style="background:var(--ink);">DONE</button>
    </div>`;
  document.getElementById("sum-done").addEventListener("click", () => { active = null; showScreen("home"); renderHome(); });
  celebrate(gst);
}

function wireFocus(s, day, ex, el, v, cap) {
  const sb = document.getElementById("ss-split");
  if (sb) sb.addEventListener("click", () => {
    const ss = (day.supersets || []).find(x => x.indices.includes(focusIdx));
    if (!ss) return;
    s.split = s.split || {}; s.split[ss.label] = !s.split[ss.label];
    save(); renderFocus();
  });
  document.getElementById("f-back").addEventListener("click", () => { showScreen("home"); renderHome(); });
  const prev = document.getElementById("f-prev");
  if (prev) prev.addEventListener("click", () => { focusIdx--; renderFocus(); });

  document.querySelectorAll(".swap-row button").forEach(b => {
    b.addEventListener("click", () => {
      if (el.sets.some(x => x.done)) {
        if (!confirm("Sets already logged on this variant today. Swap anyway? Logged sets stay under the old name.")) return;
      }
      D.prefs.variants[ex.key] = parseInt(b.dataset.v);
      const nv = variantOf(ex);
      if (!el.sets.some(x => x.done)) {
        el.variantName = nv.name;
        const t = getTarget(ex, s.week, s.id);
        el.sets.forEach((x, k) => { if (!x.done) x.w = setW(t, k); });
      }
      save(); renderFocus();
    });
  });

  document.querySelectorAll(".set-row").forEach(row => {
    const si = parseInt(row.dataset.si);
    const st = el.sets[si];
    row.querySelectorAll("input").forEach(inp => {
      inp.addEventListener("input", () => {
        const f = inp.dataset.f, val = inp.value.trim();
        if (f === "r") st.r = val === "" ? null : parseInt(val);
        else if (f === "w") st.w = val === "" ? null : parseFloat(val);
        else if (f === "rpe") st.rpe = val === "" ? null : parseFloat(val);
        autosave();
      });
      inp.addEventListener("change", () => {
        save();
        // No full re-render here: re-rendering on blur swallowed the tap on the ✓ button.
        if (inp.dataset.f === "rpe") {
          inp.classList.toggle("rpe-over", !!st.rpe && st.rpe > cap);
          inp.classList.toggle("rpe-warn", !!st.rpe && st.rpe === cap);
        }
      });
    });
    row.querySelector('[data-act="done"]').addEventListener("click", () => {
      st.done = !st.done;
      if (st.done) {
        const t = getTarget(ex, s.week, s.id);
        const sr = setReps(t, ex, el.sets.indexOf(st));
        if (st.r == null && sr) st.r = sr;
        const tw = setW(t, el.sets.indexOf(st));
        if (st.w == null && tw != null && v.implement !== "bw") st.w = tw;
        st.at = new Date().toISOString();
        markStarted(s);
        if (validSet(st)) {
          const pr = checkPR(el.variantName, st.w, st.r);
          if (pr) flashPR(`${pr} · ${el.variantName} ${st.w ? fmtLoad(st.w, v) + " × " : ""}${st.r}`);
        }
        // Superset flow: A1 -> B1 -> rest -> A2 -> B2 ... instead of all of A then all of B
        const ss = (day.supersets || []).find(x => x.indices.includes(focusIdx));
        const splitNow = ss && isSplit(s, ss);
        // rest:0 = superset partner, skip the timer. Split pairs get a normal straight-set rest.
        const restSec = splitNow ? Math.max(ex.rest, 90) : ex.rest;
        if (restSec > 0) startRest(restSec, el.variantName);
        if (ss && ss.indices.length > 1 && !splitNow) {
          const hasUndone = i => (s.exercises[i]?.sets || []).some(x => !x.done);
          const pos = ss.indices.indexOf(focusIdx);
          if (pos < ss.indices.length - 1) {
            const ni = ss.indices[pos + 1];
            if (hasUndone(ni)) focusIdx = ni;
          } else {
            const back = ss.indices.find(hasUndone);
            if (back !== undefined) focusIdx = back;
          }
        }
      }
      save(); renderFocus();
    });
  });

  document.getElementById("f-addset").addEventListener("click", () => {
    const lastSet = el.sets[el.sets.length - 1];
    el.sets.push({ r:null, w:lastSet ? lastSet.w : null, rpe:null, done:false });
    save(); renderFocus();
  });

  document.getElementById("f-next").addEventListener("click", () => {
    if (focusIdx < day.exercises.length - 1) { focusIdx++; renderFocus(); return; }
    const isT = TRAINER_DAYS.some(d => d.id === s.dayId);
    if (isT ? !trainerOK(s, day) : !coreOK(s, day)) return;
    focusIdx = day.exercises.length; renderFocus();
  });
}

function finishSession(s, day) {
  const trainer = TRAINER_DAYS.some(d => d.id === s.dayId);
  const junk = junkSets(s);
  if (junk > 0 && !confirm(`${junk} set${junk > 1 ? "s" : ""} look like button-clicking (1-2 reps at RPE ≤2). They won't count toward progression. Finish anyway?`)) return;
  s.finishedAt = new Date().toISOString();
  if (!trainer && !D.blockStart) D.blockStart = s.date;
  // Ab accumulator high score
  {
    const abReps = calcAbReps(s, day);
    s.abReps = abReps;
    if (abReps > D.abHighScore) D.abHighScore = abReps;
  }
  save();
  stopTimer(); releaseWake();
  showScreen("summary");
  renderSummary(s, day);
}

/* ---- Summary ---- */
function renderSummary(s, day) {
  const trainer = TRAINER_DAYS.some(d => d.id === s.dayId);
  const cap = sessCap(s);
  let maxRpe = 0, prs = 0, beats = 0, tries = 0;
  day.exercises.forEach((ex, i) => {
    const el = s.exercises[i];
    const good = (el.sets || []).filter(validSet);
    good.forEach(x => { if (x.rpe && x.rpe > maxRpe) maxRpe = x.rpe; });
    const tgt = getTarget(ex, s.week, s.id);
    if (tgt.mode === "beatTotal" && tgt.total != null) {
      tries++; if (good.reduce((n, x) => n + x.r, 0) >= tgt.total) beats++;
    } else if (tgt.mode === "beat" && tgt.reps != null && good[0]) {
      tries++; if (good[0].r >= tgt.reps) beats++;
    } else if (tgt.mode === "newWeight" && good[0]) {
      tries++; if ((good[0].w || 0) >= tgt.w) beats++;
    }
  });
  const dur = sessionDurMin(s);
  const rpeOK = maxRpe <= cap, timeOK = dur == null || dur <= SESSION_MAX;
  const junk = junkSets(s);

  let weekMsg = "";
  const abMsg = (() => {
    const abReps = calcAbReps(s, day);
    if (!abReps) return "";
    const isHS = abReps >= D.abHighScore;
    return `<div class="banner ${isHS ? "warn" : "info"}" style="margin:12px 0;"><span class="label">${isHS ? "NEW AB HIGH SCORE" : "AB ACCUMULATOR"}</span>${abReps} / 200 reps${isHS ? ". New record." : ""}</div>`;
  })();
  if (trainer) {
    const abReps = calcAbReps(s, day);
    const isHS = abReps > 0 && abReps >= D.abHighScore;
    if (abReps > 0) {
      weekMsg = `<div class="banner ${isHS ? "warn" : "info"}" style="margin:12px 0;"><span class="label">${isHS ? "NEW AB HIGH SCORE" : "AB ACCUMULATOR"}</span>${abReps} / 200 reps${isHS ? " — new record!" : ""}</div>`;
    }
  } else {
    const week = s.week;
    const weekNowDone = DAYS.every(d => Object.values(D.sessions).some(ss => ss.dayId === d.id && ss.week === week && ss.finishedAt));
    if (weekNowDone && week < BLOCK.weeks) {
      weekMsg = `<div class="banner info" style="margin:12px 0;"><span class="label">WEEK ${week} COMPLETE</span>All ${DAYS.length} days done. You're on to W${week + 1}${week + 1 === BLOCK.deloadWeek ? " (deload)" : ""}.</div>`;
    } else if (!weekNowDone) {
      const missing = DAYS.filter(d => !Object.values(D.sessions).some(ss => ss.dayId === d.id && ss.week === week && ss.finishedAt));
      weekMsg = `<div style="font-family:var(--mono);font-size:10px;letter-spacing:0.5px;color:var(--ink-dim);margin:8px 0;">${missing.map(d => d.label).join(" + ")} still needed for W${week}.</div>`;
    }
  }

  const checks = trainer ? [
    { label: "All exercises logged", pass: trainerOK(s, day) },
    { label: "Under 60 minutes", pass: timeOK, detail: dur != null ? dur + " min" : "n/a" },
    { label: "No junk sets", pass: junk === 0, detail: junk ? junk + " excluded" : null },
  ] : day.coach ? [
    (() => { const all = s.exercises.flatMap(e => e.sets || []); const real = all.filter(validSet).length;
      return { label: "Every set logged", pass: real >= all.length, detail: `${real}/${all.length}` }; })(),
    { label: "No junk sets", pass: junk === 0, detail: junk ? junk + " excluded" : null },
  ] : [
    { label: "Every core set logged", pass: coreOK(s, day) },
    (() => { const all = s.exercises.flatMap(e => e.sets || []); const real = all.filter(validSet).length;
      return { label: "Every set completed", pass: real >= all.length, detail: `${real}/${all.length}` }; })(),
    { label: `RPE stayed ≤ ${cap}`, pass: rpeOK, detail: rpeOK ? null : `peak ${maxRpe}` },
    { label: `Under ${SESSION_MAX} minutes`, pass: timeOK, detail: dur != null ? dur + " min" : "n/a" },
    { label: "No junk sets", pass: junk === 0, detail: junk ? junk + " excluded" : null },
  ];

  {
    const wc = phaseCount(s, day, "warmup"), cc = phaseCount(s, day, "cooldown");
    checks.unshift(
      { label: "Warm-up done", pass: wc.n >= wc.of, detail: `${wc.n}/${wc.of}${s.phases && s.phases.stairMin ? ` · stairs ${s.phases.stairMin} min` : ""}` },
      { label: "Cool-down done", pass: cc.n >= cc.of, detail: `${cc.n}/${cc.of}` });
  }
  const gst = gameState(), gentry = gst.ledger.find(x => x.sess && x.sess.id === s.id), gbefore = D.game.seen ? D.game.seen.level : gst.level;
  document.getElementById("summary-content").innerHTML = `
    <div class="summary-wrap">
      <div class="summary-title">That counts.</div>
      <div class="summary-sub">${day.label}${trainer ? "" : " · " + weekLabel(s.week)}${dur ? " · " + dur + " min" : ""}</div>
      ${gameSummaryHTML(gst, gentry, gbefore, s)}${weekMsg}${trainer ? "" : abMsg}
      <div class="paper">
        <div class="card-head"><span class="label">RULES CHECK</span></div>
        ${checks.map(c => `<div class="check-row"><div class="check-icon ${c.pass ? "pass" : "fail"}">${c.pass ? "✓" : "✗"}</div>
          <div><span class="check-label" style="color:${c.pass ? "var(--ink)" : "var(--red)"}">${c.label}</span>${c.detail ? `<span class="check-detail">${c.detail}</span>` : ""}</div></div>`).join("")}
      </div>
      <div class="paper">
        <div class="card-head"><span class="label">NUMBERS BEATEN</span></div>
        <div class="big-stat">${beats}<span class="unit"> of ${tries}</span></div>
      </div>
      <button class="focus-next" id="sum-done" style="background:var(--ink);">DONE</button>
    </div>`;
  document.getElementById("sum-done").addEventListener("click", () => {
    active = null; showScreen("home"); renderHome();
  });
  celebrate(gst);
}

/* ---- Career / Progress ---- */
function shortName(n) {
  return n.replace("Smith ", "S.").replace("Seated Cable Row (V-bar)", "Cable Row").replace(" (wide neutral)", "")
          .replace("Chest-Supported ", "CS ").replace("Cable Rope Tricep Pushdown", "Pushdown")
          .replace("Standing Calf Raise (DBs)", "Calf").replace(" (seated)", "").replace("DB Romanian Deadlift", "RDL")
          .replace("Barbell ", "BB ").replace("DB Reverse Lunge", "Rev Lunge").replace("DB Overhead Extension", "OH Ext");
}

/* ---- Block report card ---- */
function renderReport() {
  const b4 = Object.values(D.sessions).filter(x => x.finishedAt && !x.flex && DAYS.some(d => d.id === x.dayId)).sort((a, b) => a.date.localeCompare(b.date));
  if (!b4.length) { alert("No Block 5 sessions yet. The report card needs a semester first."); return; }
  const weeks = new Set(b4.map(s => s.week)).size;
  let durs = [], overCap = 0, totalSets = 0, junk = 0;
  // Six days a week is the plan now; what matters is a rest day in every run of seven.
  const spacingBad = [];
  const dates = [...new Set(b4.map(s => s.date))].sort();
  for (let i = 6; i < dates.length; i++) {
    if (dayDiff(dates[i - 6], dates[i]) === 6) spacingBad.push(dates[i]);
  }
  b4.forEach(s => {
    const d2 = sessionDurMin(s); if (d2 != null && d2 < 600) durs.push(d2);
    const cap = sessCap(s);
    s.exercises.forEach(e => (e.sets || []).forEach(st => {
      if (!st.done) return;
      totalSets++;
      if (!validSet(st)) junk++;
      else if (st.rpe && st.rpe > cap) overCap++;
    }));
  });
  // per-lift first vs latest
  let lifts = "";
  DAYS.forEach(day => day.exercises.forEach(ex => {
    if (ex.implement === "bw" && !ex.amrapTotal) return;
    const vName = variantOf(ex).name;
    const vals = [];
    b4.forEach(s2 => {
      const day2 = DAYS.find(d => d.id === s2.dayId);
      const idx = day2 ? day2.exercises.indexOf(ex) : -1;
      if (idx < 0) return;
      const el = s2.exercises[idx];
      if (!el || el.variantName !== vName) return;
      const good = (el.sets || []).filter(validSet);
      if (!good.length) return;
      vals.push(ex.amrapTotal ? good.reduce((n, x) => n + x.r, 0) : (good[0].w || 0));
    });
    if (vals.length >= 2) {
      const a = vals[0], z = vals[vals.length - 1];
      lifts += `<div class="pr-row"><span class="pr-name">${vName}</span><span class="pr-val">${a} → ${z}${ex.amrapTotal ? " reps" : " lb"}</span></div>`;
    }
  }));
  const avgDur = durs.length ? Math.round(durs.reduce((a, b) => a + b, 0) / durs.length) : null;
  document.getElementById("summary-content").innerHTML = `
    <div class="summary-wrap">
      <div class="summary-title">Block report card</div>
      <div class="summary-sub">${b4.length}/${BLOCK.weeks * DAYS.length} SESSIONS · ${weeks} WEEK${weeks > 1 ? "S" : ""} TOUCHED</div>
      <div class="paper">
        <div class="card-head"><span class="label">DISCIPLINE</span></div>
        <div class="check-row"><div class="check-icon ${spacingBad.length === 0 ? "pass" : "fail"}">${spacingBad.length === 0 ? "✓" : "✗"}</div><div><span class="check-label">Spacing</span><span class="check-detail">${spacingBad.length === 0 ? "a rest day every week" : spacingBad.length + " seven-day runs"}</span></div></div>
        <div class="check-row"><div class="check-icon ${overCap === 0 ? "pass" : "fail"}">${overCap === 0 ? "✓" : "✗"}</div><div><span class="check-label">RPE discipline</span><span class="check-detail">${overCap} sets over cap of ${totalSets}</span></div></div>
        <div class="check-row"><div class="check-icon ${junk === 0 ? "pass" : "fail"}">${junk === 0 ? "✓" : "✗"}</div><div><span class="check-label">Honest logging</span><span class="check-detail">${junk} junk sets</span></div></div>
        <div class="check-row"><div class="check-icon ${avgDur == null || avgDur <= SESSION_MAX ? "pass" : "fail"}">${avgDur == null || avgDur <= SESSION_MAX ? "✓" : "✗"}</div><div><span class="check-label">Session length</span><span class="check-detail">${avgDur != null ? "avg " + avgDur + " min" : "n/a"}</span></div></div>
      </div>
      <div class="paper"><div class="card-head"><span class="label">LIFTS · FIRST → LATEST</span></div>${lifts || '<div style="font-size:12px;color:var(--ink-dim);">Need 2+ sessions per lift.</div>'}</div>
      <button class="focus-next" id="sum-done" style="background:var(--ink);">BACK</button>
    </div>`;
  showScreen("summary");
  document.getElementById("sum-done").addEventListener("click", () => { showScreen("progress"); renderProgress(); });
}

/* ---- Timers, wake lock, PR flash ---- */
function startTimer(s) {
  clearInterval(timerInt);
  timerInt = setInterval(updateTimerEl, 1000);
  updateTimerEl();
}
function stopTimer() { clearInterval(timerInt); }
function updateTimerEl() {
  const el = document.getElementById("sb-timer");
  if (!el || !active) return;
  const s = D.sessions[active];
  if (!s || !s.startedAt) { el.textContent = "NOT STARTED"; el.classList.remove("over-time"); return; }
  const sec = Math.floor((Date.now() - new Date(s.startedAt)) / 1000);
  const m = Math.floor(sec / 60);
  const all = s.exercises.flatMap(e => e.sets || []);
  const done = all.filter(x => x.done).length, left = all.length - done;
  const pace = done >= 2 ? sec / done : 150; // seconds per set, from today's own rhythm
  const eta = Math.round((left * pace) / 60);
  el.textContent = `${m}:${String(sec % 60).padStart(2, "0")}${left ? ` · ~${eta}m LEFT` : ""}`;
  el.classList.toggle("over-time", m + eta > SESSION_MAX);
}
function startRest(sec, name) {
  restHook = null;
  restEnd = Date.now() + sec * 1000;
  document.getElementById("rt-label").textContent = name;
  document.getElementById("rest-timer").classList.add("active");
  clearInterval(restInt);
  restInt = setInterval(tickRest, 400); tickRest();
}
function tickRest() {
  if (!restEnd) return;
  const remain = Math.ceil((restEnd - Date.now()) / 1000);
  const m = Math.floor(Math.max(0, remain) / 60), s2 = Math.max(0, remain) % 60;
  document.getElementById("rt-time").textContent = `${m}:${String(s2).padStart(2, "0")}`;
  if (remain <= 0) {
    document.getElementById("rt-label").textContent = "Go.";
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    beep();
    if (restHook) { const hk = restHook; restHook = null; try { hk.fn(Math.round((Date.now() - hk.start) / 1000)); } catch (e) {} }
    clearInterval(restInt);
    setTimeout(stopRest, 2500);
  }
}
function stopRest() { if (restHook) { const hk = restHook; restHook = null; try { hk.fn(Math.round((Date.now() - hk.start) / 1000)); } catch (e) {} } clearInterval(restInt); restEnd = null; document.getElementById("rest-timer").classList.remove("active"); }
function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880, 1100].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.28, ctx.currentTime + i * 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.25);
      o.connect(g); g.connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.15); o.stop(ctx.currentTime + i * 0.15 + 0.25);
    });
    setTimeout(() => ctx.close(), 1600);
  } catch (e) {}
}
async function acquireWake() {
  try { if ("wakeLock" in navigator) wakeLock = await navigator.wakeLock.request("screen"); } catch (e) {}
}
function releaseWake() { try { wakeLock && wakeLock.release(); } catch (e) {} wakeLock = null; }
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && active && !D.sessions[active]?.finishedAt) acquireWake();
});
let prT2 = null;
function flashPR(msg) {
  const el = document.getElementById("pr-flash");
  el.textContent = msg;
  el.classList.add("show");
  beep();
  clearTimeout(prT2);
  prT2 = setTimeout(() => el.classList.remove("show"), 3200);
}

/* ================================================================
   THE LIVING SKY
   Drifting cloud vapor on canvas. Reacts to touch. Warms as the
   session progresses. Sleeps when hidden, freezes in focus mode,
   respects reduced motion, costs your battery almost nothing.
   ================================================================ */
const sky = (() => {
  const cv = document.getElementById("sky");
  const ctx = cv.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, dpr = 1, blobs = [], raf = null, t = 0, scene = "home", warmth = 0, warmthTarget = 0;
  // Overcast (session start) -> ember (session end). No drawn hills: the sky dissolves into the field through a haze band.
  const P    = { top: [61, 74, 91], mid: [106, 122, 144], low: [142, 154, 171], haze: [172, 180, 192], field: [34, 45, 39], deep: [18, 24, 20] };
  const WARM = { top: [18, 7, 9],   mid: [88, 23, 20],    low: [180, 70, 42],   haze: [214, 102, 62], field: [30, 11, 10], deep: [12, 5, 5] };
  const CLOUD_LIGHT = [[226, 230, 236], [255, 176, 138]];
  const CLOUD_DARK  = [[58, 68, 84], [40, 8, 8]];

  function lerp(a, b, k) { return a + (b - a) * k; }
  function mix(c1, c2, k) { return `rgb(${Math.round(lerp(c1[0], c2[0], k))},${Math.round(lerp(c1[1], c2[1], k))},${Math.round(lerp(c1[2], c2[2], k))})`; }

  let lastW = 0, resizeT = null, scrolling = false, scrollT = null;
  // Film grain is baked into the sky canvas: generated once per size, locked to the screen, never animated.
  // (CSS blend layers over a live canvas got re-composited every frame on iOS and the grain flickered.)
  let grainCv = null;
  const GRAIN_ALPHA = 0.24;
  function makeGrain() {
    const w = cv.width, h = cv.height;
    grainCv = document.createElement("canvas"); grainCv.width = w; grainCv.height = h;
    const g = grainCv.getContext("2d");
    const noise = (cw, ch, amp) => {
      const c = document.createElement("canvas"); c.width = cw; c.height = ch;
      const cx = c.getContext("2d"), id = cx.createImageData(cw, ch), d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = 128 + (Math.random() + Math.random() - 1) * amp; // triangular dist: softer than uniform
        d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
      }
      cx.putImageData(id, 0, 0); return c;
    };
    g.drawImage(noise(w, h, 150), 0, 0);                          // fine grain
    g.globalAlpha = 0.55; g.imageSmoothingEnabled = true;
    g.drawImage(noise(Math.ceil(w / 2.5), Math.ceil(h / 2.5), 170), 0, 0, w, h); // clumps, like film
  }
  function drawGrain() {
    if (!grainCv || grainCv.width !== cv.width || grainCv.height !== cv.height) makeGrain();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = GRAIN_ALPHA;
    ctx.drawImage(grainCv, 0, 0);
    ctx.restore();
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const newW = window.innerWidth;
    W = newW; H = Math.max(H, window.innerHeight, (screen && screen.height) || 0);
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (newW !== lastW || !blobs.length) { lastW = newW; makeBlobs(); }
    draw();
  }
  function onResize() { clearTimeout(resizeT); resizeT = setTimeout(resize, 120); }
  function markScrolling() {
    scrolling = true;
    clearTimeout(scrollT);
    scrollT = setTimeout(() => { scrolling = false; }, 220);
  }
  function makeBlobs() {
    blobs = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const dark = i % 3 === 1;
      blobs.push({
        x: Math.random() * W, y: Math.random() * H * 0.68,
        r: 70 + Math.random() * 90,
        vx: (Math.random() - 0.5) * 0.08, vy: (Math.random() - 0.5) * 0.02,
        ph: Math.random() * Math.PI * 2, sp: 0.0015 + Math.random() * 0.002,
        a: dark ? 0.16 + Math.random() * 0.14 : 0.22 + Math.random() * 0.18,
        dark, sx: 2.0 + Math.random() * 0.8,
        ox: 0, oy: 0, tx: 0, ty: 0,
      });
    }
  }
  function drawGradient() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, mix(P.top, WARM.top, warmth));
    g.addColorStop(0.38, mix(P.mid, WARM.mid, warmth));
    g.addColorStop(0.62, mix(P.low, WARM.low, warmth));
    g.addColorStop(0.74, mix(P.haze, WARM.haze, warmth));
    g.addColorStop(0.83, mix(P.field, WARM.field, warmth));
    g.addColorStop(1, mix(P.deep, WARM.deep, warmth));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  function drawBlobs() {
    // Long, flat cloud masses: a radial gradient squashed into an ellipse. Dark ones read as cloud undersides.
    for (const b of blobs) {
      const pal = b.dark ? CLOUD_DARK : CLOUD_LIGHT;
      const c = pal[0].map((v, k) => Math.round(lerp(v, pal[1][k], warmth))).join(",");
      ctx.save();
      ctx.translate(b.x + b.ox, b.y + b.oy); ctx.scale(b.sx, 0.5);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, b.r);
      g.addColorStop(0, `rgba(${c},${b.a})`);
      g.addColorStop(0.6, `rgba(${c},${b.a * 0.4})`);
      g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  function step() {
    t++;
    warmth += (warmthTarget - warmth) * 0.01;
    for (const b of blobs) {
      b.ph += b.sp;
      b.x += b.vx + Math.sin(b.ph) * 0.06;
      b.y += b.vy + Math.cos(b.ph * 0.8) * 0.02;
      // touch lean: glide toward the target, target relaxes home over ~2s
      b.ox += (b.tx - b.ox) * 0.035; b.oy += (b.ty - b.oy) * 0.035;
      b.tx *= 0.975; b.ty *= 0.975;
      if (b.x < -b.r) b.x = W + b.r; if (b.x > W + b.r) b.x = -b.r;
      if (b.y < -b.r) b.y = H * 0.8; if (b.y > H) b.y = -b.r * 0.5;
    }
    draw();
    raf = requestAnimationFrame(step);
  }
  function draw() { drawGradient(); drawBlobs(); drawGrain(); }
  function running() {
    return !reduced && D?.prefs?.sky !== "off" && document.visibilityState === "visible";
  }
  function update() {
    cancelAnimationFrame(raf); raf = null;
    if (running()) raf = requestAnimationFrame(step);
    else draw();
  }
  function poke(x, y) {
    if (!running() || scrolling) return;
    for (const b of blobs) {
      const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx / b.sx, dy * 2);
      if (d < b.r * 1.4 && d > 1) {
        const f = (1 - d / (b.r * 1.4)) * 1.4;
        const m = Math.hypot(dx, dy) || 1;
        // set a lean target (capped), never stack kicks
        b.tx = Math.max(-44, Math.min(44, b.tx + (dx / m) * f * 6));
        b.ty = Math.max(-16, Math.min(16, b.ty + (dy / m) * f * 2.5));
      }
    }
  }
  window.addEventListener("resize", onResize);
  window.addEventListener("scroll", markScrolling, { passive: true });
  document.addEventListener("visibilitychange", update);
  window.addEventListener("pointermove", e => poke(e.clientX, e.clientY), { passive: true });
  window.addEventListener("touchmove", e => { const c = e.touches[0]; if (c) poke(c.clientX, c.clientY); }, { passive: true });

  return {
    init() { resize(); update(); },
    setScene(s) { scene = s; update(); },
    setWarmth(k) { warmthTarget = Math.max(0, Math.min(1, k)); if (!running()) { warmth = warmthTarget; draw(); } },
    refresh() { update(); },
  };
})();

// Session progress warms the sky: done work sets / total prescribed
function updateWarmth() {
  if (!active) {
    const trainedToday = Object.values(D.sessions).some(s => s.finishedAt && s.date === todayStr());
    sky.setWarmth(trainedToday ? 0.85 : 0);
    return;
  }
  const s = D.sessions[active];
  if (!s) return;
  let done = 0, total = 0;
  s.exercises.forEach(e => (e.sets || []).forEach(st => { total++; if (st.done) done++; }));
  sky.setWarmth(total ? done / total : 0);
}

/* ================================================================
   DATA: export / import / reset
   ================================================================ */
function doExport() {
  D.lastExport = new Date().toISOString();
  save();
  const payload = { app: "block4", block: 5, block5: D.block5, b4Start: D.b4Start, exportedAt: D.lastExport, blockStart: D.blockStart, sessions: D.sessions, body: D.body, prefs: D.prefs, imported: D.imported };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `block5-backup-${todayStr()}.json`;
  a.click(); URL.revokeObjectURL(url);
  renderHome();
}

// Accepts: Block 4 backups (restore) AND old Block 1/2/3 backups (career import)
function handleImport(data) {
  if (data.app === "block4" && data.sessions) {
    const n = Object.keys(data.sessions).length;
    if (!confirm(`Restore ${n} session(s) from this backup? Imported data wins on conflicts.`)) return;
    D.sessions = Object.assign({}, D.sessions, data.sessions);
    if (data.body) { const seen = new Set(D.body.map(x => x.d)); data.body.forEach(x => { if (!seen.has(x.d)) D.body.push(x); }); }
    // Only a Block 5 backup knows Block 5's start; an older one's blockStart is Block 4's.
    if (data.block === 5 && data.blockStart && !D.blockStart) D.blockStart = data.blockStart;
    if (data.imported) {
      const have = new Set(D.imported.map(x => x.d + x.l));
      data.imported.forEach(x => { if (!have.has(x.d + x.l)) D.imported.push(x); });
    }
    save(); alert(`Restored ${n} session(s).`); renderHome(); renderProgress();
    return;
  }
  // Block 3 backup -> career import
  if (data.app === "block3" && data.sessions) {
    const added = [];
    const have = new Set(CAREER.concat(D.imported).map(x => x.d + "|" + (x.l || "")));
    const B3DAYS = { d1:"Upper Push", d2:"Lower", d3:"Upper Pull" };
    for (const s of Object.values(data.sessions)) {
      if (!s.finishedAt) continue;
      const exs = [];
      (s.exercises || []).forEach(el => {
        const sets = (el.sets || []).filter(st => {
          if (!st.done) return false;
          const r = typeof st.r === "number" ? st.r : parseInt(st.r);
          if (isNaN(r) || r <= 0) return false;
          if (r <= 2 && (st.rpe == null || st.rpe <= 2)) return false;
          return true;
        }).map(st => ({ w: st.w || null, r: parseInt(st.r), rpe: st.rpe ?? null }));
        if (sets.length) exs.push({ n: el.variantName, s: sets });
      });
      if (!exs.length) continue;
      const label = (B3DAYS[s.dayId] || "Session") + (s.week ? " · W" + s.week : "");
      const key = (s.date || "") + "|" + label;
      if (have.has(key)) continue;
      have.add(key);
      added.push({ b:"Block 3", d:s.date, l:label, e:exs, fin:true, deload:s.week === 4 });
    }
    if (!added.length) { alert("Nothing new in that backup; those sessions are already in your career history."); return; }
    if (!confirm(`Found ${added.length} Block 3 session(s) not in career history. Import?`)) return;
    D.imported = D.imported.concat(added);
    save(); alert(`${added.length} session(s) added to career.`); renderProgress();
    return;
  }
  if (data.logs) { // legacy Block 1/2 backup -> career
    const B2MAP = {
      d1: [null, "Smith Bench Press", "Smith OHP (seated)", "Seated Cable Row (V-bar)", "DB Lateral Raise", "Cable Rope Tricep Pushdown", "Cable Crunch", null],
      d2: [null, "Smith Squat", "DB Romanian Deadlift", "Bulgarian Split Squat", "Seated Leg Curl", "Standing Calf Raise (DBs)", "Hanging Knee Raise", null],
      d3: [null, "Lat Pulldown (wide neutral)", "Chest-Supported DB Row", "DB Incline Bench Press", "Pull-ups", "DB Hammer Curl", "Pallof Press", null],
    };
    const added = [];
    const have = new Set(CAREER.concat(D.imported).map(x => x.d + "|" + (x.l || "")));
    for (const log of Object.values(data.logs)) {
      const named = (log.exercises || []).some(e => e.name);
      const exs = [];
      (log.exercises || []).forEach((e, i) => {
        let nm = e.name || (B2MAP[log.dayId] || [])[i];
        if (!nm || e.type === "mobility") return;
        const sets = (e.sets || []).filter(st => {
          const r = typeof st.reps === "number" ? st.reps : parseInt(st.reps);
          if (!st.done || isNaN(r) || r <= 0) return false;
          if (r <= 2 && (st.rpe == null || st.rpe <= 2)) return false;
          return true;
        }).map(st => ({ w: (typeof st.weight === "number" && st.weight > 0) ? st.weight : null, r: parseInt(st.reps), rpe: st.rpe ?? null }));
        if (sets.length) exs.push({ n: nm, s: sets });
      });
      if (!exs.length) continue;
      const label = (log.label || "") + (named ? "" : ` · W${log.week || "?"}`);
      const key = (log.date || "") + "|" + label;
      if (have.has(key)) continue;
      have.add(key);
      added.push({ b: named ? "Block 1" : "Block 2", d: log.date, l: label, e: exs, fin: !!log.finishedAt, deload: !named && log.week === 5 });
    }
    if (!added.length) { alert("Nothing new in that backup; those sessions are already in your career history."); return; }
    if (!confirm(`Found ${added.length} legacy session(s) not in career history. Import?`)) return;
    D.imported = D.imported.concat(added);
    save(); alert(`${added.length} session(s) added to career.`); renderProgress();
    return;
  }
  alert("Unrecognized backup format.");
}

/* ================================================================
   THE GAME (Nov 2026). Spec: project doc "Game Design Spec.md".
   Everything is re-scored from logged sessions on every call, so
   changing a rule re-scores history. Stored state is only
   D.game = { recovery, makeups, stairs, title, seen, awakened }.
   Voice: dry, plain, never shaming. Ranks E-S, you're a Trainer.
   ================================================================ */
const PLAYER = "MICHAEL";
const GAME_LAUNCH_WK = "2026-11-02";
const XP = { show:40, stairPerMin:2, stairCap:60, warm:25, set:6, win:12, pr:30, finish:60, cool:20, sweep:40, week3:120, week4:80, recovery:15, makeup:50 };
const RANKS = [["E",0],["D",135],["C",165],["B",185],["A",205],["S",225]];
const RECOVERY = [["walk","10-min walk"],["mobility","5 min mobility"],["weigh","Weighed in"]];
const TITLES = [
  ["kotter","Welcome Back, Kotter","Come back after 8+ days off"],
  ["stairs","Stair Climber","100 total StairMaster minutes"],
  ["iron","Iron Discipline","5 clean sweeps"],
  ["disciple","Barbara's Disciple","5 sessions with Barbara"],
  ["core","Core Curriculum","50 sessions with every core set done"],
  ["spa","Spa Week Survivor","A whole deload week at or under cap"],
  ["closer","Closer","Finish a block"],
  ["habit","Load-Bearing Habit","8-week streak"],
  ["oneplate","One Plate","A real 135 bench set"],
  ["twoplates","Two Plates","A real 225 bench set"],
];
const ICON_FLAME = '<svg aria-hidden="true" width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="#f4b35a" stroke-width="1.5"><path d="M6 1c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-7z"></path></svg>';
const ICON_MULL = '<svg aria-hidden="true" width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="#9cc3ff" stroke-width="1.5"><path d="M6 1l5 2v4c0 3-2 5-5 6-3-1-5-3-5-6V3z"></path></svg>';

function ensureGame() {
  D.game = Object.assign({ recovery: {}, makeups: {}, stairs: [], title: null, seen: null, awakened: false }, D.game || {});
  if (!D.game.recovery) D.game.recovery = {};
  if (!D.game.makeups) D.game.makeups = {};
  if (!Array.isArray(D.game.stairs)) D.game.stairs = [];
}
function gDate(d) { return new Date(d + "T12:00:00Z"); }
function addDays(d, n) { const t = gDate(d); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
function weekKey(d) { return addDays(d, -((gDate(d).getUTCDay() + 6) % 7)); }
function fmtDay(d) { return gDate(d).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }); }
function fmt(n) { return Number(n).toLocaleString("en-US"); }
function e1rm(w, r) { return w ? w * (1 + r / 30) : r; }
function levelFromXP(xp) { let L = 1, used = 0; while (used + 150 + 50 * L <= xp) { used += 150 + 50 * L; L++; } return { level: L, into: xp - used, need: 150 + 50 * L }; }
function rankFor(v) { let i = 0; RANKS.forEach((r, k) => { if (v >= r[1]) i = k; }); return { i, letter: RANKS[i][0], next: RANKS[i + 1] || null }; }
// Smith bench counts at 90% (the machine steadies the bar). DB, incline and close-grip don't count for Rank.
function benchFactor(n) { if (!/bench press/i.test(n) || /close|incline|^db\b|dumbbell/i.test(n)) return 0; return /smith/i.test(n) ? 0.9 : 1; }
function dayOfSession(s) { return s.flex ? FLEX_DAY : dayById(s.dayId); }
function sessionSets(s) {
  const day = dayOfSession(s), out = [];
  (s.exercises || []).forEach((el, i) => {
    const n = el.variantName || (day && day.exercises[i] && day.exercises[i].name); if (!n) return;
    const minR = CORE_NAMES.has(n) ? 3 : 1;
    const sets = (el.sets || []).filter(x => validSet(x) && x.r >= minR).map(x => ({ w: x.w || null, r: x.r, rpe: x.rpe }));
    if (sets.length) out.push({ n, s: sets });
  });
  return out;
}
function gameEntries(liveId) {
  const out = [];
  CAREER.concat(D.imported || []).forEach(h => {
    if (h.fin === false || !h.e || !h.e.length) return;
    out.push({ d: h.d, label: h.l || "Session", e: h.e, deload: !!h.deload, t: h.d });
  });
  Object.values(D.sessions).forEach(s => {
    const live = !!liveId && s.id === liveId;
    if (!s.finishedAt && !live) return;
    const e = sessionSets(s);
    if (!e.length && !live) return;
    const day = dayOfSession(s);
    out.push({ d: s.date, label: s.flex ? "With Barbara" : (day ? day.label : "Session"), e, deload: !s.flex && !(day && day.coach) && s.week === BLOCK.deloadWeek, sess: s, live, t: s.finishedAt || "9999" });
  });
  return out.sort((a, b) => a.d.localeCompare(b.d) || String(a.t).localeCompare(String(b.t)));
}
function spaWeekDone() {
  // Either block's deload counts (titles re-score from history, so Block 4's can't be lost). Barbara's day is exempt.
  const cap = rpeCap(BLOCK.deloadWeek);
  return [DAYS, B4_DAYS].some(days => days.every(day => day.coach || Object.values(D.sessions).some(s => s.dayId === day.id && s.week === BLOCK.deloadWeek && s.finishedAt
    && s.exercises.flatMap(e => e.sets || []).every(x => !x.done || x.rpe == null || x.rpe <= cap))));
}

function gameState(liveId) {
  ensureGame();
  const G = D.game, entries = gameEntries(liveId);
  const best = {}, last1 = {}, weekN = {}, ledger = [];
  const c = { xp: 0, sessions: 0, sets: 0, prs: 0, wins: 0, sweeps: 0, warm: 0, cool: 0, flex: 0, stairMin: 0, coreDone: 0, returned: false, onePlate: false, twoPlates: false };
  let bench = 0, benchSet = null, prevD = null;
  const benchSeries = [];
  entries.forEach(g => {
    const lines = [], add = (what, xp, kind) => { if (xp) lines.push({ what, xp, kind: kind || "" }); };
    const s = g.sess, day = s ? dayOfSession(s) : null;
    const nSets = g.e.reduce((n, x) => n + x.s.length, 0);
    if (!g.live || nSets || (s && s.phases && s.phases.warmup && Object.keys(s.phases.warmup).length)) add("Showed up", XP.show);
    const sm = s && s.phases && s.phases.stairMin ? s.phases.stairMin : 0;
    if (sm) add(`${day && day.cardio ? "Run" : "StairMaster"} · ${sm} min`, Math.min(XP.stairCap, sm * XP.stairPerMin));
    let warmFull = false, coolFull = false;
    if (s && !s.flex && day) {
      const w = phaseCount(s, day, "warmup"), k = phaseCount(s, day, "cooldown");
      warmFull = w.of > 0 && w.n >= w.of; coolFull = k.of > 0 && k.n >= k.of;
    }
    if (warmFull) add("Warm-up done", XP.warm);
    if (nSets) add(`${nSets} working set${nSets === 1 ? "" : "s"}`, nSets * XP.set);
    let wins = 0, sessBench = 0; const prs = [];
    if (!g.deload) g.e.forEach(x => {
      const v1 = e1rm(x.s[0].w, x.s[0].r);
      if (last1[x.n] != null && v1 > last1[x.n] + 0.01) wins++;
      last1[x.n] = v1;
      let top = 0; x.s.forEach(t => { top = Math.max(top, e1rm(t.w, t.r)); });
      if (best[x.n] != null && top > best[x.n] + 0.01) prs.push(x.n);
      if (best[x.n] == null || top > best[x.n]) best[x.n] = top;
    });
    g.e.forEach(x => {
      const f = benchFactor(x.n); if (!f) return;
      x.s.forEach(t => {
        if (!t.w) return;
        const v = e1rm(t.w, t.r) * f;
        if (v > sessBench) sessBench = v;
        if (v > bench) { bench = v; benchSet = { n: x.n, w: t.w, r: t.r, d: g.d }; }
        if (t.w >= 135) c.onePlate = true;
        if (t.w >= 225 && f === 1) c.twoPlates = true;
      });
    });
    if (sessBench && !g.live) benchSeries.push({ d: g.d, v: Math.round(sessBench) });
    if (wins) add(`${wins} number${wins === 1 ? "" : "s"} beaten`, wins * XP.win);
    prs.forEach(n => add(`PR · ${n}`, XP.pr, "pr"));
    const finished = !g.live && (!s || !s.partial);
    if (finished) add(s && (s.flex || (day && day.coach)) ? "Logged it with Barbara" : "Finished it", XP.finish);
    if (finished && coolFull) add("Cool-down done", XP.cool);
    let sweep = false;
    if (finished && s && !s.flex && day && warmFull && coolFull) {
      const all = s.exercises.flatMap(e => e.sets || []), cap = sessCap(s);
      sweep = all.length > 0 && all.every(validSet) && all.every(x => x.rpe == null || x.rpe <= cap)
        && junkSets(s) === 0 && (TRAINER_DAYS.some(d => d.id === s.dayId) || coreOK(s, day));
      if (sweep) add("Clean sweep · nothing skipped", XP.sweep, "sweep");
    }
    if (!g.live) {
      const wk = weekKey(g.d); weekN[wk] = (weekN[wk] || 0) + 1;
      if (weekN[wk] === 3) add("3 sessions this week", XP.week3, "week");
      if (weekN[wk] === 4) add("Bonus: a 4th this week", XP.week4, "week");
    }
    let total = lines.reduce((n, l) => n + l.xp, 0);
    if (prevD && dayDiff(prevD, g.d) >= 8) {
      const b = Math.round(total * 0.5);
      add(`Back after ${dayDiff(prevD, g.d)} days · ×1.5`, b, "return"); total += b;
      if (!g.live) c.returned = true;
    }
    if (!g.live) {
      if (!prevD || g.d > prevD) prevD = g.d;
      c.xp += total; c.sessions++; c.sets += nSets; c.prs += prs.length; c.wins += wins;
      c.sweeps += sweep ? 1 : 0; c.warm += warmFull ? 1 : 0; c.cool += coolFull ? 1 : 0;
      c.flex += s && (s.flex || (day && day.coach)) ? 1 : 0; c.stairMin += sm;
      if (g.e.some(x => CORE_NAMES.has(x.n) && x.s.length >= 3)) c.coreDone++;
    }
    ledger.push({ d: g.d, label: g.label, lines, total, sets: nSets, sess: s || null, live: !!g.live });
  });

  const sessionDates = new Set(entries.filter(g => !g.live).map(g => g.d));
  const recDays = Object.keys(G.recovery).filter(d => !sessionDates.has(d));
  c.xp += recDays.length * XP.recovery;
  G.stairs.forEach(x => { c.stairMin += x.min || 0; });

  // Weekly streak: 3+ sessions in a Mon-Sun week. A short week can be made up by Tuesday night
  // (any session, or 20 min of stairs); otherwise a mulligan covers it, if there's one left.
  const today = todayStr(), thisWk = weekKey(today), wkStatus = {};
  let streak = 0, bestStreak = 0, mull = 1, pending = null;
  const firstWk = entries.length ? weekKey(entries[0].d) : thisWk;
  for (let wk = firstWk; wk <= thisWk; wk = addDays(wk, 7)) {
    if (wk === GAME_LAUNCH_WK) mull = Math.max(mull, 1); // history spent its mulligans before the game existed
    const n = weekN[wk] || 0;
    if (wk === thisWk) { if (n >= 3) { streak++; wkStatus[wk] = "done"; } break; }
    if (n >= 3) { streak++; wkStatus[wk] = "done"; if (streak % 4 === 0 && mull < 2) mull++; }
    else if (streak > 0) {
      const mon = addDays(wk, 7), tue = addDays(wk, 8);
      const madeUp = G.makeups[wk] || [...sessionDates].some(d => d >= mon && d <= tue);
      if (madeUp) { wkStatus[wk] = "saved"; c.xp += XP.makeup; }
      else if (today <= tue) { pending = { wk, n, deadline: tue }; wkStatus[wk] = "pending"; }
      else if (mull > 0) { mull--; wkStatus[wk] = "mulligan"; }
      else streak = 0;
    }
    bestStreak = Math.max(bestStreak, streak);
  }
  bestStreak = Math.max(bestStreak, streak);

  const weeksCleared = Object.values(weekN).filter(n => n >= 3).length;
  const stats = { STR: c.wins + 3 * c.prs, VIT: c.sessions + 2 * weeksCleared, AGI: Math.floor(c.stairMin / 10), FORM: 3 * c.sweeps + c.warm + c.cool };
  const earned = { kotter: c.returned, stairs: c.stairMin >= 100, iron: c.sweeps >= 5, disciple: c.flex >= 5, core: c.coreDone >= 50,
    spa: spaWeekDone(), closer: !!blockDone(), habit: bestStreak >= 8, oneplate: c.onePlate, twoplates: c.twoPlates };
  return Object.assign(c, levelFromXP(c.xp), { rank: rankFor(bench), bench: Math.round(bench), benchSet, benchSeries, stats, streak, bestStreak, mull, pending, weekN, wkStatus, ledger, earned, sessionDates, recDays });
}
function liveXP(s) {
  if (!s || s.finishedAt) return 0;
  const e = gameState(s.id).ledger.find(x => x.live);
  return e ? e.total : 0;
}
let _lastXP = null, _lastXPid = null;
function xpSpan(s) {
  let v = 0;
  try { v = liveXP(s); } catch (e) { return ""; }
  const bump = _lastXPid === s.id && _lastXP != null && v > _lastXP;
  _lastXP = v; _lastXPid = s.id;
  return `<span class="sb-xp ${bump ? "bump" : ""}">+${fmt(v)} XP</span>`;
}
function equippedTitle(st) {
  const id = D.game.title;
  if (id && st.earned[id]) return TITLES.find(t => t[0] === id);
  const got = TITLES.filter(t => st.earned[t[0]]);
  return got.length ? got[got.length - 1] : null;
}
function gameSnapshot(st) { return { level: st.level, rank: st.rank.i, titles: TITLES.filter(t => st.earned[t[0]]).map(t => t[0]) }; }
function memoHead(label) { return `<div class="memo-head">${label}<span></span></div>`; }
function xpBar(pct) { return `<div class="xp-bar"><div style="width:${Math.max(0, Math.min(100, pct)).toFixed(1)}%"></div></div>`; }

/* ---- Home: level strip + On the hook ---- */
function renderGameHome(st) {
  const strip = document.getElementById("game-strip"), hook = document.getElementById("game-hook");
  if (!strip || !hook) return;
  const toNext = st.need - st.into, sessTo = Math.max(1, Math.ceil(toNext / 300));
  strip.innerHTML = `<div class="memo gs">
    <div class="gs-top"><span class="gs-lv">LV ${st.level} <span class="glow">· ${st.rank.letter}-RANK</span></span>
      <span class="gs-icons"><span>${ICON_FLAME}${st.streak} WK</span><span>${ICON_MULL}${st.mull} MULLIGAN${st.mull === 1 ? "" : "S"}</span></span></div>
    ${xpBar(st.into / st.need * 100)}
    <div class="gs-sub">${fmt(st.into)} / ${fmt(st.need)} XP · about ${sessTo} session${sessTo === 1 ? "" : "s"} to Lv ${st.level + 1}</div>
  </div>`;

  const today = todayStr(), wk = weekKey(today), n = st.weekN[wk] || 0;
  const daysLeft = dayDiff(today, addDays(wk, 6)) + 1;
  let h = `<div class="memo hook">${memoHead("ON THE HOOK")}`;
  if (st.pending) {
    const p = st.pending;
    h += `<div class="hook-row makeup"><div class="hk-text">
      <span class="hk-k warn">MAKE-UP DAY · DUE ${p.deadline === today ? "TONIGHT" : "TUESDAY NIGHT"}</span>
      <span class="hk-t">Last week stopped at ${p.n}. Your ${st.streak}-week streak is riding on this.</span>
      <span class="hk-s">Any session counts, or 20 minutes of StairMaster. ${st.mull ? "Skip it and a mulligan covers it." : "You're out of mulligans on this one."}</span>
      <div class="hk-btns"><button type="button" class="hk-btn warn" id="mk-stairs">START 20 MIN STAIRS</button><button type="button" class="hk-btn ghost" id="mk-done">ALREADY DID 20</button></div>
    </div></div>`;
  }
  const doneToday = st.sessionDates.has(today);
  const idx = nextDayIdx();
  if (doneToday) {
    h += `<div class="hook-row"><div class="hk-text"><span class="hk-k">TODAY</span><span class="hk-t">Done. That counts.</span></div></div>`;
  } else {
    const day = DAYS[idx], open = findOpenSession(day.id);
    h += `<div class="hook-row"><div class="hk-text"><span class="hk-k">TODAY</span><span class="hk-t">${day.label} is up</span><span class="hk-s">about ${dayMinutes(day)} min · about 300 XP</span></div>
      <button type="button" class="hk-go" id="hk-start">${open ? "CONTINUE" : "START"}</button></div>`;
    const rec = D.game.recovery[today], recName = rec ? ((RECOVERY.find(r => r[0] === rec) || [0, rec])[1]) : "";
    h += rec ? `<div class="hook-rec done">Rest day logged: ${recName.toLowerCase()}. +15 XP.</div>`
      : `<div class="hook-rec"><span>Rest day instead? +15 XP for one of these:</span><div class="hk-btns">${RECOVERY.map(([k, l]) => `<button type="button" class="hk-chip" data-rec="${k}">${l}</button>`).join("")}</div></div>`;
  }
  h += `<div class="hook-row col">
    <div class="hk-line"><span class="hk-k">THIS WEEK · RESETS MONDAY</span><span class="hk-k">${daysLeft} DAY${daysLeft === 1 ? "" : "S"} LEFT</span></div>
    <span class="hk-t">3 sessions <span class="hk-s">· Barbara counts</span></span>
    <div class="wk-boxes">${[0, 1, 2].map(i => `<span class="${i < n ? "on" : ""}"></span>`).join("")}<span class="bonus ${n >= 4 ? "on" : ""}">BONUS</span></div>
    <span class="hk-s">${n >= 4 ? "Week maxed out. +200 XP banked." : n === 3 ? "Week done, +120 banked. A 4th adds +80." : "+120 XP at 3 · +80 more for a 4th"}</span>
  </div></div>`;
  hook.innerHTML = h;

  const go = hook.querySelector("#hk-start");
  if (go) go.addEventListener("click", () => openSession(idx));
  hook.querySelectorAll("[data-rec]").forEach(b => b.addEventListener("click", () => {
    D.game.recovery[today] = b.dataset.rec; save(); renderHome();
  }));
  const mkS = hook.querySelector("#mk-stairs"), mkD = hook.querySelector("#mk-done");
  if (mkS) mkS.addEventListener("click", () => {
    const wkP = st.pending.wk;
    startRest(20 * 60, "StairMaster · make-up day");
    restHook = { start: Date.now(), fn: sec => {
      const min = Math.round(sec / 60);
      if (min >= 1) D.game.stairs.push({ d: todayStr(), min });
      if (sec >= 19.5 * 60) D.game.makeups[wkP] = { at: new Date().toISOString(), how: "stairs" };
      save(); renderHome();
    } };
  });
  if (mkD) mkD.addEventListener("click", () => {
    D.game.makeups[st.pending.wk] = { at: new Date().toISOString(), how: "manual" };
    D.game.stairs.push({ d: today, min: 20 });
    save(); renderHome();
  });
}

/* ---- After a session: the memo, the level, the week ---- */
function gameSummaryHTML(st, entry, beforeLevel, s) {
  if (!entry) return "";
  const rows = entry.lines.map(l => `<div class="ln"><span>${l.what}</span><span class="${l.kind}">+${fmt(l.xp)}</span></div>`).join("");
  let h = `<div class="memo tally">${memoHead("MEMO NO. " + String(st.sessions).padStart(3, "0"))}${rows}
    <div class="ln total"><span>TOTAL</span><span>+${fmt(entry.total)} XP</span></div></div>`;
  const up = st.level > beforeLevel;
  h += `<div class="lvl-card ${up ? "up" : ""}"><div class="lc-top"><span class="lc-k">${up ? "LEVEL UP" : "LEVEL"}</span><span class="lc-n">${up ? beforeLevel + " → " + st.level : st.level}</span></div>
    ${xpBar(st.into / st.need * 100)}<span class="lc-s">${fmt(st.into)} / ${fmt(st.need)} XP to Lv ${st.level + 1}</span></div>`;
  const wk = weekKey(s.date), n = st.weekN[wk] || 0;
  h += `<div class="memo">
    <div class="hk-line"><span class="hk-k">THIS WEEK</span><span class="hk-k">${n} / 3</span></div>
    <div class="wk-boxes" style="margin:8px 0;">${[0, 1, 2].map(i => `<span class="${i < n ? "on" : ""}"></span>`).join("")}<span class="bonus ${n >= 4 ? "on" : ""}">BONUS</span></div>
    <span class="hk-s">${n >= 4 ? "Four. Showing off at this point." : n === 3 ? "That's the week. A 4th is +80 more." : `${3 - n} more by Sunday for +120.`}</span>
  </div>`;
  return h;
}

/* ---- Overlays: first open, rank ups, titles ---- */
function showOverlay(html, wire) {
  const o = document.getElementById("overlay"); if (!o) return;
  o.innerHTML = html; o.classList.add("open");
  o.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => o.classList.remove("open")));
  if (wire) wire(o);
}
function showAwakening(st) {
  const nx = st.rank.next;
  showOverlay(`<div class="memo ov">
    ${memoHead("MEMO NO. 001")}
    <div class="ov-big">Before this app had opinions,<br>you did ${fmt(st.sessions)} sessions. They count.</div>
    <div class="ov-grid">
      <div><span class="k">SESSIONS FOUND</span><span class="n">${fmt(st.sessions)}</span></div>
      <div><span class="k">SETS LOGGED</span><span class="n">${fmt(st.sets)}</span></div>
      <div><span class="k">PRS SET</span><span class="n">${fmt(st.prs)}</span></div>
      <div><span class="k">BACK PAY (XP)</span><span class="n glow">${fmt(st.xp)}</span></div>
    </div>
    <div class="ov-two">
      <div><span class="k">LEVEL</span><span class="n">${st.level}</span><span class="s">how often you show up</span></div>
      <div><span class="k">RANK</span><span class="n">${st.rank.letter}</span><span class="s">how strong you are</span></div>
    </div>
    <div class="ov-note">Bench estimate: ${st.bench || "none yet"}${st.bench ? " lb" : ""}.${nx ? ` ${nx[0]}-Rank starts at ${nx[1]}.` : ""}<br>Neither number can go down. We checked.</div>
    <button type="button" class="ov-btn" id="ov-go">CLOCK IN</button>
  </div>`, o => o.querySelector("#ov-go").addEventListener("click", () => {
    D.game.awakened = true; D.game.seen = gameSnapshot(st); save();
    o.classList.remove("open"); renderHome();
  }));
}
function ladderHTML(i) {
  return `<div class="ladder">${RANKS.map(([l, min], k) => `<span class="${k < i ? "past" : k === i ? "now" : ""} ${l === "S" ? "s" : ""}">${l}${k > i ? `<small>${min}</small>` : ""}</span>`).join("")}</div>`;
}
function titleRows(news) {
  return news.map(t => `<div class="ov-title"><span class="k">TITLE EARNED</span><span><b>${t[1]}</b> <small>· ${t[2].toLowerCase()}</small></span></div>`).join("");
}
function celebrate(st) {
  const G = D.game; if (!G.awakened || !G.seen) return;
  const seen = G.seen, news = TITLES.filter(t => st.earned[t[0]] && !(seen.titles || []).includes(t[0]));
  const rankUp = st.rank.i > (seen.rank || 0), fromLetter = RANKS[seen.rank || 0][0];
  G.seen = gameSnapshot(st); save();
  const wear = news.length ? `<button type="button" class="ov-btn ghost" id="ov-wear">WEAR "${news[news.length - 1][1].toUpperCase()}"</button>` : "";
  const wireWear = o => { const b = o.querySelector("#ov-wear"); if (b) b.addEventListener("click", () => { D.game.title = news[news.length - 1][0]; save(); o.classList.remove("open"); }); };
  if (rankUp) {
    const nx = st.rank.next, b = st.benchSet;
    showOverlay(`<div class="memo ov">
      ${memoHead("MEMO")}
      <div class="ov-big">Re-ranked. Took long enough.</div>
      <div class="ov-rank"><span class="from">${fromLetter}</span><span class="arrow">→</span><span class="to">${st.rank.letter}</span></div>
      <div class="ov-c mono">${st.rank.letter}-RANK TRAINER</div>
      ${b ? `<div class="ov-row"><span>${b.n}</span><span>${b.w} × ${b.r}</span></div>` : ""}
      <div class="ov-row"><span>Estimated max${b && benchFactor(b.n) < 1 ? " (Smith ×0.9)" : ""}</span><span class="glow">${st.bench} lb</span></div>
      ${ladderHTML(st.rank.i)}
      <div class="ov-note">${nx ? `${nx[0]} is ${nx[1] - st.bench} lb away. S, the 225 you promised Barbara, is ${Math.max(0, 225 - st.bench)}.` : "That's 225. S-Rank. Go tell Barbara."}</div>
      ${titleRows(news)}
      <button type="button" class="ov-btn" data-close>NICE</button>${wear}
    </div>`, wireWear);
  } else if (news.length) {
    showOverlay(`<div class="memo ov">${memoHead("MEMO")}<div class="ov-big">New title.</div>${titleRows(news)}
      <button type="button" class="ov-btn" data-close>NOTED</button>${wear}</div>`, wireWear);
  }
}

/* ---- Career: the record ---- */
function sparkSVG(vals) {
  vals = vals.slice(-12);
  if (vals.length < 2) return `<svg aria-hidden="true" width="92" height="26" viewBox="0 0 92 26"><line x1="3" y1="13" x2="89" y2="13" stroke="#6b7178" stroke-dasharray="2 3"></line></svg>`;
  const lo = Math.min(...vals), hi = Math.max(...vals);
  let bi = 0;
  const pts = vals.map((v, i) => { if (v >= vals[bi]) bi = i; return [3 + i * 86 / (vals.length - 1), 22 - (v - lo) * 18 / Math.max(1, hi - lo)]; });
  return `<svg aria-hidden="true" width="92" height="26" viewBox="0 0 92 26"><polyline fill="none" stroke="#141618" stroke-width="1.4" points="${pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ")}"></polyline><circle cx="${pts[bi][0].toFixed(1)}" cy="${pts[bi][1].toFixed(1)}" r="2.6" fill="#c4502f"></circle></svg>`;
}
function roadSVG(st) {
  const ser = st.benchSeries;
  if (!ser.length) return `<div class="g-note" style="padding:20px 0;">No bench on the board yet. A barbell bench, with Barbara or solo, puts you on it.</div>`;
  const today = todayStr(), d0 = ser[0].d, span = Math.max(30, dayDiff(d0, today));
  const vmin = 90, vmax = Math.max(240, st.bench + 15);
  const X = d => 4 + dayDiff(d0, d) * 288 / span, Y = v => 170 - (v - vmin) * 160 / (vmax - vmin);
  let h = `<svg role="img" aria-label="Estimated bench max over time, best ${st.bench} pounds, with rank bands up to S at 225" width="100%" viewBox="0 0 330 192" style="display:block">`;
  RANKS.forEach(([l, min], k) => {
    const top = k < RANKS.length - 1 ? Y(RANKS[k + 1][1]) : 10, bot = Y(Math.max(min, vmin));
    h += `<rect x="0" y="${top.toFixed(1)}" width="296" height="${(bot - top).toFixed(1)}" fill="${l === "S" ? "#c4502f" : "#141618"}" fill-opacity="${l === "S" ? 0.16 : k % 2 ? 0.035 : 0.07}"></rect>`;
    h += `<text x="302" y="${((top + bot) / 2 + 3).toFixed(1)}" font-family="JetBrains Mono, monospace" font-size="8.5" fill="${l === "S" ? "#8c2a20" : "#4d5258"}" ${l === "S" ? 'font-weight="700"' : ""}>${l}${min ? " " + min : ""}</text>`;
  });
  h += `<line x1="0" y1="${Y(225).toFixed(1)}" x2="296" y2="${Y(225).toFixed(1)}" stroke="#c4502f" stroke-width="1.2"></line>`;
  const months = []; for (let d = d0.slice(0, 8) + "01"; d <= today; d = addDays(d, 32).slice(0, 8) + "01") if (d >= d0) months.push(d);
  const step = Math.max(1, Math.ceil(months.length / 5));
  months.forEach((m, i) => { if (i % step === 0) h += `<text x="${X(m).toFixed(1)}" y="186" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#4d5258">${gDate(m).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }).toUpperCase()}</text>`; });
  h += `<polyline fill="none" stroke="#141618" stroke-width="1.6" points="${ser.map(p => X(p.d).toFixed(1) + "," + Y(p.v).toFixed(1)).join(" ")}"></polyline>`;
  const top = Math.max(...ser.map(p => p.v));
  ser.forEach(p => { h += `<circle cx="${X(p.d).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${p.v === top ? 3.5 : 2}" fill="${p.v === top ? "#c4502f" : "#141618"}"></circle>`; });
  return h + `</svg>`;
}
function bigLifts(st) {
  const hist = allHistory();
  const rows = [{ name: "Bench", src: st.benchSet ? "counts for Rank · " + st.benchSet.n : "counts for Rank", vals: st.benchSeries.map(p => p.v), best: st.bench ? st.bench + " lb" : "none yet" }];
  // Block 4 and Block 5 versions of each lift pooled; the variant with the most history wins the row.
  [[["squat_b", "b5_fsquat", "b5_bsquat"], "Squat"], [["hinge", "b5_dead"], "Deadlift"], [["btnpress", "b5_pushpress", "b5_dbpress"], "Overhead press"], [["pullups", "b5_latwide"], "Pull-ups"]].forEach(([keys, label]) => {
    const exs = DAYS.concat(B4_DAYS).flatMap(d => d.exercises).filter(e => keys.includes(e.key)); if (!exs.length) return;
    const seenV = new Set(), variants = [];
    exs.forEach(ex => [{ name: ex.name, implement: ex.implement }].concat(ex.alts.map(a => ({ name: a.name, implement: a.implement }))).forEach(v => { if (!seenV.has(v.name)) { seenV.add(v.name); variants.push(v); } }));
    let pick = null;
    variants.forEach(v => {
      const vals = [];
      hist.forEach(h => { if (h.deload) return; h.e.forEach(x => {
        if (x.n !== v.name) return;
        let top = 0; x.s.forEach(t => { const val = v.implement === "bw" ? t.r : v.implement === "pin" ? (t.w || 0) : e1rm(t.w, t.r); if (val > top) top = val; });
        if (top) vals.push(top);
      }); });
      if (!pick || vals.length > pick.vals.length) pick = { v, vals };
    });
    const bw = pick.v.implement === "bw", pin = pick.v.implement === "pin", b = pick.vals.length ? Math.max(...pick.vals) : null;
    rows.push({ name: label, src: pick.vals.length ? pick.v.name + (bw ? " · best set" : pin ? " · top pin" : " · est. max") : "no sets yet",
      vals: pick.vals, best: b == null ? "—" : bw ? b + " reps" : pin ? "pin " + b : Math.round(b) + " lb" });
  });
  return rows;
}
function gridHTML(st) {
  const today = todayStr(), thisWk = weekKey(today), byDate = {};
  st.ledger.forEach(x => { if (x.live) return; const k = x.sess && (x.sess.flex || isCoachSess(x.sess)) ? "bb" : "on"; if (byDate[x.d] !== "on") byDate[x.d] = k; });
  st.recDays.forEach(d => { if (!byDate[d]) byDate[d] = "rec"; });
  const sym = { done: "✓", saved: "↺", mulligan: "◇", pending: "…" };
  let rows = `<div class="g-days">${["M", "T", "W", "T", "F", "S", "S"].map(d => `<span>${d}</span>`).join("")}</div>`;
  for (let i = 15; i >= 0; i--) {
    const wk = addDays(thisWk, -7 * i);
    let cells = "";
    for (let d = 0; d < 7; d++) { const day = addDays(wk, d); cells += `<span class="g-cell ${byDate[day] || (day > today ? "future" : "")}"></span>`; }
    rows += `<div class="g-row"><span class="g-lab">${fmtDay(wk)}</span>${cells}<span class="g-st">${sym[st.wkStatus[wk]] || (wk === thisWk ? "NOW" : "")}</span></div>`;
  }
  return rows + `<div class="g-legend"><span><i class="g-cell on"></i>SESSION</span><span><i class="g-cell bb"></i>BARBARA</span><span><i class="g-cell rec"></i>REST DAY</span><span>✓ 3+ · ↺ MADE UP · ◇ MULLIGAN</span></div>`;
}
function titlesHTML(st) {
  const eq = equippedTitle(st);
  return TITLES.map(([id, name, how]) => {
    const on = st.earned[id], wearing = eq && eq[0] === id;
    return `<button type="button" class="title-row ${on ? "" : "locked"}" data-title="${id}" ${on ? "" : "disabled"}><span class="tr-t"><b>${name}</b><small>${how}</small></span><span class="tr-s">${wearing ? "WEARING" : on ? "WEAR" : "LOCKED"}</span></button>`;
  }).join("");
}
function renderCareerLists() {
  const hist = allHistory(), fin = hist.filter(x => x.fin !== false), prT = prTable();
  const names = []; DAYS.forEach(d => d.exercises.forEach(ex => names.push(variantOf(ex).name)));
  const shown = new Set(); let prHtml = "";
  names.concat(Object.keys(prT)).forEach(n => {
    if (shown.has(n) || !prT[n]) return; shown.add(n);
    const p = prT[n];
    prHtml += `<div class="pr-row"><span class="pr-name">${n}</span><span class="pr-val">${p.w ? p.w + " lb × " + p.r : p.r + " reps"}</span><span class="pr-date">${p.date}</span></div>`;
  });
  document.getElementById("pr-list").innerHTML = prHtml || '<div style="font-size:12px;color:var(--ink-dim);">No PRs yet. Rude.</div>';
  const sorted = fin.slice().reverse();
  document.getElementById("history-list").innerHTML = sorted.slice(0, 80).map((sess, hi) => `
    <div class="hist-item" data-hi="${hi}">
      <div class="hi-top"><span class="hi-label">${sess.l || "Session"}</span><span class="hi-block">${sess.b}</span></div>
      <div class="hi-date">${sess.d}${sess.deload ? " · deload" : ""}</div>
      <div class="hi-tags">${sess.e.map(ex2 => `<span class="hi-tag">${shortName(ex2.n)} ${ex2.s[0] && ex2.s[0].w ? ex2.s[0].w + "×" : ""}${ex2.s.map(x => x.r).join("/")}</span>`).join("")}</div>
      <div class="hi-detail" id="hi-detail-${hi}"></div>
    </div>`).join("");
  document.querySelectorAll(".hist-item").forEach(item => item.addEventListener("click", () => {
    const hi = parseInt(item.dataset.hi), det = document.getElementById(`hi-detail-${hi}`), isOpen = det.classList.contains("open");
    document.querySelectorAll(".hi-detail").forEach(d => { d.classList.remove("open"); d.innerHTML = ""; });
    if (isOpen) return;
    det.innerHTML = sorted[hi].e.map(ex2 => `<div class="hd-ex"><div class="hd-name">${ex2.n}</div><div class="hd-sets">${ex2.s.map((st, si) =>
      `<div class="hd-set"><span class="hd-sno">${si + 1}</span>${st.w ? `<span class="hd-w">${st.w} lb</span>` : ""}<span class="hd-r">×${st.r}</span>${st.rpe != null ? `<span class="hd-rpe">@${st.rpe}</span>` : ""}</div>`).join("")}</div></div>`).join("");
    det.classList.add("open");
  }));
  return Object.keys(prT).length;
}
function renderProgress() {
  const st = gameState(), t = equippedTitle(st), nEarned = TITLES.filter(x => st.earned[x[0]]).length, nx = st.rank.next;
  document.getElementById("prog-sub").textContent = `${fmt(st.sessions)} SESSIONS · ${fmt(st.sets)} SETS · SINCE APR 2026`;
  const stat = (k, v, how, isNew) => `<div><div class="rs-top"><b>${k}</b><span>${fmt(v)}</span></div><div class="rs-how ${isNew ? "glow" : ""}">${how}</div></div>`;
  document.getElementById("rec-card").innerHTML = `<div class="memo rec">
    <div class="rec-top"><span class="rec-name">${PLAYER}</span><span class="rec-title">TITLE · ${t ? t[1] : "none yet"} (${nEarned} of ${TITLES.length})</span></div>
    <div class="rec-mid">
      <div class="rec-lv"><div class="rl"><span class="k">LEVEL</span><span class="n">${st.level}</span></div>${xpBar(st.into / st.need * 100)}<span class="gs-sub">${fmt(st.into)} / ${fmt(st.need)} XP to Lv ${st.level + 1}</span></div>
      <div class="rec-rank"><span class="k">RANK</span><span class="n">${st.rank.letter}</span><span class="gs-sub glow">${nx ? (nx[1] - st.bench) + " lb to " + nx[0] : "top rank"}</span></div>
    </div>
    <div class="rec-icons"><span>${ICON_FLAME}STREAK ${st.streak} WK</span><span>${ICON_MULL}MULLIGANS ${st.mull} / 2</span><span>BEST ${st.bestStreak} WK</span></div>
    <div class="rec-stats">
      ${stat("STR", st.stats.STR, "numbers beaten + 3 per PR")}
      ${stat("VIT", st.stats.VIT, "sessions + full weeks")}
      ${stat("AGI", st.stats.AGI, "StairMaster + run minutes ÷ 10", st.stats.AGI === 0)}
      ${stat("FORM", st.stats.FORM, "clean sweeps, warm-ups, cool-downs", st.stats.FORM === 0)}
    </div>
  </div>`;
  document.getElementById("road-card").innerHTML = `<div class="card-head"><span class="label">ROAD TO 225</span><span class="g-note">${st.bench ? `best est. <b>${st.bench}</b> · ${Math.max(0, 225 - st.bench)} to go` : ""}</span></div>
    ${roadSVG(st)}<div class="g-note" style="margin-top:6px;">Smith bench counts at 90%. Barbara's barbell sets count 1:1.</div>`;
  document.getElementById("lifts-card").innerHTML = `<div class="card-head"><span class="label">BIG LIFTS</span><span class="label">BEST</span></div>` +
    bigLifts(st).map(l => `<div class="lift-row"><span class="ln-name"><b>${l.name}</b><span>${l.src}</span></span>${sparkSVG(l.vals)}<span class="ln-best">${l.best}</span></div>`).join("");
  document.getElementById("grid-card").innerHTML = `<div class="card-head"><span class="label">SHOWING UP · 16 WEEKS</span><span class="label">3+</span></div>${gridHTML(st)}`;
  const recent = st.ledger.filter(x => !x.live).slice(-3).reverse();
  document.getElementById("recent-card").innerHTML = `<div class="card-head"><span class="label">RECENT</span></div>` +
    (recent.map(x => `<div class="recent-row"><span><b>${fmtDay(x.d)}</b> · ${x.label}</span><span>${x.sets} sets · +${fmt(x.total)} XP</span></div>`).join("") || `<div class="g-note">Nothing yet.</div>`);
  const nLifts = renderCareerLists();
  document.getElementById("titles-list").innerHTML = titlesHTML(st);
  document.querySelectorAll("#titles-list [data-title]").forEach(b => b.addEventListener("click", () => { D.game.title = b.dataset.title; save(); renderProgress(); }));
  const labels = { log: "FULL LOG", prs: `ALL LIFTS · ${nLifts}`, titles: `TITLES · ${nEarned}/${TITLES.length}` };
  document.querySelectorAll(".rec-tabs button").forEach(b => {
    b.textContent = labels[b.dataset.sub];
    if (b.dataset.wired) return; b.dataset.wired = "1";
    b.addEventListener("click", () => {
      const el = document.getElementById("sub-" + b.dataset.sub), open = !el.classList.contains("open");
      document.querySelectorAll(".sub-panel").forEach(p => p.classList.remove("open"));
      document.querySelectorAll(".rec-tabs button").forEach(x => x.classList.remove("on"));
      if (open) { el.classList.add("open"); b.classList.add("on"); }
    });
  });
  const sb = document.getElementById("smith-bar"); if (sb) sb.value = D.prefs.smithBar || 25;
  const sk = document.getElementById("sky-mode"); if (sk) sk.value = D.prefs.sky || "on";
}

/* ================================================================
   WIRE UP
   ================================================================ */
function wireUp() {
  document.querySelectorAll(".tabbar button").forEach(b => {
    b.addEventListener("click", () => {
      const tab = b.dataset.tab;
      if (tab === "home") { showScreen("home"); renderHome(); }
      else if (tab === "today") {
        // resume active, else open the first unfinished day this week
        if (active && D.sessions[active] && !D.sessions[active].finishedAt) { showScreen("focus"); renderFocus(); return; }
        const days = activeDays();
        if (isTrainerMode()) {
          // Trainer: always day 0 (single full-body day)
          openSession(0);
        } else {
          openSession(nextDayIdx());
        }
      }
      else if (tab === "progress") { showScreen("progress"); renderProgress(); }
    });
  });

  document.getElementById("rt-add").addEventListener("click", () => { if (restEnd) restEnd += 30000; });
  document.getElementById("rt-stop").addEventListener("click", stopRest);

  document.getElementById("bw-save").addEventListener("click", () => {
    const inp = document.getElementById("bw-input");
    const w = parseFloat(inp.value);
    if (!w || w < 60 || w > 500) return;
    const existing = D.body.find(x => x.d === todayStr());
    if (existing) existing.w = w; else D.body.push({ d: todayStr(), w });
    inp.value = ""; save(); renderBodyweight();
  });

  document.getElementById("smith-bar").addEventListener("change", e => { D.prefs.smithBar = parseInt(e.target.value); save(); });
  document.getElementById("sky-mode").addEventListener("change", e => { D.prefs.sky = e.target.value; save(); sky.refresh(); });

  document.getElementById("btn-export").addEventListener("click", doExport);
  document.getElementById("btn-import").addEventListener("click", () => document.getElementById("import-file").click());
  document.getElementById("import-file").addEventListener("change", e => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = ev => { try { handleImport(JSON.parse(ev.target.result)); } catch (err) { alert("Import failed: " + err.message); } };
    r.readAsText(f);
    e.target.value = "";
  });
  document.getElementById("btn-reset").addEventListener("click", () => {
    if (!confirm("Reset ALL app data, Block 4 and 5 sessions included? Career history (Blocks 1-3) stays; it's baked in. Export first.")) return;
    localStorage.removeItem(LS_KEY);
    location.reload();
  });
  document.getElementById("btn-report").addEventListener("click", renderReport);
}

// Keep warmth in sync whenever we save (cheap hook)
const _origSave = save;
save = function () { _origSave(); updateWarmth(); };

/* iOS keyboard (Nov 2026). With the keyboard up, the fixed tab bar and rest timer floated up over
   the set being typed and Safari scrolled around them. While a field has focus: tab bar hides,
   the rest timer moves to the top of what's visible, and the row lands in the middle of the screen. */
function wireKeyboard() {
  const root = document.documentElement, vv = window.visualViewport;
  const isField = el => !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !/^(checkbox|radio|button|file|range)$/i.test(el.type || "");
  const syncTop = () => { if (vv) root.style.setProperty("--vv-top", Math.max(0, Math.round(vv.offsetTop)) + "px"); };
  let t = null;
  document.addEventListener("focusin", e => {
    if (!isField(e.target)) return;
    root.classList.add("kb-open"); syncTop();
    clearTimeout(t);
    t = setTimeout(() => {
      syncTop();
      const row = (e.target.closest && e.target.closest(".set-row, .phase-row, .bb-field, .bw-log, .bb-custom")) || e.target;
      try { row.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (x) {}
    }, 350);
  });
  document.addEventListener("focusout", () => {
    setTimeout(() => { if (!isField(document.activeElement)) { root.classList.remove("kb-open"); clearTimeout(t); } }, 80);
  });
  if (vv) { vv.addEventListener("resize", syncTop); vv.addEventListener("scroll", syncTop); }
}

function init() {
  load();
  wireUp();
  wireKeyboard();
  sky.init();
  updateWarmth();
  renderHome();
  try { if (!D.game.awakened) showAwakening(gameState()); } catch (e) { console.error(e); }
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}
init();
