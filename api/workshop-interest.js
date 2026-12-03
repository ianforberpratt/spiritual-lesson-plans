// Vercel serverless function behind the interest form on /workshop.
// Emails each submission to the site's inbox via Resend's REST API, the same
// pattern (and the same RESEND_API_KEY / NOTIFY_TO / NOTIFY_FROM settings)
// as api/feedback.js. Nothing is stored here: no database, no mailing list.
//
// Accepts JSON (the page's script) or a plain form post (no-JS fallback);
// a plain form post gets a redirect back to the page's thank-you state.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_INTERESTS = {
  experience: "Experience the workshop",
  trainer: "Train to lead it (certified trainer)",
  listener: "Be a listener who says how it landed",
  host: "Host one for my church, branch, or group",
};
const ALLOWED_ROLES = [
  "Christian Scientist",
  "Sunday School teacher",
  "Practitioner or teacher of Christian Science",
  "Church or branch member",
  "Curious, from another tradition or none",
  "Other",
];

function str(v, max) {
  if (Array.isArray(v)) v = v[0];
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (err) { body = {}; }
  }
  body = body && typeof body === "object" ? body : {};

  const wantsHtml = !String(req.headers["content-type"] || "").includes("application/json");
  const done = (status, payload) => {
    if (wantsHtml) {
      res.statusCode = 303;
      res.setHeader("Location", status === 200 ? "/workshop?thanks=1#interest" : "/workshop?error=1#interest");
      return res.end();
    }
    return res.status(status).json(payload);
  };

  // Honeypot: real visitors never see this field.
  if (str(body.hp, 200)) return done(200, { ok: true });

  const name = str(body.name, 120);
  const email = str(body.email, 200);
  if (!name) return done(400, { error: "Please add your name." });
  if (!email || !EMAIL_PATTERN.test(email)) return done(400, { error: "That email address doesn't look right." });

  const adult = body.adult === true || body.adult === "yes" || body.adult === "on";
  if (!adult) return done(400, { error: "This workshop is for adults (18+)." });

  let interests = body.interest;
  if (!Array.isArray(interests)) interests = interests ? [interests] : [];
  interests = interests.filter((k) => Object.prototype.hasOwnProperty.call(ALLOWED_INTERESTS, k));
  const role = ALLOWED_ROLES.includes(body.role) ? body.role : "";
  const where = str(body.where, 200);
  const note = str(body.note, 3000);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("workshop-interest: RESEND_API_KEY is not set");
    return done(500, { error: "Server is not configured to send email" });
  }
  const notifyTo = process.env.NOTIFY_TO || "connect@spirituallessonplans.org";
  const notifyFrom = process.env.NOTIFY_FROM || "onboarding@resend.dev";

  const lines = [
    "New interest in the sharing workshop",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `About them: ${role || "(not given)"}`,
    `Where / time zone: ${where || "(not given)"}`,
    `Interested in: ${interests.length ? interests.map((k) => ALLOWED_INTERESTS[k]).join("; ") : "(not given)"}`,
    "Confirmed 18+: yes",
    "",
    "In their words:",
    note || "(nothing added)",
  ];

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `Spiritual Lesson Plans <${notifyFrom}>`,
        to: [notifyTo],
        reply_to: email,
        subject: `Workshop interest: ${name}`,
        text: lines.join("\n"),
      }),
    });
    if (!r.ok) {
      console.error("workshop-interest: Resend error", r.status, await r.text());
      return done(502, { error: "Could not send that just now." });
    }
    return done(200, { ok: true });
  } catch (err) {
    console.error("workshop-interest: send failed", err);
    return done(502, { error: "Could not send that just now." });
  }
};
