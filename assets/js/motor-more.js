/* Motor control page, part 2: chapters from the wider field (beyond the EPHE 380 notes) */
(function () {
  const ch = (n, id, title, one, body, checks) => `<article class="mc-ch mc-more" id="${id}"><div class="wrap mc-grid">
  <header><span class="mc-n">${n}</span><h2>${title}</h2><p class="mc-one">${one}</p></header>
  <div class="mc-txt">${body}</div>
  <aside class="mc-check"><h4>Check yourself</h4>${checks.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</aside></div></article>`;
  const two = (items) => `<div class="mc-two">${items.map(([b, p]) => `<div><b>${b}</b><p>${p}</p></div>`).join('')}</div>`;
  const three = (items) => `<div class="mc-three">${items.map(([b, p, c]) => `<div style="--c:${c}"><b>${b}</b><p>${p}</p></div>`).join('')}</div>`;
  const table = (head, rows) => `<div class="mc-table-wrap"><table class="mc-table"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  const CH = [
    ch('13', 'ch-theories', 'Theories of motor control', 'Seven big ideas about how the nervous system organises movement, and what each gets right.', `
      <p>No single theory explains all movement. Each was a response to the limits of the one before it, and modern motor control borrows from several.</p>
      ${table(['Theory', 'Core idea', 'Where it falls short'], [
        ['Reflex (Sherrington)', 'Movement is built from chains of reflexes triggered by sensory input.', 'Cannot explain movement without feedback, fast sequences, or new movements.'],
        ['Hierarchical', 'Higher centres command lower ones in a top-down chain.', 'Lower levels (spinal cord) can act on their own; control is shared, not strictly top-down.'],
        ['Motor programs', 'Stored plans run a movement without needing feedback. A generalised motor program keeps the relative timing and sequence, while speed, force and size can be scaled.', 'Struggles with the endless variety of ways we can do the same task.'],
        ['Dynamical systems (Bernstein)', 'Movement self-organises from the interaction of body, task and environment. Stable patterns act like attractors; sudden shifts (walk to run) are phase transitions.', 'Hard to test; says less about the brain itself.'],
        ['Equilibrium point (Feldman)', 'The brain sets a target length–tension state for muscles; the body moves until it reaches that equilibrium.', 'Debated for fast and complex movements.'],
        ['Internal models', 'The brain predicts the outcome of a command (forward model) and works out the command for a desired outcome (inverse model). The cerebellum is a key site.', 'Models must be learned and updated constantly.'],
        ['Optimal feedback control (Todorov &amp; Jordan)', 'The brain corrects only the errors that matter for the goal and lets harmless variability go.', 'Mathematical; what is being optimised is still debated.']])}
      <h3>The degrees-of-freedom problem</h3><p>Bernstein noticed that the body has far more joints and muscles than any task needs, so there are countless ways to do the same movement. Beginners often <b>freeze</b> joints to simplify control, then gradually <b>release</b> them as skill grows. The nervous system is thought to group muscles into <b>synergies</b> that work as single units.</p>
      <h3>Motor equivalence</h3><p>You can write your name with your hand, your foot or a pen in your mouth and it still looks like your writing. The goal is stored more abstractly than any single muscle pattern.</p>`,
      [['What is a generalised motor program?', 'A stored plan for a class of movements that keeps relative timing and sequence fixed while speed, force and size are adjusted.'], ['What did Bernstein call the problem of too many joints and muscles?', 'The degrees-of-freedom problem.'], ['What does optimal feedback control predict about variability?', 'Variability that does not affect the goal is allowed; only task-relevant errors are corrected.']]),

    ch('14', 'ch-info', 'Information processing and speed', 'How quickly we react, and why moving faster costs accuracy.', `
      <p>Between a stimulus and a response, three stages happen: <b>stimulus identification</b> (what was that?), <b>response selection</b> (what should I do?) and <b>response programming</b> (organise the muscles). The time taken is the <b>reaction time</b>; the time to complete the movement is the <b>movement time</b>; together they make <b>response time</b>.</p>
      ${two([['Simple reaction time', 'One stimulus, one response: about 150–200 ms to a sound or touch, a bit slower to light.'], ['Choice reaction time', "More options means slower reactions. Hick's law: reaction time rises with the log of the number of choices."]])}
      <ul><li><b>Psychological refractory period:</b> if a second stimulus arrives very soon after the first, the response to it is delayed. This is why a head fake works.</li>
        <li><b>Anticipation:</b> experts read cues early (a server's arm, a penalty taker's hips) so they effectively react before the event.</li>
        <li><b>Attention:</b> doing two demanding tasks at once costs performance (dual-task interference). Practice makes skills more automatic and frees attention.</li></ul>
      <h3>Fitts' law: the speed–accuracy trade-off</h3><p>The time to hit a target grows with its distance and shrinks with its size: movement time = a + b × log₂(2D / W). Doubling the distance or halving the target adds about the same extra time.</p>
      <div class="mc-lab" id="lab-fitts"><h3>Lab: Fitts' law</h3><p class="mc-lab-hint">Change how far away the target is and how big it is. Watch the predicted movement time.</p>
        <div class="mc-lab-row"><div><label>Distance <output id="ftD">20 cm</output><input type="range" id="ftDist" min="4" max="60" value="20"></label><label>Target width <output id="ftW">2 cm</output><input type="range" id="ftWid" min="0.5" max="10" step="0.5" value="2"></label></div><svg viewBox="0 0 300 140" class="mc-plot" id="ftPlot" aria-label="Fitts law target"></svg></div>
        <p class="mc-lab-out" id="ftOut"></p></div>`,
      [["What does Hick's law describe?", 'Choice reaction time increases with the logarithm of the number of possible stimulus–response choices.'], ['What is the psychological refractory period?', 'The delay in responding to a second stimulus that arrives very soon after the first.'], ["According to Fitts' law, what two things set movement time?", 'Distance to the target and target width (index of difficulty = log₂(2D/W)).']]),

    ch('15', 'ch-learning', 'Motor learning', 'How practice turns clumsy attempts into skill, and how to practise so it sticks.', `
      <p>Motor learning is a relatively permanent change in the ability to perform a skill, produced by practice. You cannot see learning directly; you infer it from <b>retention</b> (can you still do it later?) and <b>transfer</b> (can you do it in a new situation?). Performance during practice can be misleading.</p>
      ${three([['Cognitive', 'Working out what to do. Lots of errors, lots of thinking, big improvements.', '#3B2752'], ['Associative', 'Refining how to do it. Fewer, smaller errors; more consistent.', '#3F63A8'], ['Autonomous', 'Automatic. Little attention needed; can do other things at once.', '#557E44']])}
      <p class="mc-link">These are Fitts and Posner's stages (1967).</p>
      <h3>How to practise</h3>
      ${table(['Choice', 'Better for performance today', 'Better for learning'], [
        ['Order of tasks', 'Blocked (AAA BBB CCC)', 'Random or mixed (ABC BCA): the contextual interference effect'],
        ['Variety', 'Constant (same distance, same speed)', 'Variable practice builds a flexible rule (schema theory)'],
        ['Spacing', 'Massed, little rest', 'Distributed, spread over days'],
        ['Feedback', 'After every attempt', 'Less often, faded over time, or only when outside a bandwidth (the guidance hypothesis)'],
        ['Attention', 'Internal focus (your arm, your knee)', 'External focus (the ball, the target, the effect of the movement)']])}
      ${two([['Knowledge of results (KR)', 'Feedback about the outcome: "the shot went 2 m long."'], ['Knowledge of performance (KP)', 'Feedback about the movement itself: "your elbow dropped."']])}
      <ul><li><b>Whole vs part practice:</b> split complex skills into parts only if the parts are fairly independent; practise tightly linked skills whole.</li><li><b>Motivation and autonomy:</b> letting learners choose some aspects of practice, and building confidence, improves learning (OPTIMAL theory).</li><li><b>Sleep</b> helps consolidate new skills.</li><li><b>Implicit learning</b> (without explicit rules) tends to hold up better under pressure.</li></ul>`,
      [['How do you know learning happened, not just good performance?', 'Retention and transfer tests after a delay.'], ['What is the contextual interference effect?', 'Random or mixed practice hurts performance during practice but improves retention and transfer compared with blocked practice.'], ['KR or KP: "your follow-through was short"?', 'Knowledge of performance (it describes the movement).']]),

    ch('16', 'ch-posture', 'Posture and balance', 'Keeping your centre of mass over your base of support, while the world moves.', `
      <p>Balance means controlling the body's <b>centre of mass</b> relative to its <b>base of support</b>. Standing still is actually constant small sway corrected by the nervous system.</p>
      ${three([['Vision', 'Where you are relative to the world.', '#3F63A8'], ['Vestibular', 'Head motion and gravity, from the inner ear.', '#2F6E8A'], ['Somatosensory', 'Pressure under the feet, joint and muscle receptors.', '#557E44']])}
      <p>The brain <b>reweights</b> these inputs depending on conditions. On firm ground with eyes open, somatosensory input dominates; on foam or in the dark, vestibular input matters more.</p>
      <h3>Balance strategies</h3>
      ${table(['Strategy', 'When', 'How'], [['Ankle', 'Small, slow sway on a firm, wide surface', 'Body moves as one unit, pivoting at the ankles'], ['Hip', 'Larger or faster pushes, narrow surfaces', 'Bending at the hips moves the centre of mass quickly'], ['Stepping or reaching', 'When the centre of mass leaves the base of support', 'Take a step or grab support to create a new base']])}
      <ul><li><b>Anticipatory postural adjustments:</b> trunk and leg muscles fire before you lift your arm, to counter the coming disturbance (feedforward).</li><li><b>Reactive adjustments:</b> responses to unexpected pushes, starting around 100 ms.</li><li><b>Ageing</b> reduces sensation, strength and reaction speed, raising fall risk; balance and strength training cut falls.</li><li><b>Tests:</b> Romberg (feet together, eyes closed), single-leg stance, Berg Balance Scale, Y-balance.</li></ul>`,
      [['Name the three sensory systems used for balance.', 'Visual, vestibular and somatosensory.'], ['Which strategy is used when standing on a narrow beam?', 'Hip strategy.'], ['What is sensory reweighting?', 'Changing how much the brain relies on each sense depending on conditions.']]),

    ch('17', 'ch-vestibular', 'The vestibular system and eye movements', 'The inner ear senses head motion so your eyes, neck and body can stay steady.', `
      ${two([['Semicircular canals', 'Three fluid-filled loops at right angles. They sense rotation (angular acceleration) of the head.'], ['Otolith organs', 'The utricle and saccule sense linear acceleration and the pull of gravity, telling you which way is up.']])}
      <p>Vestibular signals go to the vestibular nuclei in the brainstem, then to the eye muscles, the spinal cord (vestibulospinal tracts) and the cerebellum.</p>
      <h3>The vestibulo-ocular reflex (VOR)</h3><p>Turn your head while reading this and the words stay sharp: the VOR moves the eyes the opposite way at the same speed, with a delay of only about 10 ms. A faulty VOR causes blurred vision with head movement, common after concussion.</p>
      ${table(['Eye movement', 'What it does'], [['Saccades', 'Very fast jumps that point the eyes at a new target'], ['Smooth pursuit', 'Tracks a moving object, like a ball'], ['Vergence', 'Eyes turn in or out for near or far objects'], ['Optokinetic', 'Follows large moving scenes (looking out of a train)'], ['VOR', 'Keeps the image stable while the head moves']])}
      <p>Vestibular and eye-movement exercises are a core part of concussion and dizziness rehab.</p>`,
      [['What do the semicircular canals detect?', 'Rotational (angular) acceleration of the head.'], ['What does the VOR do?', 'Moves the eyes opposite to head movement to keep vision stable.'], ['Which eye movement tracks a moving ball?', 'Smooth pursuit.']]),

    ch('18', 'ch-vision', 'Vision and action', 'The visual system has a route for recognising things and a route for acting on them.', `
      ${two([['Ventral stream ("what")', 'From the visual cortex to the temporal lobe. Recognises objects, faces and colours. Supports conscious perception.'], ['Dorsal stream ("how" or "where")', 'From the visual cortex to the parietal lobe. Guides reaching, grasping and moving in real time, often without conscious awareness.']])}
      <p>Patients with damage to one stream show the split: someone with ventral damage may not recognise the shape of a slot but can still post a card into it accurately (Goodale and Milner).</p>
      <ul><li><b>Visual feedback</b> needs about 100 ms or more to correct a movement, so very fast movements run mostly on their plan.</li><li><b>Optic flow:</b> the pattern of motion across the eye tells you your speed and direction as you move.</li><li><b>Time to contact</b> can be judged from how fast an object's image grows on the retina (tau), useful for catching and hitting.</li><li><b>Quiet eye:</b> elite performers fixate on the target for longer just before the action (putting, free throws).</li></ul>`,
      [['Which visual stream guides grasping?', 'The dorsal stream.'], ['About how long does visual feedback take to change a movement?', 'Around 100 ms or more.'], ['What is the quiet eye?', 'A longer final fixation on the target just before executing a skill, linked to expert performance.']]),

    ch('19', 'ch-reach', 'Reaching, grasping and coordination', 'Hands that open to the right size before they arrive, and two arms that prefer to move together.', `
      <p>A reach has two parts that run in parallel: the <b>transport</b> of the hand towards the object and the <b>grasp</b> as the fingers open and close (Jeannerod). The hand opens wider than the object, peaking about two-thirds of the way through the reach, scaled to the object's size.</p>
      <p><b>Grip force</b> rises with load force at the same moment you lift or move an object: the nervous system predicts the load (feedforward). If an object slips, a fast reflex boosts grip within about 70 ms.</p>
      <h3>Two arms together</h3><p>Moving both hands in the same pattern (in-phase, mirror) is very stable. Moving them in opposite directions (anti-phase) becomes unstable at high speed and tends to switch into in-phase, which is a phase transition predicted by the HKB model. Learning to do different things with each hand (drumming, piano) takes practice and changes how the hemispheres talk via the corpus callosum.</p>`,
      [['What are the two components of a reach-to-grasp?', 'Transport and grasp.'], ['Why does grip force rise as you lift, not after?', 'The brain predicts the load (feedforward control).'], ['Which bimanual pattern is most stable?', 'In-phase (mirror) movement.']]),

    ch('20', 'ch-gait', 'Gait: walking and running', 'One of the most practised movements you do, controlled at every level from spinal circuits to cortex.', `
      ${table(['Phase', 'Walking', 'Running'], [['Stance', 'About 60% of the cycle', 'About 40% or less, shrinking with speed'], ['Swing', 'About 40%', 'About 60% or more'], ['Double support', 'Both feet down, about 20% of the cycle', 'None'], ['Flight', 'None', 'Both feet off the ground']])}
      <p>Stance runs from heel strike (initial contact) through loading, mid-stance and terminal stance to push-off; swing brings the leg through. The spinal pattern generators produce the rhythm (chapter 9), the brainstem starts and adapts it, the cerebellum keeps it smooth, and the cortex steers it around obstacles.</p>
      <ul><li>Walk-to-run happens at around 2 m/s, a classic phase transition.</li><li>Gait slows and shortens with age; walking speed is a strong predictor of health in older adults.</li><li>Typical disease patterns: shuffling, festinating gait (Parkinson's), wide-based ataxic gait (cerebellum), circumduction (stroke), steppage gait (foot drop).</li></ul>`,
      [['How much of the walking cycle is stance?', 'About 60%.'], ['What phase does running have that walking does not?', 'A flight phase with both feet off the ground.'], ['Name the gait seen in cerebellar damage.', 'Wide-based, ataxic gait.']]),

    ch('21', 'ch-plasticity', 'Neuroplasticity', 'The nervous system rewires with use, injury and practice.', `
      <p>"Neurons that fire together wire together" (Hebb). Repeated use strengthens synapses (<b>long-term potentiation</b>) and disuse weakens them (<b>long-term depression</b>). Over weeks, practice changes the size of cortical maps: string players have larger finger representations; after amputation, nearby areas take over the unused map.</p>
      ${two([['Use it or lose it', 'Unused functions fade; maps shrink.'], ['Use it and improve it', 'Training that is specific, repeated and intense drives change.'], ['Specificity', 'You get better at what you practise.'], ['Salience', 'Meaningful, motivating tasks change the brain more.']])}
      <ul><li><b>Constraint-induced movement therapy:</b> restraining the good arm after stroke forces use of the affected arm and drives recovery.</li><li><b>Aerobic exercise</b> raises BDNF, a growth factor that supports learning and plasticity.</li><li><b>Critical periods</b> in childhood make some learning easier, but the adult brain stays plastic.</li><li><b>Maladaptive plasticity</b> also exists: persistent pain and focal dystonia (musician's cramp) involve maps that changed in unhelpful ways.</li></ul>`,
      [['What is long-term potentiation?', 'A lasting strengthening of synapses after repeated activation.'], ['Give an example of map reorganisation.', 'Larger finger maps in string players, or neighbouring areas taking over after amputation.'], ['How does constraint-induced therapy work?', 'Limiting the unaffected limb forces practice with the affected limb, driving use-dependent plasticity.']]),

    ch('22', 'ch-lifespan', 'Motor development across the lifespan', 'From newborn reflexes to skilled adult movement and the changes of ageing.', `
      ${table(['Primitive reflex', 'What you see', 'Usually gone by'], [['Rooting', 'Turns towards a touch on the cheek', '4 months'], ['Moro', 'Arms fling out then in when the head drops', '4–6 months'], ['Palmar grasp', 'Grips a finger placed in the palm', '5–6 months'], ['Asymmetric tonic neck (ATNR)', 'Turn the head: arm on that side extends, other bends', '6 months'], ['Stepping', 'Stepping movements when held upright', '2 months (then returns as walking)'], ['Babinski', 'Big toe goes up when the sole is stroked', '1–2 years']])}
      <p>Primitive reflexes fade as the cortex matures and myelination spreads. If they persist, or a Babinski sign appears in an adult, it suggests damage to the brain or spinal cord.</p>
      <ul><li><b>Milestones:</b> head control (about 3 months), sitting (about 6), crawling (about 9), walking (about 12, range 9–18).</li><li><b>Development runs head to toe and centre to periphery.</b></li><li><b>Adolescence:</b> growth spurts can cause temporary clumsiness as limbs lengthen faster than control adapts.</li><li><b>Ageing:</b> motor neurons are lost and units get bigger (chapter 4), muscle mass falls (sarcopenia), reaction time slows and balance declines; strength, power and balance training slow all of these.</li></ul>`,
      [['What does a Babinski sign in an adult suggest?', 'Damage to the upper motor neurons (brain or spinal cord).'], ['When do most children walk?', 'Around 12 months (range about 9–18).'], ['Name two age-related motor changes.', 'Loss of motor neurons and muscle mass, slower reaction time, poorer balance.']]),

    ch('23', 'ch-brain', 'The brain and its messengers', 'A quick map of the brain and the chemicals neurons use to talk.', `
      ${table(['Region', 'Main roles'], [['Frontal lobe', 'Planning, decisions, personality, motor cortex, speech production (Broca)'], ['Parietal lobe', 'Touch and body sense, spatial awareness, guiding action'], ['Temporal lobe', 'Hearing, memory (hippocampus), language understanding (Wernicke), recognising objects'], ['Occipital lobe', 'Vision'], ['Limbic system', 'Emotion and memory (amygdala, hippocampus, cingulate)'], ['Thalamus', 'Relay station for sensory and motor signals to the cortex'], ['Hypothalamus', 'Hormones, temperature, hunger, thirst, sleep'], ['Brainstem', 'Breathing, heart rate, arousal, cranial nerves, posture'], ['Cerebellum', 'Coordination, timing, motor learning']])}
      ${table(['Neurotransmitter', 'Action', 'Motor link'], [['Glutamate', 'Main excitatory transmitter', 'Cortex to basal ganglia input'], ['GABA', 'Main inhibitory transmitter in the brain', 'Basal ganglia output, Purkinje cells'], ['Glycine', 'Inhibitory in the spinal cord', 'Renshaw cells, reciprocal inhibition'], ['Acetylcholine', 'Excites muscle at the neuromuscular junction', 'Every voluntary contraction'], ['Dopamine', 'Movement, motivation and reward', 'Lost in Parkinson\'s'], ['Serotonin and noradrenaline', 'Mood, arousal; boost motor neuron excitability', 'Persistent inward currents in motor neurons']])}`,
      [['Which lobe holds the primary motor cortex?', 'The frontal lobe.'], ['Main inhibitory transmitter in the spinal cord?', 'Glycine.'], ['Which transmitter is released at the neuromuscular junction?', 'Acetylcholine.']]),

    ch('24', 'ch-umn', 'Upper vs lower motor neuron damage', 'Where the damage is changes what you see. The single most useful clinical split in motor control.', `
      <p><b>Upper motor neurons</b> run from the brain to the spinal cord or brainstem. <b>Lower motor neurons</b> run from the spinal cord or brainstem to the muscle.</p>
      ${table(['Sign', 'Upper motor neuron', 'Lower motor neuron'], [['Weakness', 'Groups of muscles, often a pattern', 'Specific muscles supplied by that nerve or root'], ['Tone', 'Increased (spasticity, speed-dependent)', 'Decreased (flaccid)'], ['Reflexes', 'Brisk, with clonus', 'Reduced or absent'], ['Babinski sign', 'Present (toe goes up)', 'Absent'], ['Muscle wasting', 'Mild, from disuse', 'Marked'], ['Fasciculations', 'Absent', 'Often present'], ['Examples', 'Stroke, MS, spinal cord injury, cerebral palsy', 'Peripheral nerve injury, Guillain-Barré, polio, nerve root compression']])}
      <p>ALS is unusual because it damages both at once. Basal ganglia and cerebellar disorders are different again: strength is normal, but the quality of movement changes.</p>`,
      [['Spasticity and brisk reflexes point to which level?', 'Upper motor neuron.'], ['Fasciculations and wasting suggest?', 'Lower motor neuron damage.'], ['Which disease damages both?', 'ALS (amyotrophic lateral sclerosis).']])
  ];

  const body = document.querySelector('.mc-body');
  if (body) {
    body.insertAdjacentHTML('beforeend', `<section class="mc-part" id="beyond"><div class="wrap"><p class="pk">Part 2</p><h2>Beyond the course.</h2><p>The wider field of motor control and neuroscience: theories, learning, balance, the senses, development and the clinical picture. Chapters 1–12 follow your EPHE 380 notes; these come from the broader literature.</p></div></section>` + CH.join(''));
    const chips = document.querySelector('.mc-chips .wrap');
    if (chips) chips.insertAdjacentHTML('beforeend', [['ch-theories', '13 Theories'], ['ch-info', '14 Speed'], ['ch-learning', '15 Learning'], ['ch-posture', '16 Balance'], ['ch-vestibular', '17 Vestibular'], ['ch-vision', '18 Vision'], ['ch-reach', '19 Reaching'], ['ch-gait', '20 Gait'], ['ch-plasticity', '21 Plasticity'], ['ch-lifespan', '22 Lifespan'], ['ch-brain', '23 Brain'], ['ch-umn', '24 UMN vs LMN'], ['disorders', 'Disorders']].map(([h, t]) => `<a href="#${h}">${t}</a>`).join(''));
  }

  // Fitts' law lab
  const D = document.getElementById('ftDist'), Wd = document.getElementById('ftWid');
  if (D && Wd) {
    const draw = () => {
      const d = +D.value, w = +Wd.value, id = Math.log2(2 * d / w), mt = Math.round(50 + 150 * id);
      const X0 = 30, px = 4, cx = X0 + d * px, hw = Math.max(2, w * px / 2);
      document.getElementById('ftD').textContent = d + ' cm'; document.getElementById('ftW').textContent = w + ' cm';
      document.getElementById('ftPlot').innerHTML = `<line x1="${X0}" y1="70" x2="${cx}" y2="70" stroke="#4A5F86" stroke-dasharray="4 4"/><circle cx="${X0}" cy="70" r="6" fill="#fff"/><text x="${X0}" y="96" class="lb" text-anchor="middle">start</text>
        <rect x="${cx - hw}" y="30" width="${hw * 2}" height="80" rx="3" fill="rgba(157,193,131,.35)" stroke="#9DC183" stroke-width="2"/><text x="${Math.min(280, cx)}" y="126" class="lb" text-anchor="middle">target</text>
        <text x="12" y="18" class="lw">MT ≈ ${mt} ms</text><text x="288" y="18" class="lb" text-anchor="end">difficulty ${id.toFixed(1)} bits</text>`;
      document.getElementById('ftOut').innerHTML = `<b>Index of difficulty ${id.toFixed(1)} bits, about ${mt} ms.</b> ${id > 5 ? 'A far, small target: you have to slow down and make corrections near the end.' : id > 3 ? 'Moderate: a fast first movement plus a small correction.' : 'Close and big: one quick, mostly pre-planned movement.'} (Example constants: 50 ms + 150 ms per bit.)`;
    };
    D.oninput = Wd.oninput = draw; draw();
  }
})();
