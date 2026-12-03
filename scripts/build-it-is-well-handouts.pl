#!/usr/bin/perl
#
# Builds the one-page keepsake handouts for "It Is Well (Is It?)"
# (assets/materials/it-is-well/handout-<band>-full.html).
#
# Like build-flow-handouts.pl (rescue-or-faith), the layout IS the handout:
# an open door, an affirmation, two ways to say "It is well," the three moves
# as illustrated steps, and write-in lines. Wording differs by band, so each
# band's content lives below as data and one template renders them all.
# The wallet cards are separate (build-text-handouts.pl it-is-well).
#
# Run: perl scripts/build-it-is-well-handouts.pl
#
use strict;
use warnings;
use utf8;
use File::Basename qw(dirname);
use Cwd qw(abs_path);

my $ROOT = abs_path(dirname(__FILE__) . '/..');
my $OUT = "$ROOT/assets/materials/it-is-well";

my %LABEL = ('5-8' => 'K–2', '8-11' => 'Grades 3–5', '11-14' => 'Grades 6–8', '14-21' => 'Teen', '21-plus' => 'Adult');

# Moves: [name, line, "try saying"]
my %B = (
  '5-8' => {
    title => 'A Little Room for the Truth',
    frame => 'A kind woman made a little room for a friend: a bed, a table, a stool, and a candle. Later, a friend made room for her true feelings too.',
    affirm => 'You don’t have to be fine to be loved.',
    affirm_sub => 'There’s room for the real you here.',
    quote => '…thou openest thine hand, they are filled with good.',
    cite => 'Psalms 104:28, KJV',
    two_head => 'Two ways to say “I’m fine”',
    end => ['“I’m FINE!”', 'Said fast, with a sad face.'],
    start => ['“Here’s how I really feel.”', 'Said true, to someone who stays.'],
    moves => [
      ['Tell it true', 'Hand on your heart.', 'Here’s how I really feel.'],
      ['Ask', 'Open your hands.', 'How are you, really?'],
      ['Stay', 'Sit close and be still.', 'I’m right here.'],
    ],
    write => ['Draw your little room here: a bed, a table, a stool, a candle.', 'Someone who makes room for me:'],
    draw => 1,
    safety => 'If someone is hurting you, tell a grown-up you trust. That’s the bravest true thing of all.',
    pull => 'There’s room for the truth here.',
  },
  '8-11' => {
    title => 'Room for the True Thing',
    frame => '“Fine” is the fastest word there is. This page slows it down.',
    affirm => 'You don’t have to be fine to be loved.',
    affirm_sub => 'God made you good before you did anything. That’s why it’s safe to tell the truth.',
    quote => '…thou openest thine hand, they are filled with good.',
    cite => 'Psalms 104:28, KJV',
    two_head => 'Two ways to say “It is well”',
    end => ['To end a conversation', '“Fine.” “Nothing.” “I’m good.” Said fast, to get past someone.'],
    start => ['To start one', '“Can I tell you how it really is?” Said kindly, to someone who makes room.'],
    moves => [
      ['Say the true thing, kindly', 'Not mean. Not the whole speech. Just true.', 'Honestly, I felt left out.'],
      ['Ask before you argue', 'Be curious first.', 'What happened? How are you, really?'],
      ['Stay', 'Don’t push it away. Don’t walk off.', 'I’m still here.'],
    ],
    write => ['Someone I could have a real talk with:', 'The true thing, said kindly:'],
    safety => 'If someone is hurting you or you feel unsafe, tell a grown-up you trust. That’s the most important true thing.',
    pull => 'Say it kindly. Ask first. Stay.',
  },
  '11-14' => {
    title => 'Room for the True Thing',
    frame => 'The “I’m fine” streak is exhausting. You don’t have to keep it alive.',
    affirm => 'God made you upright before any of it.',
    affirm_sub => 'You don’t have to perform to be worth something. So you can afford to be honest.',
    quote => 'Lo, this only have I found, that God hath made man upright; but they have sought out many inventions.',
    cite => 'Ecclesiastes 7:29, KJV',
    two_head => 'Two ways to say “It is well”',
    end => ['To end a conversation', '“I’m fine.” Said to get past someone. Gehazi’s move: push the hard thing away.'],
    start => ['To start one', '“It’s not really fine. Can I tell you?” Elisha’s move: “Let her alone.” Make room.'],
    moves => [
      ['Say the true thing, kindly', 'Not the cruel thing. Not the whole speech. The true thing.', 'I’ve missed you lately, and it’s been bugging me.'],
      ['Ask before you argue', 'Curiosity before conclusions.', 'What’s been going on for you?'],
      ['Stay', 'Don’t thrust it away. Don’t leave them alone with it.', 'I’m not going anywhere.'],
    ],
    write => ['One honest conversation I could start (a role, not a name):', 'The true thing, said kindly:'],
    safety => 'Honesty never means confronting someone unsafe. If someone is hurting you, the honest conversation is with a trusted adult.',
    pull => 'You don’t have to be your own cause. God is. So you can afford to tell the truth.',
  },
  '14-21' => {
    title => 'Room for the True Thing',
    frame => 'Tired of the treadmill? The way off isn’t a better pace. It’s an honest question.',
    affirm => q{You don’t have to be your own cause.},
    affirm_sub => 'That is, the one who has to make you, keep you going, and prove you’re worth something. God is the cause of you. Completeness is found, not manufactured. So you can afford to tell the truth, and to hear it.',
    quote => '…this understanding will expand into self-completeness, finding all in God, good, and needing no other consciousness.',
    cite => 'Science and Health, Mary Baker Eddy, p. 264:15',
    two_head => 'Two ways to say “It is well”',
    end => ['To end a conversation', 'The pretty bow. Polite, quick, alone. Gehazi “came near to thrust her away.”'],
    start => ['To start one', 'Faith that goes straight to where help is, and says the whole truth. Elisha: “Let her alone.”'],
    moves => [
      ['Say the true thing, kindly', 'Not the cruel thing. Not the whole speech. The true thing.', 'I don’t think I’m okay, and I want to tell you why.'],
      ['Ask before you argue', 'Curiosity before conclusions. Elisha’s first words were a question.', 'Help me understand where you’re coming from.'],
      ['Stay', 'Don’t thrust it away. Don’t leave them alone with it.', 'This is hard, and I’m still here.'],
    ],
    write => ['One honest conversation I’ll start this week (a role, not a name):', 'The true thing, said kindly:', 'One thing I’ll stop running for, just this week:'],
    safety => 'Honesty never means confronting someone unsafe. If someone is hurting you, the honest conversation is with a trusted adult.',
    pull => 'Truth isn’t fragile. Say the true thing kindly. Ask before you argue. Stay.',
  },
  '21-plus' => {
    title => 'Room for the True Thing',
    frame => 'Tired of the treadmill of the world? The answer is the honest seeking of Truth, and the uncomfortable conversations for good that come with it.',
    affirm => q{You don’t have to be your own cause. Truth isn’t fragile.},
    affirm_sub => 'God is the only cause: the source of who you are, and what keeps you going. So an honest question can’t threaten Truth, and an honest disagreement can’t threaten love.',
    quote => 'Honesty is spiritual power. Dishonesty is human weakness, which forfeits divine help.',
    cite => 'Science and Health, Mary Baker Eddy, p. 453:16-17',
    two_head => 'Two ways to say “It is well”',
    end => ['To end a conversation', 'The pretty bow any family, workplace, or community can fall into. Gehazi’s reflex: thrust it away.'],
    start => ['To start one', 'Faith and honesty together: “Did I not say, Do not deceive me?” Elisha made room.'],
    moves => [
      ['Say the true thing, kindly', 'Not the cruel thing, not the rehearsed speech. The true thing.', 'I love you, and I see this differently. Can we talk?'],
      ['Ask before you argue', 'Curiosity before conclusions.', 'What matters most to you about this?'],
      ['Stay', 'Don’t leave the conversation, or the relationship, because it was hard.', 'I’m not going anywhere.'],
    ],
    write => ['One uncomfortable conversation for good I’ll start (a role, not a name):', 'The true thing, said kindly:', 'One way I’ll make room for someone else’s honesty:'],
    safety => 'Safety first: an honest conversation never means confronting someone unsafe or staying where you’re being hurt.',
    pull => 'Say the true thing kindly. Ask before you argue. Stay.',
  },
);

