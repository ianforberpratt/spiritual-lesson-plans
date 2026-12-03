#!/usr/bin/perl
#
# Builds simple, text-only printable handouts from the structured
# handout-<band>-{full,wallet}.md files in a lesson's content directory —
# for lessons whose handout content was authored as data (title, framing,
# quote, reflection questions) rather than as a hand-drawn SVG diagram.
# This is a lighter-weight sibling to build-handout-wrappers.pl (which
# wraps existing SVG artwork); it renders the text fields directly and
# skips the `body:` field entirely, since that's a prose description of a
# diagram to design later, not reader-facing copy.
#
# Run: perl scripts/build-text-handouts.pl <lesson-slug>

use strict;
use warnings;
use utf8;
use File::Basename qw(dirname);
use Cwd qw(abs_path);

binmode(STDOUT, ':encoding(UTF-8)');

my $ROOT = abs_path(dirname(__FILE__) . '/..');
my $slug = shift @ARGV or die "usage: perl scripts/build-text-handouts.pl <lesson-slug>\n";
my $CONTENT_DIR = "$ROOT/content/lessons/$slug";
my $OUT_DIR = "$ROOT/assets/materials/$slug";

sub read_file {
  my ($path) = @_;
  open(my $fh, '<:encoding(UTF-8)', $path) or die "Can't read $path: $!";
  local $/; my $c = <$fh>; close $fh; return $c;
}
sub write_file {
  my ($path, $content) = @_;
  my $dir = dirname($path);
  unless (-d $dir) { mkdir $dir or die "Can't mkdir $dir: $!"; }
  open(my $fh, '>:encoding(UTF-8)', $path) or die "Can't write $path: $!";
  print $fh $content; close $fh;
}
sub esc {
  my ($s) = @_; $s //= '';
  $s =~ s/&/&amp;/g; $s =~ s/</&lt;/g; $s =~ s/>/&gt;/g;
  return $s;
}
# Smart quotes/dashes for print copy, matching the site's typography elsewhere.
sub smart {
  my ($s) = @_; $s = esc($s);
  $s =~ s/(\w)'(\w)/$1&rsquo;$2/g;
  $s =~ s/(^|\s)'(\w)/$1&lsquo;$2/g;
  $s =~ s/'/&rsquo;/g;
  $s =~ s/(\w)"(\s|$)/$1&rdquo;$2/g;
  $s =~ s/(^|\s)"(\w)/$1&ldquo;$2/g;
  $s =~ s/---/&mdash;/g;
  $s =~ s/(\s)--(\s)/$1&mdash;$2/g;
  $s =~ s/(\s)-(\s)/$1&ndash;$2/g;
  return $s;
}

# Parses the simple flat key:value handout files. Multi-line list fields
# (reflection_prompts: as "- item" bullets, three_questions: as "N. item")
# are collected into arrayrefs; everything else is a scalar.
sub parse_handout {
  my ($path) = @_;
  my $text = read_file($path);
  my %h;
  my $list_key;
  for my $line (split /\n/, $text) {
    if ($line =~ /^([a-z_]+):\s*(.*)$/) {
      my ($key, $val) = ($1, $2);
      $val =~ s/\s+$//;
      # Frontmatter-style values: drop the wrapping YAML quotes and the
      # *italic* / **bold** markers (the card CSS already styles those
      # fields), so neither prints literally on the handout.
      if ($val =~ /^"(.*)"$/s) { $val = $1; $val =~ s/\\"/"/g; }
      $val =~ s/\*\*(.+?)\*\*/$1/g;
      $val =~ s/(?<!\w)\*(.+?)\*(?!\w)/$1/g;
      if ($val eq '') {
        $list_key = $key;
        $h{$key} = [];
      } else {
        $list_key = undef;
        $h{$key} = $val;
      }
    } elsif ($list_key && $line =~ /^\s*(?:-|\d+\.)\s+(.*)$/) {
      my $item = $1;
      if ($item =~ /^"(.*)"$/s) { $item = $1; $item =~ s/\\"/"/g; }
      push @{ $h{$list_key} }, $item;
    }
  }
  return \%h;
}

