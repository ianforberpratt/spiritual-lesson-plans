# This week: an idea for Sunday School teachers

One small JSON file per week, named for the Sunday it's for (`YYYY-MM-DD.json`). The newest file
is "this week." Then run the usual build:

    perl scripts/build-lessons.pl

which ends by running `scripts/build-this-week.pl`. That builds `/this-week` (with a share button
for each age group), puts a ribbon on /lessons (not the homepage, which is for everyone), and a banner on each age
version of the featured lesson. Older files stay listed on /this-week as "Recent weeks."

Fields: `sunday`, `weekLabel` (the Bible Lesson's dates), `subject` (the Bible Lesson subject),
`lesson` (a lesson slug that exists in content/lessons/), `headline`, `idea` (one paragraph),
`connections` (citations from that week's Bible Lesson and how they tie in: references and short
quotes only, never the lesson's full text, which is copyrighted), and `bands` (one line per age
group the lesson is built for; bands without a line still show, using the lesson's own hook).
