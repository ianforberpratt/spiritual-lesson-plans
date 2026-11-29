/* Break the Spell. A phone game: Ray (a little sun) and the Loop (a "spell": a loud suggestion).
   Five moves per spell, each one a step of a Christian Science treatment. Solo or in a crew.
   PRIVACY: stores nothing, sends nothing. All state is in this tab's memory and gone on reload. */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var stage = document.getElementById('stage');
  var sayEl = document.getElementById('say');
  var lightEl = document.getElementById('light');
  var lightBox = document.getElementById('lightbox');

  /* ------------------------------------------------------------------ sources */
  var TREAT = 'S&H, pp. 410:22–420:9';
  var ALLEG = 'S&H, pp. 430:13–440:7';
  var VERDICT = 'S&H, pp. 440:8–442:32';

  var Q = {
    s0: { l: 'Step 0 · Only ever for good', q: 'The Science of mental practice is susceptible of no misuse. Selfishness does not appear in the practice of Truth or Christian Science.', r: TREAT },
    s1: { l: 'Step 1 · Begin with “Be not afraid”', q: 'Christian scientific practice begins with Christ’s keynote of harmony, ‘Be not afraid!’', r: TREAT },
    s2: { l: 'Step 2 · Allay the fear first', q: 'Always begin your treatment by allaying the fear of patients.', r: TREAT },
    s3: { l: 'Step 3 · Take your standpoint', q: 'The great fact that God lovingly governs all, never punishing aught but sin, is your standpoint, from which to advance and destroy the human fear of sickness.', r: TREAT },
    s4: { l: 'Step 4 · Plead the case, silently', q: 'Mentally and silently plead the case scientifically for Truth.', r: TREAT },
    s5: { l: 'Step 5 · Name it silently', q: 'You may call the disease by name when you mentally deny it; but by naming it audibly, you are liable under some circumstances to impress it upon the thought.', r: TREAT },
    s6: { l: 'Step 6 · Argue with truth', q: 'Truth is affirmative, and confers harmony.', r: TREAT },
    s7: { l: 'Step 7 · Hold to the verities', q: 'Keep in mind the verity of being, — that man is the image and likeness of God, in whom all being is painless and permanent.', r: TREAT },
    s8: { l: 'Step 8 · Not too soon', q: '…explain Christian Science to them, but not too soon, — not until your patients are prepared for the explanation, — lest you array the sick against their own interests by troubling and perplexing their thought.', r: TREAT },
    s9: { l: 'Step 9 · Meet them where they are', q: 'Turn their thoughts away from their bodies to higher objects. Teach them that their being is sustained by Spirit, not by matter, and that they find health, peace, and harmony in God, divine Love.', r: TREAT },
    s10: { l: 'Step 10 · Respect their courage', q: 'Never tell the sick that they have more courage than strength. Tell them rather, that their strength is in proportion to their courage.', r: TREAT },
    s11: { l: 'Step 11 · Hold your ground', q: 'Then hold your ground with the unshaken understanding of Truth and Love, and you will win.', r: TREAT },
    s12: { l: 'Step 12 · Let Love be the measure', q: 'By the truthful arguments you employ, and especially by the spirit of Truth and Love which you entertain, you will heal the sick.', r: TREAT },
    s13: { l: 'Step 13 · Look at the heart too', q: 'Include moral as well as physical belief in your efforts to destroy error. … Your true course is to destroy the foe, and leave the field to God, Life, Truth, and Love, remembering that God and His ideas alone are real and harmonious.', r: TREAT },
    s14: { l: 'Step 14 · If it returns, meet it with courage', q: 'If your patient from any cause suffers a relapse, meet the cause mentally and courageously, knowing that there can be no reaction in Truth.', r: TREAT },
    s15: { l: 'Step 15 · Conquer your own fears', q: 'To succeed in healing, you must conquer your own fears as well as those of your patients, and rise into higher and holier consciousness.', r: TREAT },
    s16: { l: 'Step 16 · Don’t do it alone', q: 'If students do not readily heal themselves, they should early call an experienced Christian Scientist to aid them.', r: TREAT },
    a1: { l: 'The trial · Stay the sentence', q: 'Swift on the wings of divine Love, there comes a despatch: ‘Delay the execution; the prisoner is not guilty.’', r: ALLEG },
    a2: { l: 'The trial · Not the one on trial', q: '…no demand, human or divine, renders it just to punish a man for acting justly.', r: ALLEG },
    a3: { l: 'The trial · Tenderness', q: 'Mortal Man’s counsel regards the prisoner with the utmost tenderness.', r: ALLEG },
    a4: { l: 'The trial · Question the testimony', q: 'All the testimony has been on the side of Personal Sense…', r: ALLEG },
    a5: { l: 'The trial · Love has the last word', q: 'Divine Love had cast out fear.', r: VERDICT },
    a6: { l: 'No retrograde step', q: 'An improved belief cannot retrograde.', r: 'S&H 442:18–19' },
    a7: { l: 'No retrograde step', q: 'In Christian Science there is never a retrograde step, never a return to positions outgrown.', r: 'S&H 74:29–30' },
    a8: { l: 'Progress is a law of God', q: 'Progress is the law of God, whose law demands of us only what we can certainly fulfil.', r: 'S&H p. 233' },
    a9: { l: 'One step aids the next', q: '…an improved belief is one step out of error, and aids in taking the next step.', r: 'S&H 296:28–30' },
    a10: { l: 'From glory to glory', q: '…we all, with open face beholding as in a glass the glory of the Lord, are changed into the same image from glory to glory, even as by the Spirit of the Lord.', r: 'II Corinthians 3:18' },
    a11: { l: 'Growing in wisdom', q: 'And Jesus increased in wisdom and stature, and in favour with God and man.', r: 'Luke 2:52' }
  };

  /* ------------------------------------------------------------------ the five moves */
  var MOVES = [
    { id: 'fear', name: 'Be not afraid', tab: 'Fear', role: 'Steady-er', book: ['s1', 's2', 's15'],
      what: 'Calm the fear first. Yours, before anyone else’s.',
      ray: 'Light first. Before anything else, we steady ourselves.',
      stagedir: 'Hushed, like the house lights going down. Slow. Let the pauses do the acting.',
      roleDo: 'Lead the breathing out loud: “in… and out.”',
      huddle: 'Where do you feel fear first: your body, your thoughts, or your group chat? Share one.' },
    { id: 'sentence', name: 'Stay the sentence', tab: 'Sentence', role: 'Judge', book: ['a1', 'a2'],
      what: 'The Loop hands down a verdict about you. Is it even allowed to stand?',
      ray: 'Hold on. Who’s actually on trial here?',
      stagedir: 'Courtroom drama. Read the sentence like a thundering decree, then drop to a calm, final “not guilty.”',
      roleDo: 'Read the sentence aloud, then play judge: “Not guilty.”',
      huddle: 'What label have you been handed that you never agreed to?' },
    { id: 'stand', name: 'Stand with the person', tab: 'Stand', role: 'Friend', book: ['a3', 's9', 's10', 's8'],
      what: 'Stand with the person, tenderly, right where they are. Not too soon with the big explanations.',
      ray: 'Now the person. Love goes first. The lecture can wait.',
      stagedir: 'Drop the performance. Play this one real, warm and quiet, like the best scene in the show.',
      roleDo: 'Say your reply to the crew, in your own words.',
      huddle: 'What’s one sentence someone said to you that really helped?' },
    { id: 'testimony', name: 'Question the testimony', tab: 'Testimony', role: 'Cross-examiner', book: ['s5', 's6', 's7', 'a4'],
      what: 'The Loop calls witnesses. Real feelings are welcome. Its claims about what they mean are the testimony.',
      ray: 'Time to cross-examine. Quietly name it first. Then: objection!',
      stagedir: 'Two voices. Read each testimony in your best villain voice (silky, smug), then flip to hero voice for the truth. Objection! is allowed to be big.',
      roleDo: 'Read each testimony aloud, then say (kindly) “Objection!”',
      huddle: 'Whose voice is “the testimony” most often: yours, a feed, a friend, a news anchor?' },
    { id: 'last', name: 'Let Love have the last word', tab: 'Last word', role: 'Anchor', book: ['s3', 's4', 's11', 's12', 's14', 'a7', 'a8'],
      what: 'Take your standpoint, and hold your ground while the Loop makes its last pitches.',
      ray: 'Last move. Stand on what’s true, and let Love speak last.',
      stagedir: 'Build it like a final act. The Loop’s lines get louder each pulse, and your answers get steadier. Plant your feet.',
      roleDo: 'Read the Loop’s lines aloud, then lead everyone: “Hold your ground.”',
      huddle: 'What’s one true thing you’ll hold onto this week?' }
  ];
  var ROLE_BACK = 'Everyone else: play along on your own phone and back them up.';

  /* ------------------------------------------------------------------ the four spells
     Option arrays: index 0 is always the right answer (the game shuffles them). */
  var SPELLS = [
    { id: 'toobig', name: 'The Too-Big Spell', sec: 'Section 1 · Moses and the serpent: evil is not power', badge: 'Rod Handler',
      scene: 'A hard thing landed all at once: a big test, scary news, a fight at home.',
      whisper: 'This is huge. It’s in charge now. You’d better be afraid.',
      fear: { prompt: 'What should Ray quietly reassure first?', opts: [
        { t: 'God lovingly governs all. Nothing here is bigger than God, and I’m not outside that care.', fb: 'Yes. That’s your standpoint: God lovingly governs all. The fear loosens first.' },
        { t: 'Don’t be scared. Be tough. Push through.', fb: 'That’s will-power. “Human will is an animal propensity, not a faculty of Soul” (S&H 490:4–6). Calm comes from knowing, not clenching.' },
        { t: 'Just don’t think about it.', fb: 'Shoving it aside leaves the fear in charge. Reassure it first, quietly.' } ] },
      sentence: { verdict: 'SENTENCE: Be afraid. Forever.', opts: [
        { t: 'Stay it. I’m not the one on trial. The claim is.', fb: 'Delay the execution. Fear has no standing to sentence you.' },
        { t: 'Accept it. Maybe I should be afraid.', fb: 'Accepting hands the Loop the gavel. You’re not the guilty one here.' },
        { t: 'Find someone to blame.', fb: 'Blame only moves the trial to someone else. Stay the sentence for everybody.' } ] },
      stand: { msg: 'Jordan texts: “I’m freaking out about the test tomorrow. What if I just bomb it?”', opts: [
        { t: '“That sounds really stressful. I’m with you. What’s the scariest part?”', fb: 'Tender, and right where Jordan is. No lecture.' },
        { t: '“Let me explain how fear isn’t real in Christian Science…”', fb: 'Not too soon! Explain only when someone’s ready, or you can trouble and perplex their thought.' },
        { t: '“You’re overreacting. Just chill.”', fb: 'Brushing it off tells Jordan they’re alone with it. Stand with them first.' } ] },
      testimony: [
        { say: 'It’s bigger than you.', truth: '“Mankind must learn that evil is not power.” (S&H 102:30)' },
        { say: 'It’s already decided how this ends.', truth: '“There is no power apart from God.” (S&H 228:25)' },
        { say: 'You’re all alone in this.', truth: '“We have the mind of Christ.” (I Corinthians 2:16) And you can always ask for help.' },
        { say: 'My stomach is in knots.', real: true } ],
      last: { prompt: 'Pick the standpoint to stand on while the Loop pushes back.', opts: [
        { t: 'God lovingly governs all. This is not in charge.', fb: 'That’s the standpoint. Now hold it.' },
        { t: 'I’ll beat it if I just try hard enough.', fb: 'Trying harder is will-power again. Stand on what’s true instead.' },
        { t: 'Maybe it is in charge, but I’ll cope.', fb: 'Coping is fine, but standing on “it’s in charge” gives it the crown.' } ],
        pulses: [
          { swirl: 'Fine. But what if it does go badly?', ans: 'I stand on what’s true, not on how the test goes.' },
          { swirl: 'Everyone else looks calm. Just you.', ans: 'Comparing is more testimony. Not guilty.' },
          { swirl: 'It’ll be back tomorrow, worse.', ans: 'If it returns, I meet it with courage. There’s no reaction in Truth.' } ] },
      home: 'This week, when something feels too big, say quietly: “Not bigger than God.” Then look again.',
      heart: 'Heart check (optional): is any worry hiding an old hurt you could set down? Not blame. Housekeeping.' },

    { id: 'everybody', name: 'The Everybody-Knows Spell', sec: 'Section 2 · Herod’s subtlety: a lie dressed up as “just being honest”', badge: 'Verdict Stayer',
      scene: 'Someone posted something. Now there’s a label on you, and it’s spreading through the group chat.',
      whisper: 'Everyone already knows who you are. I’m only being honest.',
      fear: { prompt: 'What should Ray quietly reassure first?', opts: [
        { t: 'I’m held in Love, whatever anyone says. Nobody can vote me out of God’s care.', fb: 'Yes. Love governs all, including this group chat. The fear loosens first.' },
        { t: 'Make them regret it.', fb: 'Revenge is more Loop, dressed up as strength. Start with calm.' },
        { t: 'Delete everything and disappear.', fb: 'Disappearing hands over the whole story. Be unafraid first.' } ] },
      sentence: { verdict: 'SENTENCE: You are that label.', opts: [
        { t: 'Stay it. A label is a verdict, not a fact about me.', fb: 'Delay the execution. The prisoner is not guilty.' },
        { t: 'Agree with it so it hurts less.', fb: 'Agreeing signs the Loop’s paperwork. Stay the sentence.' },
        { t: 'Pick a new label to hide behind.', fb: 'A new label is the same trial in a new costume.' } ] },
      stand: { msg: 'Sam texts: “Everyone’s saying I’m fake. Maybe they’re right?”', opts: [
        { t: '“That sounds so painful. I know you, and I’m staying right here.”', fb: 'Tenderness first, and you’re crediting what Sam actually feels.' },
        { t: '“Ignore them. Who cares what people think.”', fb: 'That skips the hurt. Credit the feeling first.' },
        { t: '“Maybe don’t post stuff, then.”', fb: 'That puts Sam on trial. Tenderness first.' } ] },
      testimony: [
        { say: 'They all think it.', truth: '“This belief has not one quality of Truth.” (S&H 103:18–23)' },
        { say: 'That label is who you are.', truth: '“Keep distinctly in thought that man is the offspring of God, not of man; that man is spiritual, not material.” (S&H 396:26–30)' },
        { say: 'You’d better become what they expect.', truth: '“The good you do and embody gives you the only power obtainable.” (S&H 192:23–24)' },
        { say: 'It really hurts to be talked about.', real: true } ],
      last: { prompt: 'Pick the standpoint to stand on while the Loop pushes back.', opts: [
        { t: 'I’m God’s idea: loved, whole, and not up for a vote.', fb: 'That’s the standpoint. Now hold it.' },
        { t: 'I’ll win them back by being perfect.', fb: 'Perfect-for-the-crowd is a treadmill. Stand on what’s true.' },
        { t: 'I’ll be whoever the group needs.', fb: 'That hands the pen back to the Loop.' } ],
        pulses: [
          { swirl: 'They’re still talking.', ans: 'Their words are testimony. I’m still not guilty.' },
          { swirl: 'You can’t show your face tomorrow.', ans: '“Who is he that will harm you, if ye be followers of that which is good?” (I Peter 3:13)' },
          { swirl: 'One more post and it all comes back.', ans: 'If it returns, I meet it with courage. There’s no reaction in Truth.' } ] },
      home: 'This week, when you hear “everyone thinks…”, ask: who’s the witness? Then say: not guilty.',
      heart: 'Heart check (optional): the people in that chat aren’t the enemy. The Loop talks to them too. What’s one kind, true thing you could say or do for someone caught in it, even the person who posted?' },

    { id: 'onemore', name: 'The One-More-Time Spell', sec: 'Section 2 · Will-power is an animal pull, not your power', badge: 'Pull Tamer',
      scene: 'You promised yourself you’d stop (scrolling, snacking, gaming, a habit you’re not proud of). The pull says it’s way too strong.',
      whisper: 'Just once more. You can’t help it. You never could.',
      fear: { prompt: 'What should Ray quietly reassure first?', opts: [
        { t: 'I’m not in trouble with God, and I’m not alone with this. Shame can leave first.', fb: 'Yes. Fear and shame go first, because they make every pull stronger.' },
        { t: 'You’re so weak. Just stop!', fb: 'Shame is the Loop’s favorite tool. Calm first.' },
        { t: 'Hide it. Nobody can know.', fb: 'Hiding feeds the Loop. Reassure first, and remember you don’t have to carry this alone.' } ] },
      sentence: { verdict: 'SENTENCE: You are the habit.', opts: [
        { t: 'Stay it. A habit is a claim. I’m not guilty of being it.', fb: 'Delay the execution. You’re not the habit.' },
        { t: 'Accept it. Then I never have to try.', fb: 'Accepting is the Loop’s easiest win. Stay the sentence.' },
        { t: 'Punish myself until I change.', fb: 'Punishing yourself is just the Loop with a stricter voice.' } ] },
      stand: { msg: 'Alex texts: “I told you I’d stop. I did it again. I’m just a mess.”', opts: [
        { t: '“You’re not a mess. You’re a whole person with a hard pull. I’m still here.”', fb: 'Tender, honest, and you’re trusting Alex’s strength and courage.' },
        { t: '“Try harder. Use some will-power!”', fb: 'Will-power is the Loop’s own tool (S&H 490). Support Alex’s trust in their strength instead.' },
        { t: '“Wow. Again?”', fb: 'Judging pushes Alex further from help. Tenderness first.' } ] },
      testimony: [
        { say: 'It’s too strong for you.', truth: '“The good you do and embody gives you the only power obtainable.” (S&H 192:23–24)' },
        { say: 'You always give in.', truth: '“Resisting evil, you overcome it and prove its nothingness.” (S&H 446:24–25)' },
        { say: 'Try harder. White-knuckle it.', truth: '“Human will is an animal propensity, not a faculty of Soul.” (S&H 490:4–6) Clenching isn’t the answer.' },
        { say: 'I really do want it right now.', real: true } ],
      last: { prompt: 'Pick the standpoint to stand on while the Loop pushes back.', opts: [
        { t: 'The pull isn’t who I am. I’m spiritual, and the good I embody is my power.', fb: 'That’s the standpoint. Now hold it.' },
        { t: 'I’ll rely on will-power.', fb: 'Will isn’t a faculty of Soul. Stand on what’s true.' },
        { t: 'I’ll avoid everything forever.', fb: 'Avoiding everything is fear in a trench coat. Stand on what’s true.' } ],
        pulses: [
          { swirl: 'Just this once.', ans: 'The pull has no power of its own. I can say no without a fight.' },
          { swirl: 'No one will know.', ans: 'I’m not hiding. I can tell someone I trust.' },
          { swirl: 'You’ll be right back here tomorrow.', ans: 'If it returns, I meet it with courage. There is no retrograde step.' } ] },
      home: 'This week, when the pull comes: name it quietly, then do one good thing instead. And tell someone you trust.',
      heart: 'Heart check (optional): what’s under the pull: lonely, bored, tired? Meet that with love.' },

    { id: 'nothing', name: 'The Back-to-Square-One Spell', sec: 'Sections 3–5 · Progress is a law of God; there is no retrograde step', badge: 'No Retrograde',
      scene: 'You’d made real progress, and then the old fear, the old habit, the old bad day came back. The Loop pounces.',
      whisper: 'See? Nothing ever changes. Back to square one.',
      fear: { prompt: 'What should Ray quietly reassure first?', opts: [
        { t: 'A setback isn’t the end of the story. I can be unafraid of it.', fb: 'Yes. Fear of the setback is the part to calm first.' },
        { t: 'I’ve failed. Delete all my progress.', fb: 'That’s the Loop talking. Reassure first, quietly.' },
        { t: 'Pretend it never happened.', fb: 'Pretending leaves the fear hiding in the closet. Reassure it, out in the open.' } ] },
      sentence: { verdict: 'SENTENCE: You failed. Permanently.', opts: [
        { t: 'Stay it. One hard day isn’t a verdict on me.', fb: 'Delay the execution. The prisoner is not guilty.' },
        { t: 'Accept it. Quit while I’m behind.', fb: 'Quitting is just accepting the sentence in a different outfit.' },
        { t: 'Hide the evidence.', fb: 'Hiding the evidence admits there’s a crime. Stay the sentence instead.' } ] },
      stand: { msg: 'It’s you, at 10pm, staring at the ceiling: “I thought I was past this.”', opts: [
        { t: '“I’m still on my own side. Rest. We keep going.”', fb: 'That’s tenderness toward yourself, and it takes your courage seriously.' },
        { t: '“You should be way past this by now.”', fb: 'Pushing harder isn’t tenderness.' },
        { t: '“Let’s analyze every way you failed.”', fb: 'Analysis too soon can trouble and perplex your thought. Tenderness first.' } ] },
      testimony: [
        { say: 'You’re back at square one.', truth: '“In Christian Science there is never a retrograde step, never a return to positions outgrown.” (S&H 74:29–30)' },
        { say: 'The progress was fake.', truth: '“An improved belief cannot retrograde.” (S&H 442:18–19) And “…an improved belief is one step out of error, and aids in taking the next step.” (S&H 296:28–30)' },
        { say: 'You’re stuck this way for good.', truth: '“Progress is the law of God, whose law demands of us only what we can certainly fulfil.” (S&H p. 233)' },
        { say: 'I’m disappointed. I really wanted this to stick.', real: true } ],
      last: { prompt: 'Pick the standpoint to stand on while the Loop pushes back.', opts: [
        { t: 'Progress is God’s law, so there’s no retrograde step. What I’ve understood can’t be un-understood.', fb: 'That’s the standpoint: progress is a law of God. Now hold it.' },
        { t: 'I’ll start over from zero.', fb: 'Zero erases what’s true. “An improved belief cannot retrograde.” (S&H 442:18–19)' },
        { t: 'I need to be perfect from here on.', fb: 'Perfect-from-now-on is will-power again.' } ],
        pulses: [
          { swirl: 'Okay, but it’s coming back for good.', ans: 'If it returns, I meet it with courage. There’s no reaction in Truth.' },
          { swirl: 'You’ll never be steady.', ans: 'I can meet every adverse circumstance as its master.' },
          { swirl: 'Just give up.', ans: 'I don’t have to do this alone. I can reach out.' } ] },
      home: 'This week, when a setback comes, say: “There is no retrograde step.” Then take one small next step.',
      heart: 'Heart check (optional): is there self-judgment to set down? You can be gentle with yourself.' }
  ];

  /* Curtain lines: read together, as loud and as theatrical as the room can stand. Each is built only from
     this week's truths (no incantation has power of its own; the only counter to a lie is what's true). */
  var CURTAIN = {
    toobig: 'Not bigger than God. Not in charge. Progress is God’s law. No retrograde step!',
    everybody: 'Not guilty! A label is not a verdict, and I’m not going backward!',
    onemore: 'Will-power isn’t the power. The good I embody is. Forward, never back!',
    nothing: 'Progress is the law of God! There is no retrograde step!'
  };


  var DRAGON = [
    { c: 'Evil is as real as good, and more powerful.', t: 'Mankind must learn that evil is not power.', r: 'S&H 102:30' },
    { c: 'Something other than God is in charge here.', t: 'There is no power apart from God.', r: 'S&H 228:25' },
    { c: 'Will-power is the only power you have.', t: 'The good you do and embody gives you the only power obtainable.', r: 'S&H 192:23–24' },
    { c: 'You have every reason to be afraid.', t: 'What time I am afraid, I will trust in thee.', r: 'Psalms 56:3' },
    { c: 'You’re stuck. You’ll never get any further.', t: 'Progress is the law of God, whose law demands of us only what we can certainly fulfil.', r: 'S&H p. 233' },
    { c: 'It will always go back to how it was.', t: 'In Christian Science there is never a retrograde step, never a return to positions outgrown.', r: 'S&H 74:29–30' },
    { c: 'Be amazed. Be terrified. This is HUGE.', t: 'But why should we stand aghast at nothingness?', r: 'S&H 563:1–10' }
  ];

  /* ------------------------------------------------------------------ love, bridges, medals */
  var MISSIONS = {
    toobig: ['Text someone who seems stressed: “I’m with you.”', 'Take three slow breaths with a friend before something scary.', 'Ask a trusted adult for help with something big.'],
    everybody: ['Say one kind, true thing about someone who’s being talked about.', 'Sit with someone who’s on their own.', 'Don’t pass along a label. Change the subject kindly.'],
    onemore: ['Tell a friend or adult you trust about a pull you’re facing.', 'Offer a no-judgment ear to someone who slipped.', 'Swap one scroll for one kind message.'],
    nothing: ['Tell someone about progress they forget to count.', 'Write yourself a note: “There is no retrograde step.”', 'Cheer out loud for a friend’s small step.'],
    mine: ['Share your curtain line with someone who needs it.', 'Ask someone what the Loop tells them, and just listen.', 'Do one small kind thing for someone who can’t repay it.']
  };
  var MEDALS = {
    look: ['Look Again', 'Handled the rod calmly'], steady: ['Steady', 'Three slow breaths'], named: ['Quiet Namer', 'Named it silently'],
    gavel: ['Gavel', 'Stayed a sentence'], tender: ['Tender', 'Stood with someone, no lecture'], honor: ['Honorer', 'Honored a real feeling'],
    anchor: ['Anchor', 'Held your ground every pulse'], help: ['Not Alone', 'Called in help'], bridge: ['Bridge Builder', 'Laid three planks'],
    author: ['Author', 'Wrote your own spell'], spot: ['Spotlight', 'Said something true and kind']
  };
  var MINE = [
    { k: 'claim', t: 'What’s the Loop whispering?', p: 'Type the claim it keeps replaying at you. No names of real people, please. For example: “I’ll never be good at this.” “They’re all against me.”', ph: 'The Loop says…', ray: 'This one’s yours. Tell me what it says to you. Only you decide what to type.', book: [] },
    { k: 'calm', t: 'Be not afraid', p: 'Take one slow breath. Then write one calm, true reassurance Ray could whisper first. Say “God” however you honestly hold it: Love, Truth, the good.', ph: 'Quietly, I tell myself…', ray: 'Light first. What’s the calm thing that’s true?', book: ['s1', 's2'] },
    { k: 'verdict', t: 'Stay the sentence', p: 'What verdict did that claim hand you? Write the “delay the execution” in your own words: who is actually on trial, you or the claim?', ph: 'Not guilty, because…', ray: 'Hold on. Who’s really on trial?', book: ['a1'] },
    { k: 'tender', t: 'Stand with the person', p: 'Who could use you standing with them this week (a friend, a sibling, you)? Write one tender sentence you’d say, with no lecture in it.', ph: 'I’d say…', ray: 'Love goes first. What would you say?', book: ['a3', 's9'] },
    { k: 'truth', t: 'Question the testimony', p: 'Write the claim as testimony, then the truth that answers it. A real feeling can stay; you’re only questioning what it claims to mean. Try a line from this week’s lesson, or your own words.', ph: 'The truth is…', ray: 'Cross-examine it. What’s the truth that answers it?', book: ['s5', 's6', 'a7'] },
    { k: 'stand', t: 'Let Love have the last word', p: 'Write your standpoint in one line. It becomes your own curtain line.', ph: 'My standpoint…', ray: 'Last move. Make it yours, and make it loud.', book: ['s3', 's11'] }
  ];
  var LOVE = ['Tell them one thing you’ve seen them do that took courage.', 'Tell them something they’re good at that they never brag about.', 'Tell them a moment they made things lighter for you.', 'Tell them one true thing about who they are, beyond anything they do.', 'Tell them what you hope the Loop can never convince them of.', 'Tell them something you’d miss if they weren’t in the room.'];

  /* ------------------------------------------------------------------ state */
  var S;
  function fresh() {
    var sp = {};
    SPELLS.forEach(function (s) { sp[s.id] = { done: false, light: 0, help: false }; });
    return { screen: 'welcome', mode: 'solo', crew: { name: '', n: 3, me: 1, names: [] },
      light: 0, intro: { page: 0, wrong: 0 }, spells: sp, si: 0, mi: 0, m: null, grip: 100,
      fin: { solved: {}, tries: {}, sel: null, ord: {}, fb: '', done: false }, prologue: false,
      planks: {}, medals: {}, mine: { step: 0, v: {}, done: false }, spot: { i: 0, rounds: 0, p: 0, order: [] } };
  }
  S = fresh();

  /* ------------------------------------------------------------------ helpers */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function shuffle(a) { var r = a.slice(), i, j, t; for (i = r.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
  function buzz(ms) { try { if (navigator.vibrate) { navigator.vibrate(ms); } } catch (e) { /* ignore */ } }
  function addLight(n) {
    S.light += n;
    lightEl.textContent = S.light;
    lightBox.classList.remove('pop'); void lightBox.offsetWidth; lightBox.classList.add('pop');
    var sp = SPELLS[S.si]; if (S.screen === 'move' && sp) { S.spells[sp.id].light += n; }
  }
  var toastEl = null;
  function toast(t) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('on'); }, 2800);
  }
  function award(id) { if (S.medals[id]) { return; } S.medals[id] = true; toast('Medal: ' + MEDALS[id][0] + ' · ' + MEDALS[id][1]); buzz(15); }
  function plankIds() { return SPELLS.map(function (x) { return x.id; }).concat(['mine']); }
  function bridgeHTML() {
    var ids = plankIds(), n = ids.filter(function (id) { return S.planks[id]; }).length;
    return '<div class="bridge" role="img" aria-label="Your bridge: ' + n + ' of ' + ids.length + ' planks">' + ids.map(function (id) { return '<i class="plank' + (S.planks[id] ? ' on' : '') + '"></i>'; }).join('') + '</div><p class="small">Your bridge: ' + n + ' of ' + ids.length + ' planks. Each plank is one act of love you chose for this week.</p>';
  }
  function plankBox(id) {
    var got = S.planks[id];
    if (got) { return '<div class="plank-box done"><b>Plank laid</b><p>“' + esc(got) + '”</p><p class="small">+2 Light. Practice counts most when it reaches a person.</p></div>'; }
    return '<div class="plank-box"><b>Lay a plank · build a bridge</b><p>Practice counts most when it reaches a person. Pick one act of love for this week (+2 Light):</p><div class="opts">' +
      MISSIONS[id].map(function (t, i) { return '<button class="opt" data-act="plank" data-id="' + id + '" data-i="' + i + '">' + esc(t) + '</button>'; }).join('') +
      '</div><label for="own">Or write your own</label><input id="own" type="text" maxlength="120" autocomplete="off"><div class="btns"><button class="btn btn-alt" data-act="plankown" data-id="' + id + '">Lay my own plank</button></div></div>';
  }
  function extraNodes(done) {
    return '<button class="node mine' + (S.mine.done ? ' done' : '') + '" data-act="mine"' + (done < 1 ? ' disabled' : '') + '><span class="num">&#9998;</span><b>Your Spell</b><span class="d">' +
      (S.mine.done ? '<span class="badge">Author</span> · your own words' : (done < 1 ? 'Break one spell to unlock' : 'Write the claim that whispers at you, and break it. Private: nothing is saved.')) + '</span></button>' +
      '<button class="node love' + (S.spot.rounds > 0 ? ' done' : '') + '" data-act="spot"' + (done < 2 ? ' disabled' : '') + '><span class="num">&#9829;</span><b>Spotlight round</b><span class="d">' +
      (S.spot.rounds > 0 ? '<span class="badge">Spotlight</span>' : (done < 2 ? 'Break two spells to unlock' : 'Say one true, kind thing to someone, like a final scene.')) + '</span></button>';
  }
  function rank(l) { return l >= 70 ? 'Sunrise' : l >= 45 ? 'Lantern' : l >= 20 ? 'Flame' : 'Spark'; }
  function doneCount() { return SPELLS.filter(function (s) { return S.spells[s.id].done; }).length; }

  /* ------------------------------------------------------------------ characters */
  function raySVG() {
    var cx = 86, cy = 62, rays = '', i;
    for (i = 0; i < 12; i++) { rays += '<path d="M' + cx + ' ' + (cy - 54) + ' L' + (cx + 7) + ' ' + (cy - 36) + ' L' + (cx - 7) + ' ' + (cy - 36) + ' Z" transform="rotate(' + (i * 30) + ' ' + cx + ' ' + cy + ')" fill="#E8A94C"/>'; }
    return '<svg class="ray" viewBox="0 0 150 140" role="img" aria-label="Ray, a small friendly sun with arms, legs and red shoes">' +
      '<g class="rod rod-staff"><path d="M24 126 L38 38" stroke="#8A5A2B" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="39" cy="34" r="7" fill="#E8A94C" stroke="#8A5A2B" stroke-width="2.5"/></g>' +
      '<g class="rod rod-snake"><path d="M30 128 C14 108 52 102 36 84 S24 60 44 46" stroke="#5E8A5A" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="46" cy="42" r="7" fill="#5E8A5A"/><circle cx="44" cy="40" r="1.6" fill="#fff"/><path d="M50 42 l7 -2 m-7 2 l7 3" stroke="#C0392B" stroke-width="1.6" fill="none"/></g>' +
      '<g class="ray-rays">' + rays + '</g>' +
      '<path d="M76 96 L72 112 M96 96 L100 112" stroke="#CE8F34" stroke-width="6" stroke-linecap="round"/>' +
      '<ellipse cx="68" cy="117" rx="12" ry="6.5" fill="#E2725B"/><ellipse cx="104" cy="117" rx="12" ry="6.5" fill="#E2725B"/>' +
      '<path d="M55 76 Q46 82 40 74" stroke="#CE8F34" stroke-width="5.5" stroke-linecap="round" fill="none"/>' +
      '<path d="M117 72 Q128 70 132 56" stroke="#CE8F34" stroke-width="5.5" stroke-linecap="round" fill="none"/><circle cx="133" cy="53" r="6" fill="#FFF8EA" stroke="#CE8F34" stroke-width="1.5"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="36" fill="#E8A94C"/><circle cx="' + cx + '" cy="' + cy + '" r="36" fill="none" stroke="#CE8F34" stroke-width="2"/>' +
      '<ellipse cx="' + (cx - 14) + '" cy="' + (cy - 14) + '" rx="9" ry="5" fill="#fff" opacity=".28" transform="rotate(-30 ' + (cx - 14) + ' ' + (cy - 14) + ')"/>' +
      '<circle cx="' + (cx - 22) + '" cy="' + (cy + 10) + '" r="5.5" fill="#E2725B" opacity=".45"/><circle cx="' + (cx + 22) + '" cy="' + (cy + 10) + '" r="5.5" fill="#E2725B" opacity=".45"/>' +
      '<circle class="eye" cx="' + (cx - 12) + '" cy="' + (cy - 3) + '" r="3.8" fill="#362F4B"/><circle class="eye" cx="' + (cx + 12) + '" cy="' + (cy - 3) + '" r="3.8" fill="#362F4B"/>' +
      '<path class="happy" d="M' + (cx - 17) + ' ' + (cy - 2) + ' Q' + (cx - 12) + ' ' + (cy - 10) + ' ' + (cx - 7) + ' ' + (cy - 2) + ' M' + (cx + 7) + ' ' + (cy - 2) + ' Q' + (cx + 12) + ' ' + (cy - 10) + ' ' + (cx + 17) + ' ' + (cy - 2) + '" stroke="#362F4B" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '<path class="brow brow-w" d="M' + (cx - 18) + ' ' + (cy - 12) + ' L' + (cx - 7) + ' ' + (cy - 9) + ' M' + (cx + 18) + ' ' + (cy - 12) + ' L' + (cx + 7) + ' ' + (cy - 9) + '" stroke="#362F4B" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path class="brow brow-b" d="M' + (cx - 18) + ' ' + (cy - 10) + ' L' + (cx - 7) + ' ' + (cy - 11) + ' M' + (cx + 18) + ' ' + (cy - 10) + ' L' + (cx + 7) + ' ' + (cy - 11) + '" stroke="#362F4B" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path class="m m-calm" d="M' + (cx - 10) + ' ' + (cy + 10) + ' Q' + cx + ' ' + (cy + 18) + ' ' + (cx + 10) + ' ' + (cy + 10) + '" stroke="#362F4B" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '<path class="m m-worried" d="M' + (cx - 9) + ' ' + (cy + 15) + ' Q' + cx + ' ' + (cy + 8) + ' ' + (cx + 9) + ' ' + (cy + 15) + '" stroke="#362F4B" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '<path class="m m-brave" d="M' + (cx - 10) + ' ' + (cy + 11) + ' Q' + cx + ' ' + (cy + 20) + ' ' + (cx + 10) + ' ' + (cy + 11) + '" stroke="#362F4B" stroke-width="3.4" stroke-linecap="round" fill="none"/>' +
      '<path class="m m-beam" d="M' + (cx - 13) + ' ' + (cy + 8) + ' Q' + cx + ' ' + (cy + 28) + ' ' + (cx + 13) + ' ' + (cy + 8) + ' Z" fill="#362F4B"/>' +
      '</svg>';
  }
  function swirlSVG() {
    var d = 'M70 70', t, r, x, y;
    for (t = 0.2; t < 19; t += 0.25) { r = 2.8 * t; x = 70 + r * Math.cos(t); y = 70 + r * Math.sin(t); d += ' L' + x.toFixed(1) + ' ' + y.toFixed(1); }
    return '<svg class="swirl" viewBox="0 0 140 140" role="img" aria-label="The Loop, a smoky spiral">' +
      '<g class="swirl-spiral"><path d="' + d + '"/></g>' +
      '<g><ellipse class="swirl-eye" cx="60" cy="68" rx="7" ry="4.5"/><ellipse class="swirl-eye" cx="80" cy="68" rx="7" ry="4.5"/>' +
      '<circle class="swirl-pupil" cx="61" cy="69" r="2.6"/><circle class="swirl-pupil" cx="79" cy="69" r="2.6"/></g></svg>';
  }
  function buildStage() {
    var h = '<div class="grip" id="gripbar" role="img" aria-label="The Loop’s grip"><i></i></div><span class="grip-lab">Loop’s grip</span><div class="ray-wrap">' + raySVG() + '</div><div class="swirl-wrap"><div class="heads" id="heads">';
    var i; for (i = 0; i < 7; i++) { h += '<i></i>'; }
    h += '</div>' + swirlSVG() + '</div>';
    stage.innerHTML = h;
  }
  function setStage(o) {
    if (o.show === false) { stage.hidden = true; sayEl.hidden = true; return; }
    stage.hidden = false; sayEl.hidden = false;
    if (o.mood) { stage.setAttribute('data-mood', o.mood); }
    if (o.mode) { stage.setAttribute('data-mode', o.mode); }
    if (o.rod) { stage.setAttribute('data-rod', o.rod); }
    if (typeof o.grip === 'number') {
      stage.style.setProperty('--grip', o.grip);
      var bar = document.querySelector('#gripbar i'); if (bar) { bar.style.width = o.grip + '%'; }
      document.getElementById('gripbar').setAttribute('aria-label', 'The Loop’s grip: ' + o.grip + ' percent');
    }
  }
  function say(who, text) {
    sayEl.setAttribute('data-who', who);
    sayEl.innerHTML = '<span class="who">' + (who === 'swirl' ? 'The Loop' : 'Ray') + '</span><span>' + esc(text) + '</span>';
  }
  function burst() {
    var w = stage.querySelector('.swirl-wrap'), i, p, a, d;
    for (i = 0; i < 34; i++) {
      p = document.createElement('i'); p.className = 'dust-p'; a = Math.random() * 6.283; d = 40 + Math.random() * 70;
      p.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px'); p.style.setProperty('--dy', (Math.sin(a) * d + 50).toFixed(0) + 'px');
      p.style.left = (35 + Math.random() * 30).toFixed(0) + '%'; w.appendChild(p);
    }
    setStage({ mode: 'dust' });
    setTimeout(function () { var ps = stage.querySelectorAll('.dust-p'), k; for (k = 0; k < ps.length; k++) { ps[k].parentNode.removeChild(ps[k]); } if (stage.getAttribute('data-mode') === 'dust') { setStage({ mode: 'ray' }); } }, 1900);
  }

  /* ------------------------------------------------------------------ render core */
  function render(o) {
    o = o || {};
    var y = window.pageYOffset;
    app.innerHTML = VIEWS[S.screen]();
    if (o.top) { window.scrollTo(0, 0); } else { window.scrollTo(0, y); }
    var f = null;
    if (o.focus === 'heading') { f = app.querySelector('[data-focus]'); } else if (o.focus === 'af') { f = app.querySelector('[data-af]'); }
    if (f) { f.setAttribute('tabindex', '-1'); try { f.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }
  function go(screen, o) { S.screen = screen; render({ top: true, focus: 'heading' }); if (o && o.after) { o.after(); } }

  /* ------------------------------------------------------------------ shared view bits */
  function chipsFor(keys) { return '<div class="chips">' + keys.map(function (k) { return '<span class="chip">' + esc(Q[k].l) + '</span>'; }).join('') + '</div>'; }
  function bookFor(keys, title) {
    return '<details><summary>' + (title || 'From the book') + '</summary>' + keys.map(function (k) {
      return '<blockquote><p class="step-t">' + esc(Q[k].l) + '</p><p>“' + esc(Q[k].q) + '”</p><cite>' + esc(Q[k].r) + '</cite></blockquote>';
    }).join('') + '</details>';
  }
  function tabs(cur, done) {
    return '<ol class="tabs" aria-label="Moves">' + MOVES.map(function (m, i) {
      var c = i === cur ? ' cur' : (i < cur || done ? ' done' : '');
      return '<li class="tab' + c + '"' + (i === cur ? ' aria-current="step"' : '') + '><span class="tn">' + (i + 1) + '</span><span class="tt">' + esc(m.tab) + '</span></li>';
    }).join('') + '</ol>';
  }
  function roleLine(si, mi) {
    if (S.mode !== 'crew') { return ''; }
    var n = S.crew.n, k = ((si * 5 + mi) % n) + 1, nm = S.crew.names[k - 1] || ('Player ' + k), me = k === S.crew.me, mv = MOVES[mi];
    return '<p class="role' + (me ? ' me' : '') + '"><b>' + esc(mv.role) + ': ' + esc(nm) + (me ? ' (you!)' : '') + '.</b> ' + (me ? esc(mv.roleDo) : esc(ROLE_BACK)) + '</p>';
  }

  /* ------------------------------------------------------------------ views */
  var VIEWS = {};

  VIEWS.welcome = function () {
    return '<p class="eyebrow">A Sunday school game · solo or crew</p><h1 data-focus>Break the Spell</h1>' +
      '<p class="lede">Meet Ray, a little sun. Something is whispering at Ray, and Ray needs a friend to help see through it. You’ll use a real treatment, one step at a time, to prove what the lesson shows: <b>progress is a law of God, and there is no retrograde step</b>. This week’s Bible Lesson: <em>Ancient and Modern Necromancy, alias Mesmerism and Hypnotism, Denounced</em>.</p>' +
      '<div class="btns"><button class="btn" data-act="solo">Play solo</button><button class="btn btn-alt" data-act="crewform">Play with a crew</button></div>' +
      '<details><summary>What am I about to do?</summary><p>About 25–30 minutes for two spells and the finale (45 for all four). Each spell has five moves. Every move is a step of a treatment from <em>Science and Health</em>, turned into a little game. You earn Light, and you can’t fail: a wrong answer just means looking again.</p><p><b>In your own words.</b> Not a Christian Scientist, or “God” isn’t your word? Say Love, Truth, the good, whatever you honestly mean. Everyone is welcome here, and Ray is still learning too. Disagree with Ray or the book? Say so out loud.</p></details>' +
      '<p class="small"><b>Good to know.</b> This is practice on everyday fears, labels, habits and bad days. It isn’t medical or mental-health advice, and it never asks anyone to skip a doctor, counselor or trusted adult. If something feels too heavy, tell someone you trust. Light points are just for fun. Nobody fails at prayer.</p>' +
      '<p class="small">Nothing you type or tap is saved or sent. Reload and it’s all gone.</p>' +
      '<p class="links"><button class="link" data-act="skip">Played before? Jump to the map</button> · <button class="link" data-act="teacher">For the teacher</button> · <button class="link" data-act="tmap">How it’s a treatment</button></p>';
  };

  VIEWS.crewform = function () {
    var opts = '', i; for (i = 2; i <= 8; i++) { opts += '<option value="' + i + '"' + (i === S.crew.n ? ' selected' : '') + '>' + i + ' players</option>'; }
    var me = ''; for (i = 1; i <= 8; i++) { me += '<option value="' + i + '"' + (i === S.crew.me ? ' selected' : '') + '>Player ' + i + '</option>'; }
    return '<p class="eyebrow">Crew mode</p><h2 data-focus>Set up your crew</h2>' +
      '<p class="goal">Everyone plays on their own phone at the same time. Nothing syncs, so the roles do the work: each move, one player leads out loud while everyone else plays along and backs them up. Pick the same crew settings on every phone.</p>' +
      '<label for="cn">Crew name (optional)</label><input id="cn" type="text" maxlength="30" autocomplete="off" value="' + esc(S.crew.name) + '">' +
      '<label for="cc">How many players?</label><select id="cc">' + opts + '</select>' +
      '<label for="cm">Which player are you?</label><select id="cm">' + me + '</select>' +
      '<label for="cl">Player names, in order (optional)</label><input id="cl" type="text" maxlength="120" autocomplete="off" placeholder="Maya, Eli, Sofia" value="' + esc(S.crew.names.join(', ')) + '">' +
      '<p class="small">Names stay in this tab’s memory only.</p>' +
      '<div class="btns"><button class="btn" data-act="crewgo">Let’s go</button><button class="btn btn-ghost" data-act="home">Back</button></div>';
  };

  /* meet Ray: three short pages */
  var MEET = [
    { t: 'What’s a spell, anyway?', ray: 'Hi! I’m Ray. I’m a sun, so I know a lot about light. Not so much about spells. Yet.',
      body: '<p><b>Mesmerism</b> is an old word for hypnotism: a suggestion that tries to take over your thinking. It says <i>“this is true, and this is in charge”</i> loudly and often, until you stop checking.</p><p>This week’s lesson says the old kind was called necromancy, and today’s is called mesmerism and hypnotism. “The necromancy of yesterday foreshadowed the mesmerism and hypnotism of to-day.” (S&amp;H 322:15–17) Same trick, new costume.</p><p>In this game, the spell is a character called <b>the Loop</b>. It replays one claim over and over until you believe it. Its favorite one: <i>“You’re going backward. You’ll end up right back here.”</i></p>' },
    { t: 'Why it can’t pull you back', ray: 'Here’s the good news. The Loop only sounds like it’s in charge.',
      body: '<blockquote><p>“In Christian Science there is never a retrograde step, never a return to positions outgrown.”</p><cite>S&amp;H 74:29–30</cite></blockquote><blockquote><p>“An improved belief cannot retrograde.”</p><cite>S&amp;H 442:18–19</cite></blockquote><blockquote><p>“Progress is the law of God, whose law demands of us only what we can certainly fulfil.”</p><cite>S&amp;H p. 233</cite></blockquote><blockquote><p>“…we all, with open face beholding as in a glass the glory of the Lord, are changed into the same image from glory to glory.”</p><cite>II Corinthians 3:18</cite></blockquote><p>That’s the whole point of the game: <b>progress is a law of God, and there is no retrograde step.</b> The Loop says you’re going in circles. The truth says you’re moving from glory to glory. The Golden Text says what happens to the lie: “…dust shall be the serpent’s meat.” (Isaiah 65:25)</p>' },
    { t: 'Ray’s treatment', ray: 'We’ll go in order. Light first. Then the facts.',
      body: '<ol class="moves">' + MOVES.map(function (m) { return '<li><b>' + esc(m.name) + '.</b> ' + esc(m.what) + '</li>'; }).join('') + '</ol><p>One rule above all: this is only ever for good. “Selfishness does not appear in the practice of Truth or Christian Science.” (S&amp;H, pp. 410:22–420:9)</p>' }
  ];
  VIEWS.meet = function () {
    var p = MEET[S.intro.page];
    return '<p class="eyebrow">Meet Ray · ' + (S.intro.page + 1) + ' of 3</p><h2 data-focus>' + p.t + '</h2>' + p.body +
      '<div class="btns"><button class="btn" data-act="meetnext" data-af>' + (S.intro.page < 2 ? 'Next' : 'Try it: Cast down the rod') + '</button></div>';
  };

  /* the rod: Moses tutorial */
  VIEWS.rod = function () {
    var r = S.intro;
    if (!r.cast) {
      return '<p class="eyebrow">Warm-up · Exodus 4</p><h2 data-focus>Cast down the rod</h2><p>God asks Moses: “What is that in thine hand?” “A rod.” “Cast it on the ground.”</p><div class="btns"><button class="btn" data-act="cast" data-af>Cast it down</button></div>';
    }
    if (r.solved) {
      return '<p class="eyebrow">Warm-up complete</p><h2 data-focus>+3 Light</h2><blockquote><p>“When, led by wisdom to cast down his rod, he saw it become a serpent, Moses fled before it; but wisdom bade him come back and handle the serpent, and then Moses’ fear departed.”</p><cite>S&amp;H 321:8–11, 13</cite></blockquote><p>Don’t run. Don’t fight. <b>Look again</b>, and keep going. <b>Progress is a law of God, and there is no retrograde step.</b> That’s the whole game.</p><div class="btns"><button class="btn" data-act="tomap" data-af>To the map</button></div>';
    }
    return '<p class="eyebrow">Warm-up · Exodus 4:3–4</p><h2 data-focus>It’s a serpent!</h2><p class="prompt">What would you do?</p><div class="opts">' +
      '<button class="opt" data-act="rodpick" data-k="run">Run!</button><button class="opt" data-act="rodpick" data-k="fight">Fight it!</button><button class="opt" data-act="rodpick" data-k="look">Look again, and take it by the tail, calmly.</button></div>' +
      '<div class="fb" role="status">' + (r.fb ? '<p class="' + r.cls + '">' + esc(r.fb) + '</p>' : '') + '</div>';
  };

  /* map */
  VIEWS.map = function () {
    var done = doneCount(), html = '<p class="eyebrow">The map</p><h2 data-focus>Pick a spell</h2><p class="goal">Play in any order. Break one spell to unlock Your Spell. Break two (about 12 minutes) to unlock the finale and the Spotlight round.</p><div class="nodes">';
    SPELLS.forEach(function (s, i) {
      var st = S.spells[s.id];
      html += '<button class="node' + (st.done ? ' done' : '') + '" data-act="spell" data-i="' + i + '"><span class="num">' + (i + 1) + '</span><b>' + esc(s.name) + '</b><span class="d">' + (st.done ? '<span class="badge">' + esc(s.badge) + '</span> · ' + st.light + ' Light' : esc(s.sec)) + '</span></button>';
    });
    html += '<button class="node boss' + (S.fin.done ? ' done' : '') + '" data-act="finale"' + (done < 2 ? ' disabled' : '') + '><span class="num">&#9733;</span><b>The Red Dragon</b><span class="d">' + (S.fin.done ? 'Cast out.' : (done < 2 ? 'Break two spells to unlock' : 'The sum of all the Loop’s claims. Seven heads.')) + '</span></button>' + extraNodes(done) + '</div>' + bridgeHTML();
    html += '<button class="btn btn-coral" data-act="surprise">&#127922; Surprise me</button>';
    if (done > 0 || S.fin.done) { html += '<div class="btns"><button class="btn btn-ghost" data-act="card">See my Spellbreaker card</button></div>'; }
    html += '<p class="links"><button class="link" data-act="teacher">For the teacher</button> · <button class="link" data-act="tmap">How it’s a treatment</button> · <button class="link" data-act="restart">Start over</button></p>';
    return html;
  };

  /* spell intro */
  VIEWS.spellintro = function () {
    var sp = SPELLS[S.si];
    return '<p class="eyebrow">Spell ' + (S.si + 1) + ' of 4</p><h2 data-focus>' + esc(sp.name) + '</h2><p class="small">' + esc(sp.sec) + '</p><p>' + esc(sp.scene) + '</p>' +
      '<p class="goal">The Loop is holding on tight. Each move you win loosens its grip.</p><div class="btns"><button class="btn" data-act="startspell" data-af>Begin the five moves</button><button class="btn btn-ghost" data-act="tomap">Back to the map</button></div>';
  };

  /* a move */
  function lifeline(st) {
    var sp = SPELLS[S.si];
    if (S.spells[sp.id].help || st.done) { return st.helpMsg ? '<div class="fb"><p class="nudge">' + esc(st.helpMsg) + '</p></div>' : ''; }
    return (st.helpMsg ? '<div class="fb"><p class="nudge">' + esc(st.helpMsg) + '</p></div>' : '') + '<div class="help"><p class="small"><b>Step 16 · Don’t do it alone.</b> Once per spell, call in help and earn +1 Light. Asking is part of the practice.</p><button class="btn btn-ghost" data-act="help">Call in help (+1 Light)</button></div>';
  }
  function quizHTML(key, prompt, opts) {
    var m = S.m, st = m.q[key];
    if (!st) { st = m.q[key] = { ord: shuffle(opts.map(function (_, i) { return i; })), tried: [], gone: [], solved: false, fb: null }; }
    m.active = key; m.activeOpts = opts;
    var h = '<p class="prompt">' + esc(prompt) + '</p><div class="opts">';
    st.ord.forEach(function (i) {
      var cls = 'opt', dis = false;
      if (st.solved && i === 0) { cls += ' right'; dis = true; } else if (st.tried.indexOf(i) > -1) { cls += ' wrong'; dis = true; } else if (st.gone.indexOf(i) > -1) { cls += ' dim'; dis = true; } else if (st.solved) { dis = true; }
      h += '<button class="' + cls + '" data-act="pick" data-key="' + key + '" data-i="' + i + '"' + (dis ? ' disabled' : '') + '>' + esc(opts[i].t) + '</button>';
    });
    h += '</div><div class="fb" role="status">' + (st.fb ? '<p class="' + (st.fb.ok ? 'ok' : 'no') + '">' + esc(st.fb.text) + '</p>' : '') + '</div>';
    return h;
  }
  VIEWS.move = function () {
    var sp = SPELLS[S.si], mv = MOVES[S.mi], m = S.m, body = '';
    var head = tabs(S.mi, m.done) + '<p class="eyebrow">' + esc(sp.name) + ' · Move ' + (S.mi + 1) + ' of 5</p><h2 data-focus>' + esc(mv.name) + '</h2>' + chipsFor(mv.book.slice(0, 3)) + roleLine(S.si, S.mi) +
      (m.done ? '' : '<p class="stagedir"><b>Stage direction</b>' + esc(mv.stagedir) + '</p>');
    m.active = null;
    if (m.done) {
      return head + '<p class="earned">+' + m.earned + ' Light</p>' + (m.lastFb ? '<div class="fb"><p class="ok">' + esc(m.lastFb) + '</p></div>' : '') +
        '<div class="huddle"><b>' + (S.mode === 'crew' ? 'Crew huddle (30 seconds)' : 'Pause and think') + '</b>' + esc(mv.huddle) + '</div>' +
        '<div class="btns"><button class="btn" data-act="next" data-af>' + (S.mi < 4 ? 'Next move' : 'Break the spell!') + '</button></div>' + bookFor(mv.book);
    }
    body = '<p class="goal">' + esc(mv.what) + '</p>';
    if (mv.id === 'fear') {
      if (m.phase === 'breathe') {
        var dots = '<div class="dots" aria-hidden="true">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < m.taps ? 'on' : '') + '"></i>'; }).join('') + '</div>';
        body += '<p class="prompt">First, three slow breaths. Tap the sun, then breathe in as it grows and out as it shrinks.</p>' + dots +
          '<div class="ring-wrap"><button class="ring' + (m.breathing ? ' go' : '') + '" data-act="breath" data-af' + (m.breathing ? ' disabled' : '') + '>' + (m.breathing ? 'In… and out' : 'Tap to breathe') + '</button></div>';
      } else { body += quizHTML('f', SPELLS[S.si].fear.prompt, SPELLS[S.si].fear.opts); }
    } else if (mv.id === 'sentence') {
      body += '<div class="verdict">' + esc(sp.sentence.verdict) + '</div>';
      if (m.phase === 'gavel') { body += '<p class="prompt">Right. The claim is on trial, not you.</p><div class="btns"><button class="btn" data-act="gavel" data-af>Delay the execution</button></div>'; }
      else { body += quizHTML('s', 'Who’s actually on trial? What do you do with the sentence?', sp.sentence.opts); }
    } else if (mv.id === 'stand') {
      body += '<div class="msg">' + esc(sp.stand.msg) + '</div>' + quizHTML('t', 'What does Ray say back?', sp.stand.opts);
    } else if (mv.id === 'testimony') {
      body += testimonyHTML(sp);
    } else if (mv.id === 'last') {
      if (m.phase === 'pulse') {
        var pl = sp.last.pulses[m.pulse];
        body += '<p class="prompt">Hold your ground. Pulse ' + (m.pulse + 1) + ' of 3.</p><div class="pulse">“' + esc(pl.swirl) + '”</div><div class="opts"><button class="opt" data-act="hold" data-af>Hold: ' + esc(pl.ans) + '</button><button class="opt" data-act="giveIn">Let the Loop have this one.</button></div>' +
          '<div class="fb" role="status">' + (m.pfb ? '<p class="no">' + esc(m.pfb) + '</p>' : '') + '</div>';
      } else { body += quizHTML('l', sp.last.prompt, sp.last.opts); }
    }
    return head + body + (m.active ? lifeline(m) : '') + bookFor(mv.book);
  };

  function testimonyHTML(sp) {
    var m = S.m;
    if (m.phase === 'name') {
      return '<p class="prompt">First, in your head only, name what the Loop is claiming. Don’t say it out loud. The book says naming it audibly can impress it upon the thought.</p>' +
        '<p class="small">“…by naming it audibly, you are liable under some circumstances to impress it upon the thought.” (S&amp;H, pp. 410:22–420:9)</p><div class="btns"><button class="btn" data-act="named" data-af>I’ve named it, quietly</button></div>';
    }
    var h = '<p class="prompt">Tap a card. Is it <b>testimony</b> to object to, or a <b>real feeling</b> to honor?</p><div class="cards">';
    sp.testimony.forEach(function (c, i) {
      var r = m.res[i];
      if (r) { h += '<div class="tcard done"><b>' + (c.real ? 'Honored' : 'Objection!') + '</b>' + esc(c.real ? 'Real feelings are welcome. You don’t have to fight having them. The claim about what they mean is the testimony.' : c.truth) + '</div>'; }
      else { h += '<button class="tcard' + (m.sel === i ? ' sel' : '') + '" data-act="tcard" data-i="' + i + '">“' + esc(c.say) + '”</button>'; }
    });
    h += '</div>';
    if (m.sel !== null && m.sel !== undefined) { h += '<div class="choose"><button class="btn" data-act="objection" data-af>Objection!</button><button class="btn btn-alt" data-act="honor">Honor it</button></div>'; }
    h += '<div class="fb" role="status">' + (m.tfb ? '<p class="' + (m.tfb.ok ? 'ok' : 'no') + '">' + esc(m.tfb.text) + '</p>' : '') + '</div>';
    return h;
  }

  VIEWS.spellwin = function () {
    var sp = SPELLS[S.si], st = S.spells[sp.id];
    return '<p class="eyebrow">Spell broken</p><h2 data-focus>Dust to dust!</h2><p><span class="badge">' + esc(sp.badge) + '</span> · ' + st.light + ' Light from this spell</p>' +
      '<p>“Truth has but one reply to all error.” (S&amp;H 545:27) The Loop gave you a loud claim. You looked again and it had nothing behind it.</p><p><b>That’s progress, and progress is a law of God.</b> “In Christian Science there is never a retrograde step, never a return to positions outgrown.” (S&amp;H 74:29–30)</p>' +
      '<div class="curtain"><b>Curtain line · read it together</b>“' + esc(CURTAIN[sp.id]) + '”<small>Stage direction: full voice, hands up, then a beat of silence before anyone breaks. The Loop’s only power was the audience believing it. Now the house lights are on.</small></div>' +
      plankBox(sp.id) +
      '<div class="huddle"><b>Take it home</b>' + esc(sp.home) + '</div>' +
      '<details><summary>Heart check (optional)</summary><p>' + esc(sp.heart) + '</p><blockquote><p>“' + esc(Q.s13.q) + '”</p><cite>' + esc(Q.s13.r) + '</cite></blockquote><p class="small">This is housekeeping, never blame. Struggling to heal is never a sign of failure. In the trial, the one on trial is the verdict, not you.</p></details>' +
      '<p class="small">Disagree with Ray, or with the book? Say so out loud. Ray is still learning too.</p>' +
      '<div class="btns"><button class="btn" data-act="tomap" data-af>Back to the map</button></div>';
  };

  /* finale */
  VIEWS.finale = function () {
    var f = S.fin, h = '<p class="eyebrow">The finale · Revelation 12</p><h2 data-focus>The Red Dragon</h2>' +
      '<p class="goal">“This dragon stands for the sum total of human error.” (S&amp;H 563) Seven heads, seven claims. Match each one with the truth that unmasks it.</p><div class="hlist">';
    DRAGON.forEach(function (d, i) {
      if (f.solved[i]) { h += '<div class="head gone"><span class="n">&#10003;</span><span>' + esc(d.t) + ' <i>(' + esc(d.r) + ')</i></span></div>'; }
      else { h += '<button class="head' + (f.sel === i ? ' sel' : '') + '" data-act="head" data-i="' + i + '"><span class="n">' + (i + 1) + '</span><span>“' + esc(d.c) + '”</span></button>'; }
    });
    h += '</div>';
    if (f.sel !== null) {
      var ord = f.ord[f.sel];
      h += '<p class="prompt">Which truth answers head ' + (f.sel + 1) + '?</p><div class="opts">' + ord.map(function (i) { return '<button class="opt" data-act="truth" data-i="' + i + '" data-af>' + esc(DRAGON[i].t) + '</button>'; }).join('') + '</div>';
    }
    h += '<div class="fb" role="status">' + (f.fb ? '<p class="' + (f.fb.ok ? 'ok' : 'no') + '">' + esc(f.fb.text) + '</p>' : '') + '</div><p class="links"><button class="link" data-act="tomap">Back to the map</button></p>';
    return h;
  };
  VIEWS.findone = function () {
    return '<p class="eyebrow">The dragon is cast out</p><h2 data-focus>Dust shall be the serpent’s meat</h2>' +
      '<blockquote><p>“' + esc(Q.a10.q) + '”</p><cite>' + esc(Q.a10.r) + '</cite></blockquote><blockquote><p>“' + esc(Q.a7.q) + '”</p><cite>' + esc(Q.a7.r) + '</cite></blockquote><blockquote><p>“Behold, I give unto you power to tread on serpents and scorpions, and over all the power of the enemy: and nothing shall by any means hurt you.”</p><cite>Luke 10:19</cite></blockquote>' +
      '<blockquote><p>“Fear not, little flock; for it is your Father’s good pleasure to give you the kingdom.”</p><cite>Luke 12:32</cite></blockquote>' +
      '<div class="btns"><button class="btn" data-act="card" data-af>See my Spellbreaker card</button></div>';
  };

  /* Your Spell: the player writes their own claim and walks it through the five moves. Memory only. */
  VIEWS.mine = function () {
    var m = S.mine, st = MINE[m.step], v = m.v[st.k] || '', last = m.step === MINE.length - 1;
    return '<div class="pips">' + MINE.map(function (_, i) { return '<i class="' + (i < m.step ? 'done' : i === m.step ? 'cur' : '') + '"></i>'; }).join('') + '</div>' +
      '<p class="eyebrow">Your Spell · step ' + (m.step + 1) + ' of ' + MINE.length + '</p><h2 data-focus>' + esc(st.t) + '</h2><p>' + esc(st.p) + '</p>' +
      (S.mode === 'crew' ? '<p class="role">Everyone writes their own. Share if you want to. Never required.</p>' : '') +
      '<textarea id="mi" maxlength="240" placeholder="' + esc(st.ph) + '" aria-label="' + esc(st.t) + '">' + esc(v) + '</textarea>' +
      (m.step === 0 ? '<p class="small safe"><b>If what’s whispering feels dangerous or too heavy to carry, stop here and tell a trusted adult right now.</b> That’s the strongest move in the game.</p>' : '') +
      '<p class="small">What you type stays on this screen. It isn’t saved or sent.</p>' +
      '<div class="btns"><button class="btn" data-act="minenext">' + (last ? 'Break the spell!' : 'Continue (+2 Light)') + '</button><button class="btn btn-ghost" data-act="mineskip">Skip this one</button></div>' +
      (st.book.length ? bookFor(st.book) : '') + '<p class="links"><button class="link" data-act="tomap">Back to the map</button></p>';
  };
  VIEWS.minewin = function () {
    var v = S.mine.v;
    return '<p class="eyebrow">Your spell, broken</p><h2 data-focus>In your own words</h2><p><span class="badge">Author</span> · you wrote this one yourself.</p>' +
      (v.stand ? '<div class="curtain"><b>Your curtain line · read it out loud</b>“' + esc(v.stand) + '”<small>Stage direction: say it to the room like you mean it, then hold the silence.</small></div>' : '') +
      '<p>“In Christian Science there is never a retrograde step, never a return to positions outgrown.” (S&amp;H 74:29–30) Progress is a law of God, and you just made some.</p>' +
      plankBox('mine') + '<p class="small">Take a screenshot if you want to keep it. Nothing was saved.</p>' +
      '<div class="btns"><button class="btn" data-act="tomap" data-af>Back to the map</button></div>';
  };

  /* Spotlight: acts of love, delivered like a final scene */
  VIEWS.spot = function () {
    var sp = S.spot, crew = S.mode === 'crew', n = crew ? S.crew.n : 1, h;
    if (sp.i >= n) {
      return '<p class="eyebrow">Spotlight round</p><h2 data-focus>House lights up</h2><p>' + (crew ? 'Everyone said something true and kind, and everyone heard something true and kind. That’s the bridge.' : 'Now send it, or say it today. That’s the bridge.') + '</p><p class="small">Nothing was recorded. Only the people in the room heard it.</p><div class="btns"><button class="btn" data-act="tomap" data-af>Back to the map</button></div>';
    }
    var prompt = LOVE[sp.order[sp.p % LOVE.length]];
    if (crew) {
      var f = sp.i % n, t = (sp.i + 1) % n, fn = S.crew.names[f] || ('Player ' + (f + 1)), tn = S.crew.names[t] || ('Player ' + (t + 1));
      var line = (f + 1 === S.crew.me) ? 'Your turn to speak: say it out loud, eye contact, full commitment.' : ((t + 1 === S.crew.me) ? 'You’re in the spotlight. Your only job: receive it, then say “thank you.”' : 'Audience: listen like it’s the last scene of the show.');
      h = '<p class="eyebrow">Spotlight round · ' + (sp.i + 1) + ' of ' + n + '</p><h2 data-focus>Say something true and kind</h2><p class="stagedir"><b>Stage direction</b>No villains in this scene. Just the people in this room. Play it real, warm and quiet.</p>' +
        '<div class="spot"><b>' + esc(fn) + ' → ' + esc(tn) + '</b>' + esc(prompt) + '</div><p class="role' + ((f + 1 === S.crew.me) ? ' me' : '') + '">' + line + '</p>' +
        '<div class="btns"><button class="btn" data-act="spotnext" data-af>Done · next</button><button class="btn btn-ghost" data-act="spotshuffle">A different prompt</button></div>';
    } else {
      h = '<p class="eyebrow">Spotlight round</p><h2 data-focus>Say something true and kind</h2><p class="goal">Pick someone you love, or someone who could use it today. Then:</p><div class="spot"><b>Your prompt</b>' + esc(prompt) + '</div>' +
        '<div class="btns"><button class="btn" data-act="spotnext" data-af>I’ll say or send it today (+1 Light)</button><button class="btn btn-ghost" data-act="spotshuffle">A different prompt</button></div>';
    }
    return h + '<p class="links"><button class="link" data-act="tomap">Back to the map</button></p>';
  };

  /* card */
  VIEWS.card = function () {
    var badges = SPELLS.filter(function (x) { return S.spells[x.id].done; }).map(function (x) { return '<span>' + esc(x.badge) + '</span>'; });
    if (S.fin.done) { badges.push('<span>Dragon Caster</span>'); }
    var meds = Object.keys(S.medals).map(function (id) { return '<span>' + esc(MEDALS[id][0]) + '</span>'; });
    var plk = Object.keys(S.planks).map(function (id) { return '<li>' + esc(S.planks[id]) + '</li>'; });
    var who = S.mode === 'crew' ? (S.crew.name || 'Our crew') : 'Spellbreaker';
    return '<p class="eyebrow">Curtain call</p><h2 data-focus>Take a bow, Spellbreaker</h2>' +
      '<div class="sbcard"><p class="rk">' + esc(who) + '</p><p class="big">' + S.light + ' Light</p><p class="rk">Rank: ' + rank(S.light) + '</p><div class="bg">' + (badges.join('') || '<span>Just getting started</span>') + '</div><p class="rule">Progress is a law of God. There is no retrograde step.</p>' +
      (S.mine.v.stand ? '<p class="rule">My curtain line: “' + esc(S.mine.v.stand) + '”</p>' : '') + '</div>' +
      (meds.length ? '<p class="small"><b>Medals</b></p><div class="medals">' + meds.join('') + '</div>' : '') +
      bridgeHTML() + (plk.length ? '<div class="pledges"><b>This week I’ll</b><ul>' + plk.join('') + '</ul></div>' : '') +
      '<p class="small">Take a screenshot to keep it. Nothing was saved. Light is just for fun, and nobody fails at prayer.</p>' +
      '<div class="btns">' + (navigator.share ? '<button class="btn" data-act="share">Share the game</button>' : '') + '<button class="btn btn-alt" data-act="tomap">Back to the map</button><button class="btn btn-ghost" data-act="restart">Play again from the start</button></div>';
  };

  /* reference screens */
  VIEWS.tmap = function () {
    var h = '<p class="eyebrow">Under the hood</p><h2 data-focus>How the game is a treatment</h2><p class="goal">Every move is a step of the order of care in the “Mental Treatment Illustrated” passages of <em>Science and Health</em>, turned into a game and practiced on ordinary fears, not illness.</p>';
    h += bookFor(['s0'], 'Step 0 · The ethic that frames everything');
    MOVES.forEach(function (m, i) { h += bookFor(m.book, (i + 1) + ' · ' + m.name); });
    h += bookFor(['s13'], 'Step 13 · Heart check (after each spell)') + bookFor(['s16'], 'Step 16 · “Call in help” (once per spell)') + bookFor(['a5', 'a7', 'a6', 'a8', 'a9', 'a10', 'a11'], 'Progress, and no retrograde step');
    return h + '<div class="btns"><button class="btn" data-act="back" data-af>Back</button></div>';
  };
  VIEWS.teacher = function () {
    return '<p class="eyebrow">For the teacher</p><h2 data-focus>Running Break the Spell</h2>' +
      '<details open><summary>Timing</summary><table><tr><th>25–30 min</th><td>Welcome and meet Ray (4) · Rod warm-up (3) · two spells (6 each) · finale (6)</td></tr><tr><th>45 min</th><td>All four spells, finale, and a talk-it-over at the end</td></tr><tr><th>Younger kids</th><td>Rod warm-up and spells 1–2; read the choices aloud together</td></tr></table></details>' +
      '<details><summary>Crew mode</summary><p>Everyone opens the site on their own phone and picks “Play with a crew” with the same settings (and their own player number). Nothing syncs, so the roles carry it: every move, one player leads out loud (steadying breaths, judge, friend, cross-examiner, anchor) while the others play along and back them up. A 30-second huddle follows each move.</p></details>' +
      '<details><summary>How it connects to this week’s lesson</summary><table><tr><th>Too-Big</th><td>Section 1: Moses, the rod and the serpent; evil is not power</td></tr><tr><th>Everybody-Knows</th><td>Section 2: Herod’s subtlety; the lie “in the name of good”</td></tr><tr><th>One-More-Time</th><td>Section 2: human will, an animal propensity</td></tr><tr><th>Back-to-Square-One</th><td>Sections 3–5: progress is a law of God; there is no retrograde step (Luke 2:52; II Cor. 3:18)</td></tr><tr><th>Finale</th><td>Section 5: the red dragon cast out; dust to dust</td></tr></table></details>' +
      '<details><summary>Love and bridges, built in</summary><p><b>Lay a plank.</b> After each spell, players choose one real act of love for the week, and the planks build a bridge on the map. <b>Your Spell</b> lets players write the claim that actually whispers at them, in their own words (memory only, never saved). <b>Spotlight</b> has each player say something true and kind to the next, like a final scene. The adults wrote the first four spells; invite students to write the next ones, and to tell Ray where Ray got it wrong.</p></details>' +
      '<details><summary>Guardrails (built in on purpose)</summary><p>The game practices on everyday fears, labels, habits and bad days. It makes no medical claims and never asks anyone to choose prayer over a doctor. Real feelings are honored, not denied. “Call in help” earns Light, so asking for help is a win. The Heart check is housekeeping, never blame; struggling to heal is never a sign of failure.</p></details>' +
      '<details><summary>Sources, and what to verify</summary><p>Lesson citations (page and line) come from the Quarterly. Treatment quotations are word for word from the shared “Mental Treatment Illustrated” passages and cite the page span they fall within (pp. 410:22–420:9, 430:13–440:7, 440:8–442:32); the “no retrograde step” lines (74:29–30, 442:18–19, 296:28–30) use the line numbers already on /put-it-to-work/three-degrees. “Progress is the law of God…” is cited to p. 233 only: add its line from your own copy. Narrow the treatment spans the same way.</p></details>' +
      '<div class="btns"><button class="btn" data-act="back" data-af>Back</button></div>';
  };

  /* ------------------------------------------------------------------ flow */
  var backTo = 'welcome';
  function enterScreen(name) {
    S.screen = name;
    switch (name) {
      case 'welcome': setStage({ mood: 'calm', mode: 'swirl', rod: 'staff', grip: 100 }); say('ray', 'Hi! I’m Ray. Something’s whispering at me, and I could use a friend to look again with me.'); break;
      case 'crewform': setStage({ mood: 'beam', mode: 'ray' }); say('ray', 'A crew! Even better. Nobody should face a Loop alone.'); break;
      case 'meet': setStage({ mood: 'calm', mode: 'ray', rod: 'staff' }); say('ray', MEET[S.intro.page].ray); break;
      case 'rod': setStage({ mood: 'calm', mode: 'rod', rod: S.intro.cast && !S.intro.solved ? 'snake' : 'staff' }); say('ray', S.intro.solved ? 'It was my rod the whole time!' : (S.intro.cast ? 'AAAH. It’s a… serpent?!' : 'This is my staff. God’s about to ask me to cast it down. Eep.')); break;
      case 'map': setStage({ mood: 'beam', mode: 'ray', rod: 'staff' }); say('ray', doneCount() ? 'Look at that Light! Which spell next?' : 'Four spells are out there, and a dragon. Pick one!'); break;
      case 'spellintro': setStage({ mood: 'worried', mode: 'swirl', rod: 'staff', grip: 100 }); say('swirl', SPELLS[S.si].whisper); break;
      case 'mine': setStage({ mood: 'calm', mode: 'swirl', rod: 'staff', grip: 100 }); say('ray', MINE[S.mine.step].ray); break;
      case 'spot': setStage({ mood: 'beam', mode: 'ray' }); say('ray', 'Last scene. No villains. Just the people in this room.'); break;
      case 'tmap': case 'teacher': setStage({ show: false }); break;
      case 'finale': setStage({ mood: 'brave', mode: 'dragon', grip: 100 }); say('swirl', 'I am the sum of all your fears. Seven heads. Good luck.'); updateHeads(); break;
      case 'card': setStage({ mood: 'beam', mode: 'ray' }); say('ray', 'You did it! I’ve never felt this bright.'); break;
    }
    render({ top: true, focus: 'heading' });
  }
  function updateHeads() { var hs = stage.querySelectorAll('#heads i'), i; for (i = 0; i < hs.length; i++) { hs[i].className = S.fin.solved[i] ? 'off' : ''; } }
  function startMove() {
    var mv = MOVES[S.mi]; S.m = { phase: mv.id === 'fear' ? 'breathe' : mv.id === 'testimony' ? 'name' : 'quiz', wrong: 0, q: {}, done: false, taps: 0, res: {}, sel: null, pulse: 0 };
    S.screen = 'move'; setStage({ mood: 'brave', mode: 'swirl', grip: S.grip }); say('ray', mv.ray); render({ top: true, focus: 'heading' });
  }
  function finishMove() {
    var m = S.m, n = Math.max(1, 3 - m.wrong); m.earned = n; m.done = true; addLight(n); var mid = MOVES[S.mi].id; if (m.wrong === 0 && mid === 'stand') { award('tender'); } if (m.wrong === 0 && mid === 'last') { award('anchor'); } S.grip = Math.max(0, 100 - 20 * (S.mi + 1));
    setStage({ mood: 'beam', grip: S.grip }); say('ray', n === 3 ? 'Clean move! The Loop’s grip just loosened.' : 'Nicely done. Every look-again counts.'); buzz(30);
    render({ focus: 'af' });
  }
  function winSpell() {
    var sp = SPELLS[S.si]; S.spells[sp.id].done = true; S.screen = 'spellwin'; setStage({ mood: 'beam', mode: 'swirl', grip: 0 }); say('ray', 'We did it! Look: it’s just dust.'); render({ top: true, focus: 'heading' }); burst(); buzz([30, 40, 60]);
  }
  function startSpell(i) { S.si = i; S.mi = 0; S.grip = 100; S.screen = 'spellintro'; enterScreen('spellintro'); }

  /* ------------------------------------------------------------------ actions */
  function pickAnswer(key, i) {
    var m = S.m, st = m.q[key], o = m.activeOpts[i], mv = MOVES[S.mi];
    if (!st || st.solved) { return; }
    if (i === 0) {
      st.solved = true; st.fb = { ok: true, text: o.fb }; m.lastFb = o.fb; setStage({ mood: 'beam' }); say('ray', o.fb); buzz(20);
      if (mv.id === 'sentence') { m.phase = 'gavel'; render({ focus: 'af' }); return; }
      if (mv.id === 'last') { m.phase = 'pulse'; m.pulse = 0; render({ focus: 'af' }); return; }
      finishMove();
    } else {
      st.tried.push(i); m.wrong++; st.fb = { ok: false, text: o.fb }; setStage({ mood: 'worried' }); say('swirl', 'Ooh, pick that one. Pick that one.'); render({ focus: 'af' });
      setTimeout(function () { if (S.screen === 'move') { setStage({ mood: 'calm' }); say('ray', 'Look again. You’ve got this.'); } }, 1400);
    }
  }
  var ACT = {
    solo: function () { S.mode = 'solo'; S.intro.page = 0; enterScreen('meet'); },
    crewform: function () { enterScreen('crewform'); },
    crewgo: function () {
      var nm = document.getElementById('cn').value, n = parseInt(document.getElementById('cc').value, 10) || 3, me = parseInt(document.getElementById('cm').value, 10) || 1;
      var names = document.getElementById('cl').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 8);
      if (names.length >= 2) { n = names.length; }
      if (me > n) { me = n; }
      S.mode = 'crew'; S.crew = { name: nm.trim(), n: n, me: me, names: names }; S.intro.page = 0; enterScreen('meet');
    },
    home: function () { enterScreen('welcome'); },
    skip: function () { enterScreen('map'); },
    teacher: function () { backTo = S.screen; enterScreen('teacher'); },
    tmap: function () { backTo = S.screen; enterScreen('tmap'); },
    back: function () { enterScreen(backTo || 'welcome'); },
    meetnext: function () { if (S.intro.page < 2) { S.intro.page++; enterScreen('meet'); } else { S.intro.cast = false; S.intro.solved = false; enterScreen('rod'); } },
    cast: function () { S.intro.cast = true; enterScreen('rod'); setStage({ mood: 'worried' }); },
    rodpick: function (el) {
      var k = el.getAttribute('data-k'), r = S.intro;
      if (k === 'look') { r.solved = true; S.prologue = true; addLight(3); award('look'); enterScreen('rod'); setStage({ mood: 'beam', rod: 'staff' }); buzz(30); return; }
      r.cls = 'no'; r.fb = k === 'run' ? 'Moses ran too! (Exodus 4:3) That’s what fear does. But wisdom said: come back.' : 'Wrestling it with will-power is a fight you don’t need. Wisdom said: handle it, calmly.';
      say('ray', r.fb); setStage({ mood: 'worried' }); render({ focus: 'af' });
    },
    tomap: function () { enterScreen('map'); },
    spell: function (el) { startSpell(parseInt(el.getAttribute('data-i'), 10)); },
    surprise: function () {
      var left = SPELLS.map(function (s, i) { return i; }).filter(function (i) { return !S.spells[SPELLS[i].id].done; });
      if (left.length) { startSpell(left[Math.floor(Math.random() * left.length)]); } else if (!S.fin.done && doneCount() >= 2) { ACT.finale(); } else { enterScreen('card'); }
    },
    startspell: function () { startMove(); },
    breath: function () {
      var m = S.m; if (m.breathing) { return; } m.breathing = true; say('ray', 'In… and out.'); render({ focus: 'af' });
      setTimeout(function () { if (S.screen !== 'move' || S.m !== m) { return; } m.breathing = false; m.taps++; if (m.taps >= 3) { m.phase = 'quiz'; award('steady'); setStage({ mood: 'calm' }); say('ray', 'Steady. Now: what quiet reassurance do we say first?'); } render({ focus: 'af' }); }, 4800);
    },
    pick: function (el) { pickAnswer(el.getAttribute('data-key'), parseInt(el.getAttribute('data-i'), 10)); },
    gavel: function () { var m = S.m; m.lastFb = 'Delay the execution. The prisoner is not guilty.'; award('gavel'); finishMove(); },
    named: function () { award('named'); S.m.phase = 'cards'; say('ray', 'Good. Now, objection!'); render({ focus: 'heading' }); },
    tcard: function (el) { S.m.sel = parseInt(el.getAttribute('data-i'), 10); S.m.tfb = null; render({ focus: 'af' }); },
    objection: function () { testify(false); },
    honor: function () { testify(true); },
    hold: function () {
      var m = S.m, sp = SPELLS[S.si]; m.pfb = ''; m.pulse++; setStage({ mood: 'brave', grip: Math.max(0, S.grip - m.pulse * 4) }); buzz(20);
      say('ray', sp.last.pulses[m.pulse - 1].ans);
      if (m.pulse >= 3) { m.lastFb = 'Held. The Loop pushed three times. Love had the last word.'; finishMove(); } else { render({ focus: 'af' }); }
    },
    giveIn: function () { S.m.wrong++; S.m.pfb = 'That feels like relief for a second. Look again: you’ve stood this far. Hold your ground.'; setStage({ mood: 'worried' }); say('swirl', 'Come on. Just this once.'); render({ focus: 'af' }); },
    next: function () { if (S.mi < 4) { S.mi++; startMove(); } else { winSpell(); } },
    help: function () {
      var sp = SPELLS[S.si], m = S.m; S.spells[sp.id].help = true; addLight(1); award('help'); S.spells[sp.id].light += 0;
      if (S.mode === 'crew') { m.helpMsg = '+1 Light for asking. Huddle with your crew for 20 seconds, then choose.'; }
      else {
        m.helpMsg = '+1 Light for asking. Ray crossed one answer off. If something feels bigger than a game, a trusted friend or adult is a great next call.';
        var st = m.active && m.q[m.active];
        if (st && !st.solved) { var cands = st.ord.filter(function (i) { return i !== 0 && st.tried.indexOf(i) < 0 && st.gone.indexOf(i) < 0; }); if (cands.length > 1) { st.gone.push(cands[0]); } }
      }
      say('ray', 'Good call. Asking for help is part of the practice.'); render({ focus: 'af' });
    },
    plank: function (el) { var id = el.getAttribute('data-id'); S.planks[id] = MISSIONS[id][parseInt(el.getAttribute('data-i'), 10)]; layPlank(); },
    plankown: function (el) { var id = el.getAttribute('data-id'), v = (document.getElementById('own').value || '').trim(); if (!v) { say('ray', 'Type one kind thing you’ll do, or pick one above.'); return; } S.planks[id] = v; layPlank(); },
    mine: function () { S.mine.step = 0; enterScreen('mine'); },
    minenext: function () {
      var st = MINE[S.mine.step], v = (document.getElementById('mi').value || '').trim();
      if (!v) { say('ray', 'Even one word counts. Or tap “Skip this one.”'); return; }
      S.mine.v[st.k] = v; addLight(2); mineAdvance();
    },
    mineskip: function () { mineAdvance(); },
    spot: function () { var o = [0, 1, 2, 3, 4, 5]; S.spot = { i: 0, rounds: S.spot.rounds, p: 0, order: shuffle(o) }; enterScreen('spot'); },
    spotnext: function () { addLight(1); S.spot.i++; S.spot.p++; S.spot.rounds++; var n = S.mode === 'crew' ? S.crew.n : 1; if (S.spot.i >= n) { award('spot'); setStage({ mood: 'beam' }); say('ray', 'That was the best scene of the day.'); buzz([30, 40, 60]); } render({ top: true, focus: 'heading' }); },
    spotshuffle: function () { S.spot.p++; render({ focus: 'af' }); },
    finale: function () { enterScreen('finale'); },
    head: function (el) {
      var f = S.fin, i = parseInt(el.getAttribute('data-i'), 10), pool = shuffle(DRAGON.map(function (_, k) { return k; }).filter(function (k) { return k !== i; })).slice(0, 2);
      f.sel = i; f.fb = null; f.ord[i] = shuffle([i].concat(pool)); render({ focus: 'af' });
    },
    truth: function (el) {
      var f = S.fin, i = parseInt(el.getAttribute('data-i'), 10), h = f.sel; f.tries[h] = (f.tries[h] || 0);
      if (i === h) {
        f.solved[h] = true; addLight(f.tries[h] === 0 ? 2 : 1); f.sel = null; f.fb = { ok: true, text: 'Head ' + (h + 1) + ' is dust. ' + DRAGON[h].r }; updateHeads(); setStage({ mood: 'beam' }); say('ray', 'One head down!'); buzz(25);
        if (Object.keys(f.solved).length >= 7) { f.done = true; S.screen = 'findone'; render({ top: true, focus: 'heading' }); burst(); setStage({ mood: 'beam' }); say('ray', 'The dragon is nothing but dust!'); return; }
      } else { f.tries[h]++; f.fb = { ok: false, text: 'Not that one. That truth belongs to a different head. Look again.' }; setStage({ mood: 'worried' }); say('swirl', 'Wrong one, wrong one…'); }
      render({ focus: 'af' });
    },
    card: function () { enterScreen('card'); },
    share: function () { try { navigator.share({ title: 'Break the Spell, with Ray', url: 'https://www.spirituallessonplans.org/break-the-spell' }); } catch (e) { /* ignore */ } },
    restart: function () { S = fresh(); lightEl.textContent = '0'; enterScreen('welcome'); }
  };
  function testify(honor) {
    var m = S.m, sp = SPELLS[S.si], i = m.sel, c = sp.testimony[i];
    if (i === null || i === undefined) { return; }
    var right = honor === !!c.real;
    if (right) { if (honor) { award('honor'); } m.res[i] = true; m.sel = null; m.tfb = { ok: true, text: c.real ? 'Yes. Feelings are welcome. You can honor them without believing what the Loop says they mean.' : 'Objection sustained.' }; setStage({ mood: 'beam' }); say('ray', c.real ? 'Real feelings get a seat at the table.' : c.truth); buzz(20); }
    else { m.wrong++; m.tfb = { ok: false, text: honor ? 'That one’s the Loop’s testimony, a claim about what things mean. Object to it.' : 'That one’s a real feeling. You don’t have to fight having it. Honor it.' }; setStage({ mood: 'worried' }); }
    if (Object.keys(m.res).length >= 4) { m.lastFb = 'The testimony fell apart, and the feeling got honored. That’s the balance.'; finishMove(); return; }
    render({ focus: 'af' });
  }

  function layPlank() {
    addLight(2); buzz(25); setStage({ mood: 'beam' }); say('ray', 'A plank! The bridge reaches one more person.');
    if (Object.keys(S.planks).length >= 3) { award('bridge'); }
    render({ focus: 'af' });
  }
  function mineAdvance() {
    var m = S.mine; m.step++;
    if (m.step >= MINE.length) {
      m.done = true; addLight(3); award('author'); S.screen = 'minewin'; setStage({ mood: 'beam', mode: 'swirl', grip: 0 }); say('ray', 'You wrote it and you broke it. That’s all yours.');
      render({ top: true, focus: 'heading' }); burst(); buzz([30, 40, 60]); return;
    }
    setStage({ mood: 'brave', grip: Math.max(0, 100 - Math.round(m.step * 100 / MINE.length)) }); say('ray', MINE[m.step].ray);
    render({ top: true, focus: 'heading' });
  }

  app.addEventListener('click', function (e) {
    var el = e.target; while (el && el !== app && !(el.getAttribute && el.getAttribute('data-act'))) { el = el.parentNode; }
    if (!el || el === app) { return; }
    var fn = ACT[el.getAttribute('data-act')]; if (fn) { fn(el); }
  });

  buildStage();
  enterScreen('welcome');
})();