my @BANDS = qw(5-8 8-11 11-14 14-21 21-plus);
my %BAND_LABEL = ('5-8'=>'K–2', '8-11'=>'Grades 3–5', '11-14'=>'Grades 6–8', '14-21'=>'Teen', '21-plus'=>'Age 21+');

my $CSS = <<'CSS';
:root{
  --cream:#FBF5EA; --gold:#E8A94C; --gold-text:#935F1A;
  --sage-text:#3F5236; --sky:#4E7A93; --ink:#362F4B; --ink-soft:rgba(54,47,75,.72);
  --rule:rgba(54,47,75,.18);
}
*{ box-sizing:border-box; }
html,body{ margin:0; }
body{
  background:#EAE2D2;
  font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  min-height:100vh;
  display:flex; flex-direction:column; align-items:center;
}
.toolbar{
  width:100%; background:var(--ink); color:var(--cream);
  padding:14px 20px; display:flex; justify-content:space-between; align-items:center;
  gap:16px; flex-wrap:wrap;
}
.toolbar a{ color:var(--cream); text-decoration:none; font-size:14px; opacity:.85; }
.toolbar a:hover{ opacity:1; text-decoration:underline; }
.toolbar-actions{ display:flex; gap:10px; flex-wrap:wrap; }
.toolbar button{
  background:var(--gold); color:#3B2A0E; border:none; border-radius:4px;
  padding:9px 18px; font-weight:600; font-size:14px; cursor:pointer;
}
.toolbar .copy-btn{
  background:transparent; color:var(--cream); border:1.5px solid rgba(251,245,234,.55);
}
.sheet-wrap{ padding:36px 16px 48px; width:100%; display:flex; justify-content:center; }
.eyebrow{
  font-family:"Inter",sans-serif; font-size:11px; font-weight:600; letter-spacing:.14em;
  text-transform:uppercase; color:var(--gold-text); text-align:center; margin:0 0 14px;
}
.rule{ width:56px; height:3px; background:var(--gold); margin:0 auto 22px; border-radius:2px; }
.frame{
  font-family:"Fraunces",Georgia,serif; font-style:italic; line-height:1.55;
  color:var(--ink-soft); text-align:center;
}
.quote{ font-family:"Fraunces",Georgia,serif; font-style:italic; line-height:1.5; color:var(--ink-soft); text-align:center; margin:0 0 4px; }
.cite{ color:var(--ink-soft); text-align:center; }
.pull{ font-family:"Fraunces",Georgia,serif; font-weight:600; color:var(--gold-text); text-align:center; line-height:1.4; }
.divider{ border:none; border-top:1px solid var(--rule); }
h2{ font-family:"Fraunces",Georgia,serif; font-weight:600; color:var(--ink); text-align:center; }
ol{ list-style:none; margin:0; padding:0; }
ol li{ display:flex; gap:10px; line-height:1.55; color:var(--ink); }
ol li:nth-child(1) .num{ color:var(--gold-text); }
ol li:nth-child(2) .num{ color:var(--sage-text); }
ol li:nth-child(3) .num{ color:var(--sky); }
.num{ font-weight:700; flex:0 0 auto; }
.foot{ font-family:"Fraunces",Georgia,serif; font-style:italic; color:var(--ink-soft); text-align:center; }
@media print {
  .toolbar{ display:none; }
  body{ background:#fff; min-height:0; }
  .sheet-wrap{ padding:0; }
  .sheet{ box-shadow:none; width:auto; max-width:none; }
  @page{ size:letter; margin:0.5in; }
}
CSS

sub questions_html {
  my ($items) = @_;
  return '' unless $items && @$items;
  my $html = "<ol>\n";
  for my $i (0 .. $#$items) {
    $html .= qq{        <li><span class="num">@{[ $i+1 ]}.</span><span>@{[ smart($items->[$i]) ]}</span></li>\n};
  }
  $html .= "      </ol>\n";
  return $html;
}

# Plain-text rendering of the same structured fields card_inner() renders as
# HTML — for the "Copy text" button, so a mentor can paste this into a group
# text or chat instead of printing it. No markup, no smart-quote entities.
sub plain_text_handout {
  my ($h, $is_full) = @_;
  my @lines;
  push @lines, $h->{title} if $h->{title};
  push @lines, '';
  push @lines, $h->{framing} if $h->{framing};
  if ($h->{quote}) {
    push @lines, '';
    push @lines, qq{"$h->{quote}"};
    push @lines, "\x{2014} $h->{citation}" if $h->{citation};
  }
  push @lines, '', $h->{pull_line} if $h->{pull_line};
  my $q = $h->{reflection_prompts} || $h->{three_questions};
  if ($q && @$q) {
    push @lines, '', ($is_full ? 'Reflection' : 'Three Questions');
    for my $i (0 .. $#$q) { push @lines, ($i+1) . ". $q->[$i]"; }
  }
  push @lines, '', 'spirituallessonplans.org' . "\x{b7}" . ' a free, open resource';
  return join("\n", @lines);
}

# HTML-attribute escaping (for the copy button's data-copy-text) — unlike
# esc() above, this also escapes quotes, since this text sits inside a
# double-quoted attribute rather than element content.
sub attr_esc {
  my ($s) = @_; $s //= '';
  $s =~ s/&/&amp;/g; $s =~ s/</&lt;/g; $s =~ s/>/&gt;/g; $s =~ s/"/&quot;/g;
  return $s;
}

sub card_inner {
  my ($h, $is_full) = @_;
  my $out = '';
  $out .= qq{      <p class="eyebrow">@{[ smart($h->{eyebrow}) ]}</p>\n} if $is_full && $h->{eyebrow};
  $out .= qq{      <h1>@{[ smart($h->{title}) ]}</h1>\n};
  $out .= qq{      <div class="rule"></div>\n};
  $out .= qq{      <p class="frame">@{[ smart($h->{framing}) ]}</p>\n} if $h->{framing};
  $out .= qq{      <p class="quote">&ldquo;@{[ smart($h->{quote}) ]}&rdquo;</p>\n} if $h->{quote};
  $out .= qq{      <p class="cite">&mdash; @{[ smart($h->{citation}) ]}</p>\n} if $h->{citation};
  $out .= qq{      <p class="pull">&ldquo;@{[ smart($h->{pull_line}) ]}&rdquo;</p>\n} if $h->{pull_line};
  my $q = $h->{reflection_prompts} || $h->{three_questions};
  if ($q && @$q) {
    $out .= qq{      <hr class="divider">\n};
    $out .= qq{      <h2>@{[ $is_full ? 'Reflection' : 'Three Questions' ]}</h2>\n};
    $out .= questions_html($q);
  }
  $out .= qq{      <p class="foot">spirituallessonplans.org &middot; a free, open resource</p>\n};
  return $out;
}

# (band_label, lesson_url, out_path) triples to render, built either from
# one shared handout-{full,wallet}.md (same_across_bands: true — one file,
# one output, linked from every band) or from per-band handout-<band>-
# {full,wallet}.md files (the existing precedent).
my @jobs;
for my $format (qw(full wallet)) {
  my $shared_src = "$CONTENT_DIR/handout-$format.md";
  if (-f $shared_src) {
    push @jobs, {
      format => $format, src => $shared_src,
      band_label => undef, lesson_url => "/lessons/$slug",
      out_path => "$OUT_DIR/handout-$format.html",
    };
  } else {
    for my $band (@BANDS) {
      my $src = "$CONTENT_DIR/handout-$band-$format.md";
      next unless -f $src;
      push @jobs, {
        format => $format, src => $src,
        band_label => $BAND_LABEL{$band}, lesson_url => "/lessons/$band/$slug",
        out_path => "$OUT_DIR/handout-$band-$format.html",
      };
    }
  }
}

my $count = 0;
for my $job (@jobs) {
  {
    my $format = $job->{format};
    my $src = $job->{src};
    my $h = parse_handout($src);
    my $is_full = $format eq 'full';
    my $title_txt = $h->{title} // $slug;
    my $band_label = $job->{band_label};
    my $lesson_url = $job->{lesson_url};
    my $out_path = $job->{out_path};
    my $title_suffix = defined($band_label) ? "$band_label \x{2014} $format" : $format;
    my $copy_text = attr_esc(plain_text_handout($h, $is_full));

    my $sheet_body;
    if ($is_full) {
      $sheet_body = qq{  <div class="sheet" style="background:#fff; box-shadow:0 12px 40px rgba(0,0,0,.18); width:816px; max-width:100%; padding:80px 90px;">\n} .
                    card_inner($h, 1) .
                    qq{  </div>\n};
    } else {
      # Two copies side by side, matching the existing wallet-card precedent
      # (assets/materials/not-the-struggle/*.html) — meant to be cut in half.
      my $card = qq{    <div class="card" style="flex:0 0 320px; background:var(--cream); border:1.5px solid var(--ink); border-radius:14px; padding:32px 28px;">\n} .
                  card_inner($h, 0) .
                  qq{    </div>\n};
      $sheet_body = qq{  <div class="sheet" style="background:#fff; box-shadow:0 12px 40px rgba(0,0,0,.18); width:816px; max-width:100%; padding:70px 56px; display:flex; gap:44px; justify-content:center; position:relative;">\n} .
                    qq{    <div style="position:absolute; top:70px; bottom:70px; left:50%; border-left:1px dashed var(--rule); width:0;"></div>\n} .
                    $card . $card .
                    qq{  </div>\n};
    }

    my $html = <<"HTML";
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>@{[ esc($title_txt) ]} ($title_suffix) \x{2014} Spiritual Lesson Plans</title>
<meta name="robots" content="noindex, follow">
<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><circle cx=%2250%22 cy=%2250%22 r=%2245%22 fill=%22%23E8A94C%22/></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght\@9..144,300;9..144,400;9..144,500;9..144,600&family=Inter:wght\@400;500;600;700&display=swap" rel="stylesheet">
<style>
$CSS
.card h1, .sheet > h1 { font-family:"Fraunces",Georgia,serif; font-weight:600; color:var(--ink); margin:0 0 10px; text-align:center; }
.card .frame, .card .quote, .card .cite, .card .pull, .card h2, .card ol li { font-size:13.5px; }
.card h1 { font-size:24px; }
.card .cite { font-size:11.5px; }
.card .frame { margin:0 0 16px; }
.card .quote { font-size:13px; }
.card .pull { font-size:15px; margin:0 0 4px 0; }
.card hr.divider { margin: 16px 0; }
.card h2 { font-size:15px; margin:0 0 12px; }
.card ol li { margin-bottom:9px; }
.card .foot { font-size:10.5px; margin:18px 0 0; }
.sheet > h1 { font-size:34px; }
.sheet > .frame { font-size:16px; margin:0 0 22px; max-width:56ch; margin-left:auto; margin-right:auto; }
.sheet > .quote { font-size:15px; margin:0 0 4px; }
.sheet > .cite { font-size:12.5px; margin:0 0 26px; }
.sheet > .pull { font-size:19px; margin:0 0 6px; }
.sheet > hr.divider { margin: 26px 0; }
.sheet > h2 { font-size:17px; margin:0 0 16px; }
.sheet > ol li { margin-bottom:12px; font-size:14.5px; }
.sheet > .foot { font-size:11.5px; margin:28px 0 0; }
</style>
</head>
<body>
<div class="toolbar">
  <a href="$lesson_url">&larr; Back to the lesson</a>
  <div class="toolbar-actions">
    <button type="button" class="copy-btn" data-copy-text="$copy_text">Copy text</button>
    <button type="button" onclick="window.print()">Print this handout</button>
  </div>
</div>
<div class="sheet-wrap">
$sheet_body</div>
<script>
(function () {
  var btn = document.querySelector(".copy-btn");
  if (!btn) return;
  var original = btn.textContent;
  function done(ok) {
    btn.textContent = ok ? "Copied\x{2713}" : "Couldn't copy";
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
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      done(true);
    } catch (err) { done(false); }
  });
})();
</script>
</body>
</html>
HTML

    write_file($out_path, $html);
    $count++;
    print "wrote $out_path\n";
  }
}
print "\nDone. $count handout page(s) built for $slug.\n";
