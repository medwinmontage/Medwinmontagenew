const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const shell = (inner: string) => `<!doctype html><html><body style="margin:0;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;color:#111">
<div style="max-width:480px;margin:0 auto;padding:24px"><div style="background:#fff;border-radius:14px;padding:28px;border-top:5px solid #ff6a00">
<div style="font-weight:800;font-size:16px;letter-spacing:.3px;margin-bottom:18px">MEDWIN MONTAGE</div>${inner}
<p style="font-size:12px;color:#777;margin:24px 0 0">Medwin Montage — Freelancing Creative &amp; Digital Services</p></div></div></body></html>`;

export function resetCodeEmail(opts: { name: string; code: string; minutes: number }) {
  const { name, code, minutes } = opts;
  return {
    subject: `${code} is your Medwin Montage password reset code`,
    text: `Hi ${name},\n\nYour password reset code is ${code}\nIt is valid for ${minutes} minutes and can be used once.\n\nIf you did not ask to reset your password, ignore this email — your password has not changed.\n\nMedwin Montage`,
    html: shell(`<p style="margin:0 0 12px">Hi ${esc(name)},</p><p style="margin:0 0 16px">Use this code to reset your password:</p>
<div style="font-size:34px;font-weight:800;letter-spacing:8px;background:#fff4ea;border:1px solid #ffd2ad;border-radius:12px;padding:14px 0;text-align:center">${esc(code)}</div>
<p style="margin:16px 0 0;font-size:14px">It is valid for ${minutes} minutes and can be used once.</p>
<p style="margin:12px 0 0;font-size:14px;color:#555">If you did not ask to reset your password, ignore this email — your password has not changed.</p>`),
  };
}

export function passwordChangedEmail(opts: { name: string }) {
  return {
    subject: 'Your Medwin Montage password was changed',
    text: `Hi ${opts.name},\n\nYour password was just changed. If this was you, no action is needed.\nIf it was not you, reply to this email or contact us right away.\n\nMedwin Montage`,
    html: shell(`<p style="margin:0 0 12px">Hi ${esc(opts.name)},</p><p style="margin:0 0 12px">Your password was just changed. If this was you, no action is needed.</p>
<p style="margin:0;color:#b42318;font-size:14px">If it was not you, contact us right away.</p>`),
  };
}
