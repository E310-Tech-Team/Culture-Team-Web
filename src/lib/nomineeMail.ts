import { sendMail } from "@/lib/mailer";

const MAIL_PAGE = "https://ethree10hr.com/culture/mail";
const NOT_SAYING = "We're not saying who, or why. Winners are announced at the end-of-year party.";

/** "You've got mail": which awards somebody picked this person for, and nothing that points to who it was. */
export async function sendNomineeNotice(email: string, awards: readonly string[]): Promise<void> {
  const intro = `Somebody at Reach All Hub picked you for ${awards.length === 1 ? "this award" : "these awards"}:`;
  await sendMail({
    to: email,
    subject: "You've got mail: somebody picked you for an award",
    text: [intro, awards.join("\n"), NOT_SAYING, `Open your letter: ${MAIL_PAGE}`, "Reach All Hub Awards"].join("\n\n"),
    // Award names come from our own list, so nothing here was typed by anyone.
    html: `<div style="max-width:32rem;margin:0 auto;padding:24px;color:#000;font:16px/1.5 Arial,sans-serif">
<p style="margin:0 0 16px">${intro}</p>
<div style="padding:24px;background:#450f67;color:#fff;font-size:26px;font-weight:bold;line-height:1.3">${awards.join("<br>")}</div>
<p style="margin:16px 0 24px">${NOT_SAYING}</p>
<p style="margin:0 0 32px"><a href="${MAIL_PAGE}" style="display:inline-block;padding:14px 26px;background:#450f67;color:#fff;font-weight:bold;text-decoration:none">Open your letter</a></p>
<p style="margin:0;color:#555;font-size:14px">Reach All Hub Awards</p>
</div>`,
  });
}