sub esc { my ($s) = @_; $s //= ''; $s =~ s/&/&amp;/g; $s =~ s/</&lt;/g; $s =~ s/>/&gt;/g; $s =~ s/"/&quot;/g; $s }

my $DOOR = <<'SVG';
<svg class="door" viewBox="0 0 240 280" aria-hidden="true">
  <defs>
    <radialGradient id="g" cx="50%" cy="58%" r="60%"><stop offset="0" stop-color="#FBE3B4"/><stop offset=".6" stop-color="#E8A94C" stop-opacity=".45"/><stop offset="1" stop-color="#E8A94C" stop-opacity="0"/></radialGradient>
    <linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6E2"/><stop offset="1" stop-color="#F4C877"/></linearGradient>
  </defs>
  <circle cx="120" cy="160" r="118" fill="url(#g)"/>
  <path d="M58 250V112a62 62 0 0 1 124 0v138" fill="none" stroke="#CE8F34" stroke-width="6"/>
  <path d="M72 250V114a48 48 0 0 1 96 0v136z" fill="url(#l)"/>
  <path d="M168 114v136l-36 14V106c0-14 18-18 36 8z" fill="#362F4B"/>
  <circle cx="140" cy="188" r="3" fill="#E8A94C"/>
  <path d="M20 250h200" stroke="#8CA37E" stroke-width="2" stroke-linecap="round" opacity=".6"/>
  <path d="M30 250c4-14 8-20 14-24M44 250c-2-10 0-16 4-20M206 250c-4-14-8-20-14-24M196 250c2-10 0-16-4-20" stroke="#8CA37E" stroke-width="2.4" fill="none" stroke-linecap="round"/>
</svg>
SVG

my @ICON = (
  # heart
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/></svg>',
  # speech bubble with question
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H10l-4 3.5V16H4z"/><path d="M10 9.2c0-1.1.9-1.8 2-1.8s2 .7 2 1.7c0 1.2-2 1.3-2 2.7"/><circle cx="12" cy="13.6" r=".6" fill="currentColor"/></svg>',
  # two chairs / together
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="7" r="2.6"/><circle cx="16" cy="7" r="2.6"/><path d="M3.5 19c.5-3.4 2.3-5.5 4.5-5.5s4 2.1 4.5 5.5"/><path d="M11.5 19c.5-3.4 2.3-5.5 4.5-5.5s4 2.1 4.5 5.5"/></svg>',
);

my $ROOM = <<'SVG';
<svg class="room" viewBox="0 0 520 120" aria-hidden="true">
  <g fill="none" stroke="#CFC4AE" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 6">
    <path d="M30 100h110M40 100V72h90v28M40 80h90M48 72v-8h22v8"/>
    <path d="M190 100V60h90v40M180 60h110"/>
    <path d="M340 100V74h50v26M335 74h60"/>
    <path d="M455 100V64h20v36M460 64c0-8 10-8 10 0M465 54c-4-6 0-12 0-12s4 6 0 12z"/>
  </g>
</svg>
SVG

for my $band (sort keys %B) {
  my $d = $B{$band};
  my $moves = '';
  my $i = 0;
  for my $m (@{ $d->{moves} }) {
    $moves .= qq{      <div class="move"><span class="icon">$ICON[$i]</span><span class="num">@{[ $i + 1 ]}</span><h3>@{[ esc($m->[0]) ]}</h3><p>@{[ esc($m->[1]) ]}</p><p class="try"><span>Try:</span> “@{[ esc($m->[2]) ]}”</p></div>\n};
    $i++;
  }
  my $write = '';
  my @w = @{ $d->{write} };
  if ($d->{draw}) {
    my $first = shift @w;
    $write .= qq{      <div class="draw"><p>@{[ esc($first) ]}</p>$ROOM</div>\n};
  }
  $write .= qq{      <div class="line"><p>@{[ esc($_) ]}</p><span></span></div>\n} for @w;

  my $copy = join("\n",
    $d->{title}, '', $d->{frame}, '',
    "$d->{affirm} $d->{affirm_sub}", "“$d->{quote}” — $d->{cite}", '',
    $d->{two_head},
    "  $d->{end}[0]: $d->{end}[1]",
    "  $d->{start}[0]: $d->{start}[1]", '',
    'Three moves',
    (map { my $m = $d->{moves}[$_]; ($_ + 1) . ". $m->[0]. $m->[1] Try: “$m->[2]”" } 0 .. 2), '',
    (map { "$_ ________" } @{ $d->{write} }), '',
    $d->{safety}, '',
    $d->{pull}, '',
    'Spiritual Lesson Plans · spirituallessonplans.org · Free to use, adapt, and share · CC BY-SA 4.0',
  );

  my $html = <<"HTML";
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<!-- Generated by scripts/build-it-is-well-handouts.pl. Don't hand-edit. -->
<title>@{[ esc($d->{title}) ]} ($LABEL{$band} — full) — Spiritual Lesson Plans</title>
<meta name="robots" content="noindex, follow">
<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><circle cx=%2250%22 cy=%2250%22 r=%2245%22 fill=%22%23E8A94C%22/></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght\@0,9..144,300;0,9..144,400;0,9..144,600;1,9..144,400&family=Inter:wght\@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{ --cream:#FBF5EA; --gold:#E8A94C; --gold-deep:#CE8F34; --gold-text:#935F1A; --sage:#8CA37E; --sage-text:#3F5236; --sky:#A9C9D9; --ink:#362F4B; --ink-soft:rgba(54,47,75,.72); --rule:rgba(54,47,75,.16); }
*{ box-sizing:border-box; }
html,body{ margin:0; }
body{ background:#EAE2D2; font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; color:var(--ink); min-height:100vh; display:flex; flex-direction:column; align-items:center; }
.toolbar{ width:100%; background:var(--ink); color:var(--cream); padding:14px 20px; display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap; }
.toolbar a{ color:var(--cream); text-decoration:none; font-size:14px; opacity:.85; }
.toolbar a:hover{ opacity:1; text-decoration:underline; }
.toolbar-actions{ display:flex; gap:10px; flex-wrap:wrap; }
.toolbar button{ background:var(--gold); color:#3B2A0E; border:none; border-radius:4px; padding:9px 18px; font-weight:600; font-size:14px; cursor:pointer; }
.toolbar .copy-btn{ background:transparent; color:var(--cream); border:1.5px solid rgba(251,245,234,.55); }
.sheet-wrap{ padding:36px 16px 48px; width:100%; display:flex; justify-content:center; }
.sheet{ background:#fff; box-shadow:0 12px 40px rgba(0,0,0,.18); width:816px; max-width:100%; padding:40px 48px 30px; position:relative; overflow:hidden; }
.sheet::before{ content:""; position:absolute; top:-120px; right:-120px; width:360px; height:360px; border-radius:50%; background:radial-gradient(circle, rgba(232,169,76,.22), rgba(232,169,76,0) 70%); pointer-events:none; }

.top{ display:grid; grid-template-columns:1fr 150px; gap:20px; align-items:center; position:relative; }
.eyebrow{ font-size:10.5px; font-weight:600; letter-spacing:.16em; text-transform:uppercase; color:var(--gold-text); margin:0 0 8px; }
h1{ font-family:"Fraunces",Georgia,serif; font-weight:400; font-size:34px; line-height:1.05; letter-spacing:-.01em; margin:0 0 8px; }
.frame{ font-family:"Fraunces",Georgia,serif; font-style:italic; font-size:15px; line-height:1.45; color:var(--ink-soft); margin:0; }
.door{ width:150px; height:auto; display:block; }

.affirm{ margin:16px 0 0; background:var(--ink); color:var(--cream); border-radius:14px; padding:16px 22px; display:grid; gap:4px; position:relative; }
.affirm strong{ font-family:"Fraunces",Georgia,serif; font-weight:400; font-size:22px; line-height:1.2; color:#fff; }
.affirm .sub{ font-size:13px; line-height:1.45; color:rgba(251,245,234,.85); }
.affirm .q{ margin-top:6px; padding-top:8px; border-top:1px solid rgba(251,245,234,.2); font-family:"Fraunces",Georgia,serif; font-style:italic; font-size:13px; color:rgba(251,245,234,.9); }
.affirm .q span{ font-family:"Inter",sans-serif; font-style:normal; font-size:10.5px; letter-spacing:.06em; color:var(--gold); white-space:nowrap; }

.label{ font-size:10px; font-weight:700; letter-spacing:.16em; text-transform:uppercase; color:var(--gold-text); margin:18px 0 8px; }
.two{ display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.two div{ border-radius:12px; padding:11px 14px; font-size:12.5px; line-height:1.45; }
.two b{ display:block; font-family:"Fraunces",Georgia,serif; font-weight:600; font-size:15px; margin-bottom:2px; }
.two .end{ background:#F3F1F5; color:var(--ink-soft); border:1px dashed rgba(54,47,75,.25); }
.two .start{ background:var(--cream); border:1.5px solid var(--gold); color:var(--ink); }
.two .start b::before{ content:"\\2726  "; color:var(--gold-deep); }

.moves{ display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
.move{ position:relative; border:1px solid var(--rule); border-top:4px solid var(--gold); border-radius:12px; padding:12px 14px 12px; }
.move:nth-child(2){ border-top-color:var(--sage); }
.move:nth-child(3){ border-top-color:var(--sky); }
.move .icon{ width:34px; height:34px; border-radius:50%; background:var(--cream); color:var(--ink); display:flex; align-items:center; justify-content:center; margin-bottom:6px; }
.move .icon svg{ width:19px; height:19px; }
.move .num{ position:absolute; top:10px; right:12px; font-family:"Fraunces",Georgia,serif; font-size:26px; line-height:1; color:rgba(54,47,75,.13); }
.move h3{ font-family:"Fraunces",Georgia,serif; font-weight:600; font-size:15.5px; line-height:1.2; margin:0 0 4px; }
.move p{ font-size:12px; line-height:1.4; margin:0; color:var(--ink-soft); }
.move .try{ margin-top:6px; color:var(--ink); font-family:"Fraunces",Georgia,serif; font-style:italic; font-size:12.5px; }
.move .try span{ font-family:"Inter",sans-serif; font-style:normal; font-size:9.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--gold-text); }

.write{ display:grid; gap:10px; }
.line p, .draw p{ margin:0; font-size:12.5px; font-weight:500; }
.line span{ display:block; height:24px; border-bottom:1.5px solid rgba(54,47,75,.3); }
.draw{ border:1.5px dashed rgba(54,47,75,.25); border-radius:12px; padding:10px 14px 6px; }
.room{ width:100%; height:110px; display:block; }

.safety{ margin:14px 0 0; font-size:11px; line-height:1.4; color:var(--ink-soft); padding-left:10px; border-left:2px solid var(--sage); }
.pull{ margin:14px 0 0; text-align:center; font-family:"Fraunces",Georgia,serif; font-weight:600; font-size:17px; color:var(--gold-text); }
.foot{ font-family:"Fraunces",Georgia,serif; font-style:italic; color:var(--ink-soft); text-align:center; font-size:10.5px; margin:10px 0 0; }

\@media (max-width:640px){
  .sheet{ padding:28px 20px; }
  .top{ grid-template-columns:1fr 90px; }
  .door{ width:90px; }
  .two, .moves{ grid-template-columns:1fr; }
}
\@media print {
  .toolbar{ display:none; }
  body{ background:#fff; min-height:0; }
  .sheet-wrap{ padding:0; }
  .sheet{ box-shadow:none; width:auto; max-width:none; padding:0; overflow:visible; }
  .sheet::before{ display:none; }
  .affirm, .move, .two div, .draw{ break-inside:avoid; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  \@page{ size:letter; margin:0.45in; }
}
</style>
</head>
<body>
<div class="toolbar">
  <a href="/lessons/$band/it-is-well">&larr; Back to the lesson</a>
  <div class="toolbar-actions">
    <button type="button" class="copy-btn" data-copy-text="@{[ esc($copy) ]}">Copy text</button>
    <button type="button" onclick="window.print()">Print this handout</button>
  </div>
</div>
<div class="sheet-wrap">
  <div class="sheet">
    <div class="top">
      <div>
        <p class="eyebrow">A keepsake &middot; It Is Well (Is It?) &middot; $LABEL{$band}</p>
        <h1>@{[ esc($d->{title}) ]}</h1>
        <p class="frame">@{[ esc($d->{frame}) ]}</p>
      </div>
$DOOR    </div>

    <div class="affirm">
      <strong>@{[ esc($d->{affirm}) ]}</strong>
      <span class="sub">@{[ esc($d->{affirm_sub}) ]}</span>
      <span class="q">“@{[ esc($d->{quote}) ]}” <span>&mdash; @{[ esc($d->{cite}) ]}</span></span>
    </div>

    <p class="label">@{[ esc($d->{two_head}) ]}</p>
    <div class="two">
      <div class="end"><b>@{[ esc($d->{end}[0]) ]}</b>@{[ esc($d->{end}[1]) ]}</div>
      <div class="start"><b>@{[ esc($d->{start}[0]) ]}</b>@{[ esc($d->{start}[1]) ]}</div>
    </div>

    <p class="label">Three moves</p>
    <div class="moves">
$moves    </div>

    <p class="label">Your turn</p>
    <div class="write">
$write    </div>

    <p class="safety">@{[ esc($d->{safety}) ]}</p>
    <p class="pull">@{[ esc($d->{pull}) ]}</p>
    <p class="foot">Spiritual Lesson Plans &middot; spirituallessonplans.org &middot; Free to use, adapt, and share &middot; CC BY-SA 4.0</p>
  </div>
</div>
<script>
(function () {
  var btn = document.querySelector(".copy-btn");
  if (!btn) return;
  var original = btn.textContent;
  function done(ok) {
    btn.textContent = ok ? "Copied\\u2713" : "Couldn't copy";
    window.setTimeout(function () { btn.textContent = original; }, 1800);
  }
  btn.addEventListener("click", function () {
    var text = btn.getAttribute("data-copy-text");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      return;
    }
    try {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.focus(); ta.select();
      document.execCommand("copy"); document.body.removeChild(ta); done(true);
    } catch (err) { done(false); }
  });
})();
</script>
</body>
</html>
HTML

  my $path = "$OUT/handout-$band-full.html";
  open(my $fh, '>:encoding(UTF-8)', $path) or die "Can't write $path: $!";
  print $fh $html;
  close $fh;
  print "wrote $path\n";
}
