// Telling look-alike injuries apart: extra clues the finder reads from what people write,
// how each clue pushes a condition up or down, and short question sets shown when two
// look-alikes come out close.
window.MTM_DIFF = (function () {
  // clues read from the description
  const P = {
    fastswell: /swell(ed|ing|s)?( up)? (straight away|right away|immediately|instantly|quickly|fast|within (an|one|1|a couple of|2|two|a few) hours?|in minutes)|ballooned|blew up|immediate(ly)? swell/,
    lateswell: /(next|following) (day|morning)|overnight|swell(ed|ing|s)?( up)? (later|slowly|gradually|over (the )?(day|night|next day|\d+ hours))|later that (day|night)|the day after/,
    playedon: /(kept|continued|carried on|finished|still) (playing|the game|the match|training|running)|played (on|through|the rest)|finish(ed)? the (game|match)|after the (game|match)/,
    stopped: /(had to|have to) (stop|come off|leave)|(couldn'?t|could not|unable to) (continue|keep playing|carry on|finish)|carried off|stretcher|subbed off|helped off/,
    jointline: /joint ?line|(inside|inner|outside|outer|side) (edge|line) of (the|my) (knee|joint)|along the (inside|outside|side|edge) of (the|my) knee|edge of the joint/,
    deepbend: /deep (bend|squat|knee bend)|squatting|crouch|bend(ing)? (it|my knee|the knee) (fully|all the way)|fully bend|cross.?legged/,
    blocked: /(can'?t|cannot|couldn'?t|could not|unable to) (fully )?(straighten|extend)|won'?t (straighten|go straight)|stuck bent|locked (up|bent)/,
    kneecapout: /knee ?cap (moved|shifted|went out|popped|slipped|came out)|knee ?cap (was )?(out|to the side)|popped back in/,
    belowcap: /below (the|my) (knee ?cap|patella)|under (the|my) knee ?cap|patellar tendon|tendon below/,
    aroundcap: /(around|behind) (the|my) knee ?cap/,
    moviesign: /sitting (for )?(a while|long)|movies?\b|cinema|long (drive|flight)|after sitting/,
    rolledin: /rolled (it|my ankle|over)|went over (on )?(it|my ankle)|turned (it|my ankle) (in|under)|inversion/,
    turnedout: /(foot|ankle) (twisted|turned|rotated|went) out(ward)?|external(ly)? rotat/,
    aboveankle: /above (the|my) ankle|between the (two )?(shin |leg )?bones/,
    fourstep: /(couldn'?t|can'?t|could not|cannot|unable to) (take|walk) (4|four|a few) steps/,
    bonespot: /(tender|sore|hurts|pain) (on|over) the bone|ankle bone (is )?(tender|sore)|press(ing)? on the bone/,
    pinpoint: /(one|a|single|small|exact) (spot|point)|pinpoint|point to it/,
    spread: /(along|all down|whole length of|length of) (the|my) shin|spread out|(large|big|long) area/,
    restpain: /(hurts|pain|aches?) (at rest|when resting|at night|even (when|while) resting)|night pain/,
    passive: /(someone|physio|doctor|they) (else )?(moves|lifts|tries to (move|lift))|even when (someone|they|i) (help|helps|move)|lost (all )?movement|frozen/,
    arc: /painful arc|(half|part) way up|halfway (up|through)/,
    backfirst: /(started|came|comes) from (my )?(lower )?back|(with|and) (my )?(lower )?back pain|back pain (first|too|as well)/,
    hitout: /(hit|kicked|tackled|blow|knock(ed)?|struck) (on |to |from )?(the )?(outside|outer side|side) of (my|the) knee|from the (outside|side) (of|into) (my|the) knee/,
    legdown: /(down|into) (my|the) (leg|calf|foot|shin)|below (the|my) knee/,
    sprintpop: /(while|when) sprint|mid.?sprint|(felt|heard) a (pop|ping|tear) in (the back of )?(my )?(thigh|leg)/,
  };
  // how clues and answers move each condition: extra signs (pt) and signs against it (anti: token → penalty)
  const ADJ = {
    'acl-tear': { pt: ['fastswell', 'stopped'], anti: { lateswell: 4, playedon: 4, jointline: 3, deepbend: 1.5, blocked: 1.5, littleswell: 2, nopop: 3, nogive: 3.5, kneecapout: 4 } },
    'meniscus-tear': { pt: ['lateswell', 'playedon', 'jointline', 'deepbend', 'blocked'], anti: { fastswell: 2, stopped: 1, nolock: 2, kneecapout: 4, hit: 1.5, hitout: 3, mclline: 2.5 } },
    'mcl-sprain': { pt: ['mclline', 'valgus', 'hitout'], anti: { lock: 2.5, blocked: 2.5, deepbend: 1, jointline: 1.5, novalgus: 3 } },
    'patellar-dislocation-instability': { pt: ['kneecapout', 'capedge'], anti: { nokneecap: 6 } },
    'patellofemoral-pain-syndrome': { pt: ['aroundcap', 'moviesign'], anti: { belowcap: 3, nomovie: 1.5 } },
    'patellar-tendinopathy-jumper-s-knee': { pt: ['belowcap'], anti: { aroundcap: 1.5, moviesign: 2, nowarm: 1.5 } },
    'lateral-ankle-sprain': { pt: ['rolledin', 'anklebelow'], anti: { turnedout: 3, aboveankle: 3, squeeze: 3 } },
    'high-ankle-sprain-syndesmosis-injury': { pt: ['turnedout', 'aboveankle', 'squeeze'], anti: { rolledin: 1.5, anklebelow: 1.5, nosqueeze: 3 } },
    'ankle-fracture': { pt: ['fourstep', 'bonespot'], anti: { walkedok: 4, softspot: 3, nodeform: 1 } },
    'medial-tibial-stress-syndrome-shin-splints': { pt: ['spread'], anti: { pinpoint: 3, restpain: 3, hop: 2 } },
    'tibial-stress-fracture': { pt: ['pinpoint', 'restpain'], anti: { spread: 3, norest: 2, hopok: 2 } },
    'frozen-shoulder-adhesive-capsulitis': { pt: ['passive', 'cantrotate'], anti: { arc: 3, fullpassive: 5 } },
    'rotator-cuff-related-shoulder-pain': { pt: ['arc', 'fullpassive'], anti: { passive: 3, noarc: 2 } },
    'hamstring-strain': { pt: ['sprintpop'], anti: { backfirst: 3, numb: 2 } },
    'lumbar-disc-herniation-with-sciatica': { pt: ['backfirst', 'legdown'], anti: { sprintpop: 3, nonumb: 2.5 } },
    'lcl-posterolateral-corner-injury': { pt: [], anti: { hitout: 4 } },
    'rotator-cuff-tear': { pt: [], anti: { passive: 3, cantrotate: 1.5 } },
    'non-specific-low-back-pain': { pt: [], anti: { numb: 2.5, legdown: 2 } },
  };
  // question sets for look-alike pairs: [question, [[answer, token], ...]] and a side-by-side table
  const PAIRS = [
    { a: 'acl-tear', b: 'meniscus-tear', title: 'ACL tear or meniscus tear?',
      intro: 'Both often happen when you twist on a planted foot, and they can happen together. These answers usually tell them apart.',
      qs: [
        ['When did it swell?', [['Within 1 to 2 hours', 'fastswell'], ['Slowly, over the next day', 'lateswell'], ['Hardly at all', 'littleswell']]],
        ['Right after, could you keep playing or walking on it?', [['No, I had to stop', 'stopped'], ['Yes, I carried on', 'playedon']]],
        ['Did you hear or feel a pop?', [['Yes', 'pop'], ['No', 'nopop']]],
        ['Does the knee give way or feel loose when you turn?', [['Yes', 'giveway'], ['No', 'nogive']]],
        ['Does it catch, lock or refuse to straighten?', [['Yes', 'lock'], ['No', 'nolock']]],
        ['Where does it hurt most?', [['Along the inside or outside edge of the joint', 'jointline'], ['Deep inside, hard to point to', 'deep']]],
      ],
      rows: [
        ['How it happens', 'Pivoting, cutting or landing, often with a pop', 'Twisting on a bent knee with the foot planted'],
        ['Swelling', 'Fast, within a few hours (bleeding into the joint)', 'Slower, building over 6 to 24 hours'],
        ['Right after', 'Usually can\'t carry on', 'Often able to keep playing'],
        ['Main problem later', 'Knee gives way when turning', 'Catching, locking, pain on the joint line'],
        ['Hurts most with', 'Changing direction', 'Deep squats, twisting, kneeling'],
        ['Tests a clinician uses', 'Lachman test, pivot shift', 'Joint line tenderness, McMurray, Thessaly'],
      ] },
    { a: 'mcl-sprain', b: 'meniscus-tear', title: 'MCL sprain or meniscus tear?',
      intro: 'Both hurt on the inner knee. How it happened and the exact sore spot are the biggest clues.',
      qs: [
        ['How did it happen?', [['A hit or push to the outside of the knee', 'hit'], ['Twisting with my foot planted', 'twist']]],
        ['Where exactly is it sore?', [['Along the inner side, a bit above or below the joint', 'mclline'], ['Right on the joint line', 'jointline']]],
        ['Does it catch or lock?', [['Yes', 'lock'], ['No', 'nolock']]],
        ['Does it hurt when the knee is pushed inward from the side?', [['Yes', 'valgus'], ['Not really', 'novalgus']]],
      ],
      rows: [
        ['How it happens', 'Blow to the outer knee, or the knee caving in', 'Twisting on a bent, weight-bearing knee'],
        ['Sore spot', 'Inner side along the ligament, often above the joint', 'On the joint line itself'],
        ['Catching or locking', 'Rare', 'Common'],
        ['Tests a clinician uses', 'Valgus stress test', 'McMurray, Thessaly, joint line tenderness'],
      ] },
    { a: 'acl-tear', b: 'patellar-dislocation-instability', title: 'ACL tear or kneecap dislocation?',
      intro: 'Both can feel like the knee "went out". What actually moved is the key difference.',
      qs: [
        ['Did the kneecap look out of place or shift to the side?', [['Yes', 'kneecapout'], ['No', 'nokneecap']]],
        ['Where is the pain?', [['Inner edge of the kneecap', 'capedge'], ['Deep inside the knee', 'deep']]],
        ['Since then, does the knee buckle when you turn?', [['Yes', 'giveway'], ['No', 'nogive']]],
      ],
      rows: [
        ['What moved', 'The shin slides under the thigh', 'The kneecap slides out to the side'],
        ['How it looks', 'Normal shape, swells quickly', 'Kneecap off to the side (often pops back in)'],
        ['Pain', 'Deep in the knee', 'Inner edge of the kneecap'],
        ['Tests a clinician uses', 'Lachman test', 'Apprehension test'],
      ] },
    { a: 'patellofemoral-pain-syndrome', b: 'patellar-tendinopathy-jumper-s-knee', title: 'Kneecap pain or jumper\'s knee?',
      intro: 'Both are front-of-knee pain from load. Where it hurts and what sets it off separate them.',
      qs: [
        ['Where does it hurt?', [['Around or behind the kneecap', 'aroundcap'], ['A spot just below the kneecap', 'belowcap']]],
        ['Does sitting a long time with bent knees make it ache?', [['Yes', 'moviesign'], ['No', 'nomovie']]],
        ['What happens as you warm up?', [['Eases once warm, sore afterwards', 'warmup'], ['Stays the same or gets worse', 'nowarm']]],
        ['What sets it off most?', [['Stairs, squats, sitting', 'stairs'], ['Jumping and landing', 'jump']]],
      ],
      rows: [
        ['Sore spot', 'Around or behind the kneecap, hard to pinpoint', 'Pinpoint, on the tendon just below the kneecap'],
        ['Worse with', 'Stairs (especially down), squats, long sitting', 'Jumping, landing, explosive moves'],
        ['Warming up', 'Little change', 'Often eases once warm, sore after or next day'],
        ['Typical person', 'Runners, teens, recent jump in training', 'Volleyball and basketball players'],
      ] },
    { a: 'lateral-ankle-sprain', b: 'high-ankle-sprain-syndesmosis-injury', title: 'Ankle sprain or high ankle sprain?',
      intro: 'A high ankle sprain injures the ligaments joining the two shin bones and usually takes longer to heal.',
      qs: [
        ['How did the foot move?', [['Rolled in, sole facing inward', 'rolledin'], ['Foot twisted outward', 'turnedout']]],
        ['Where is the pain?', [['Outside of the ankle, below the bone', 'anklebelow'], ['Front of the ankle and up between the shin bones', 'aboveankle']]],
        ['Does squeezing the shin bones together at mid-calf hurt down at the ankle?', [['Yes', 'squeeze'], ['No', 'nosqueeze']]],
      ],
      rows: [
        ['How it happens', 'Rolling the ankle inward', 'Foot forced outward while planted'],
        ['Pain', 'Front and outside, just below the ankle bone', 'Above the ankle, at the front, between the shin bones'],
        ['Tests a clinician uses', 'Anterior drawer, talar tilt', 'Squeeze test, external rotation test'],
        ['Recovery', 'Usually a few weeks', 'Often twice as long or more'],
      ] },
    { a: 'lateral-ankle-sprain', b: 'ankle-fracture', title: 'Sprain or broken ankle?',
      intro: 'Clinicians use the Ottawa ankle rules to decide who needs an X-ray. These questions follow them.',
      qs: [
        ['Right after, and now, can you take 4 steps on it, even limping?', [['Yes', 'walkedok'], ['No', 'fourstep']]],
        ['Does pressing on the back edge or tip of either ankle bone hurt?', [['Yes, on the bone', 'bonespot'], ['No, only the soft parts', 'softspot']]],
        ['Does the ankle look out of shape?', [['Yes', 'deform'], ['No', 'nodeform']]],
      ],
      rows: [
        ['Walking', 'Can usually take 4 steps, even limping', 'Often can\'t take 4 steps'],
        ['Tender spot', 'Soft tissue in front of or below the ankle bone', 'On the bone itself (back edge or tip)'],
        ['Shape', 'Swollen but normal shape', 'Can look deformed'],
        ['Next step', 'Protect, then rehab', 'Get an X-ray'],
      ],
      note: 'If you can\'t take 4 steps or the bone itself is tender (including the bump on the outer midfoot), get an X-ray.' },
    { a: 'medial-tibial-stress-syndrome-shin-splints', b: 'tibial-stress-fracture', title: 'Shin splints or stress fracture?',
      intro: 'Both come from running load. A stress fracture is a small crack in the bone and needs rest from running.',
      qs: [
        ['How big is the sore area?', [['A long stretch along the inner shin', 'spread'], ['One small spot I can point to', 'pinpoint']]],
        ['Does it hurt at rest or at night?', [['Yes', 'restpain'], ['No, only when running', 'norest']]],
        ['Can you hop 10 times on that leg without sharp pain?', [['Yes', 'hopok'], ['No, it hurts at one spot', 'hop']]],
      ],
      rows: [
        ['Sore area', 'Spread along the lower inner shin', 'One spot, usually smaller than 5 cm'],
        ['Pattern', 'Hurts early in a run, can ease', 'Gets worse with running, then at rest or night'],
        ['Hopping', 'Usually bearable', 'Sharp pain at the spot'],
        ['Next step', 'Adjust training load', 'Stop running and get it imaged'],
      ] },
    { a: 'rotator-cuff-related-shoulder-pain', b: 'frozen-shoulder-adhesive-capsulitis', title: 'Rotator cuff pain or frozen shoulder?',
      intro: 'The big question is whether the shoulder still moves when someone else moves it for you.',
      qs: [
        ['If someone else lifts or turns your arm, does it move freely?', [['Yes, it moves when helped', 'fullpassive'], ['No, it\'s blocked even when helped', 'passive']]],
        ['Is turning the arm outward (like opening a door) very limited?', [['Yes', 'cantrotate'], ['No', 'canrotate']]],
        ['Is there a painful part partway through lifting the arm?', [['Yes, a painful arc', 'arc'], ['No, it just stops', 'noarc']]],
      ],
      rows: [
        ['Movement', 'Full when someone helps', 'Stiff in every direction, even when helped'],
        ['Most lost', 'Lifting overhead hurts', 'Turning outward is lost first'],
        ['Pattern', 'Painful arc while lifting', 'Freezing, frozen, then thawing over months'],
        ['Typical person', 'Overhead workers and athletes, 40+', 'Ages 40 to 60, more common with diabetes'],
      ] },
    { a: 'hamstring-strain', b: 'lumbar-disc-herniation-with-sciatica', title: 'Hamstring strain or sciatica?',
      intro: 'Back-of-thigh pain can be the muscle itself or a nerve irritated in the lower back.',
      qs: [
        ['How did it start?', [['Sudden sharp pain while sprinting or kicking', 'sprintpop'], ['Came with or after back pain', 'backfirst']]],
        ['Any tingling or numbness down the leg?', [['Yes', 'numb'], ['No', 'nonumb']]],
        ['Is there bruising on the back of the thigh?', [['Yes', 'bruise'], ['No', 'nobruise']]],
      ],
      rows: [
        ['Start', 'Sudden, during a sprint or kick', 'Often back pain first, or after bending or lifting'],
        ['Feels like', 'Sharp, in the muscle', 'Shooting or burning, can go below the knee'],
        ['Nerve signs', 'None', 'Tingling, numbness, weakness'],
        ['Tests a clinician uses', 'Pain when contracting and stretching the muscle', 'Straight leg raise, slump test'],
      ] },
  ];
  const css = `.diff{border:1px solid #31456D;border-radius:10px;padding:18px 18px 14px;margin:0 0 22px;background:rgba(255,255,255,.03)}
.diff h3{font-family:var(--serif);font-weight:400;font-size:1.35rem;margin:0 0 6px;color:#fff}
.diff>p{margin:0 0 12px;color:#B4BFD3;font-size:.92rem;line-height:1.5}
.diff-q{margin:0 0 12px}.diff-q>p{margin:0 0 7px;font-size:.95rem;color:#E8EDF5}
.diff-opts{display:flex;flex-wrap:wrap;gap:8px}.diff-opts .chip{font-size:.88rem;padding:.5em .95em}
.diff details{margin-top:6px}.diff summary{cursor:pointer;color:var(--pist);font-size:.92rem;padding:6px 0}
.diff table{width:100%;border-collapse:collapse;font-size:.85rem;margin-top:6px}
.diff th,.diff td{text-align:left;vertical-align:top;padding:7px 8px;border-top:1px solid #31456D;color:#D5DCE8;line-height:1.4}
.diff th{color:#fff;font-weight:600}.diff td:first-child{color:#B4BFD3;width:26%}
.diff .diff-note{margin:10px 0 0;font-size:.82rem;color:#B4BFD3}
@media (max-width:560px){.diff table{font-size:.8rem}.diff th,.diff td{padding:6px 5px}}`;
  return {
    css, PAIRS,
    // where a blow landed is not where it hurts, so drop it before reading pain spots
    clean(text) { return text.replace(new RegExp(P.hitout.source, 'gi'), 'hit the knee'); },
    read(text) { const t = text.toLowerCase().replace(/[’']/g, "'"), out = []; for (const [k, re] of Object.entries(P)) if (re.test(t)) out.push(k); return out; },
    prep(C) { for (const c of C) { const a = ADJ[c.id]; if (!a) continue; c.pt = [...(c.pt || []), ...a.pt.filter(p => !(c.pt || []).includes(p))]; c.ptSet = new Set(c.pt); c.anti = a.anti; } },
  };
})();
