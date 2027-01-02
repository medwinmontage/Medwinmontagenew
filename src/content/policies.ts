// The Privacy Policy, Terms and Refund Policy. Text typed in Admin → Content replaces the text here.
// Writing rules: "## " starts a heading, "- " starts a list item, an empty line starts a new paragraph.
// {email}, {phone} and {address} are filled in from Admin → Content.
export type PolicyKey = 'privacy' | 'terms' | 'refund';

export const POLICY_UPDATED = '3 January 2027'; // change this whenever the text below changes

export const POLICIES: Record<PolicyKey, { path: string; title: string; description: string; intro: string; text: string }> = {
  privacy: {
    path: '/privacy-policy', title: 'Privacy Policy',
    description: 'What details Medwin Montage collects when you book, enquire or sign in, why we need them, who sees them, and how to have them corrected or deleted.',
    intro: 'What we collect, why we need it, who sees it, and how you can have it corrected or deleted.',
    text: `## In short
- We collect only what we need to reply to you, do your work and keep our accounts.
- We do not sell your details.
- We do not use advertising or tracking cookies on this website.
- You can ask us to show, correct or delete your details at any time.

## Who we are
Medwin Montage is a freelance creative and digital services team based in {address}. "We" means Medwin Montage. This policy covers medwinmontage.com and our client portal.

Questions about your details: {email} or {phone}.

## What we collect
When you book or ask for a quote:
- Your name, phone or WhatsApp number, email and location
- Your company name and GST number, if you give them
- The event or project details, budget and notes you write

When you make an account:
- Your name, email, phone number, and your company and city if you add them
- Your password in scrambled (hashed) form. We cannot read it.
- If you sign in with Google: your name, email address and Google account ID. We never get your Google password.
- If you sign in by phone code: your number, and the internet address (IP) the request came from, to stop misuse

When you become a client:
- The photos, videos, logos, documents and links you send us for your project
- Messages between us, including chat in the client portal
- Invoices, payment dates, amounts, UPI reference numbers and payment screenshots you upload. We do not ask for or store your card number, UPI PIN or bank password.

When you apply to join our crew:
- Your name, phone number, age, education, experience, resume and links to your work

When you send feedback:
- Your rating and words. We show a review on the website only if you allowed it.

## If we contacted you first
We sometimes call or message businesses to introduce our services. We get the business name, phone number, area and type of business from public listings such as Google Maps, or from someone who referred you. Tell us to stop and we will mark your number "do not call".

## How we use your details
- To reply, prepare quotes and confirm bookings
- To do the work, send updates and deliver your files
- To take payments and keep the accounts the law asks for
- To keep accounts safe and stop misuse
- To review crew applications
- To tell you about our services. You can say stop at any time.

We use your details because you gave them to us for these reasons, because we need them for the work you ordered, or because the law requires it. You can take back your permission at any time. That does not undo work already done.

## Who sees your details
Inside our team, only the people who need them for your work.

We also use these companies to run our services:
- Supabase stores our website and portal data, on servers in Japan and India
- Vercel runs the website and portal
- Google, if you choose Google sign-in or play a YouTube video on our site
- An SMS company, if you ask for a sign-in code by phone
- WhatsApp, if you message us there or we message you there
- Your bank or UPI app, when you pay

These companies may handle data outside India. They follow their own privacy policies.

We may share details when the law or a court requires it. We do not sell or rent your details to anyone.

## Photos and videos of people
If you hire us for an event, please tell your guests that it is being filmed. If you are in a photo or video we published and want it removed, write to us with the link. We will look into it and reply.

## Cookies
- One cookie keeps you signed in, for up to 7 days
- Short-lived cookies complete Google or phone sign-in. They last up to 20 minutes.
- Your browser remembers whether you chose the light or dark theme

YouTube may set its own cookies when you press play on a video.

## How long we keep details
- Enquiries and account details: while we may still need them to help you, or until you ask us to delete them
- Invoices and payment records: for as long as tax and accounting law requires
- Project files: see "Keeping your files" in our Terms & Conditions

## Keeping details safe
We use encrypted connections (https), scrambled passwords, private storage for resumes, and limits on who in our team can open what. No system is perfectly safe. If a leak affects your details, we will tell you and the authorities as the law requires.

## Your choices
You can ask us to:
- Show you the details we hold about you
- Correct or update them
- Delete them, except records the law makes us keep
- Stop contacting you
- Note the name of a person who can make these requests for you if you die or cannot do so yourself

Write to {email} from your registered email, or call {phone}. We may ask a question or two to be sure it is you. We aim to reply within 30 days.

## Children
Our website accounts and bookings are for adults aged 18 and over. Crew applicants aged 16 or 17 need a parent's or guardian's permission before we collect their details. If we film children for a school or family, the school or parents must give permission. If a child has sent us details without permission, tell us and we will delete them.

## Complaints
Write to Medwin Levay E, Founder, at {email} or call {phone}. If you are not satisfied with our answer, you can go to the Data Protection Board of India once its complaint process applies to your case.

## Changes
If we change this policy, we will put the new version and its date on this page.`,
  },

  terms: {
    path: '/terms-and-conditions', title: 'Terms & Conditions',
    description: 'How booking, prices, payments, changes, delivery and ownership work when you hire Medwin Montage for videos, designs, websites or marketing.',
    intro: 'How booking, prices, changes, delivery and ownership work when you hire us.',
    text: `## Agreeing to these terms
These terms apply when you use medwinmontage.com or our client portal, or hire Medwin Montage ("we"), based in {address}. If your written quote says something different, the quote applies.

You must be 18 or older to book or to make an account. If you are younger, ask a parent or guardian to do it. If you book for a business, you confirm that you are allowed to do so.

## Booking
- Sending a form on the website is a request. It is not yet a confirmed booking.
- We contact you to agree the work, price and date, and send you a quote.
- The booking is confirmed when you accept the quote in writing (WhatsApp, SMS or email is fine) and pay the advance, if the quote asks for one.
- An event date is held for you only after the booking is confirmed.

## Prices and payment
- The quote shows the price, what is included, the advance, and any tax.
- Prices on the website or in messages are a guide until you have a quote.
- Travel, stay, permits, extra hours, paid music, models and printing cost extra only if the quote says so or you agree first.
- The balance is due before we hand over the final files or make a website live, unless the quote gives another date.
- Before you pay, check the payment details with us on {phone}. We are not responsible for money sent to someone pretending to be us.
- If a payment is late, we may pause the work and move the delivery date.

## What we need from you
- Clear details, footage, photos, logos and logins on time
- One person who can approve the work
- The right to use everything you send us: footage, photos, music, names and logos
- Permission to film at the place, and from the people being filmed

Please keep your own copy of everything you send us.

## Delivery dates
Each quote has a delivery date. Most reels and short edits take 48 to 72 hours after we have everything we need. Full wedding films usually take 7 to 10 days. If your files, answers or payment come late, the delivery date moves by the same time.

## Changes to the work
- Your quote says how many rounds of changes are included. If it does not say, 2 rounds are included.
- A round means one list of small changes sent together, such as text, music, cuts or colours.
- A new idea, a new script, more footage or a different style is new work. We tell you the price before we start it.
- Mistakes made by us are corrected free and do not count as a round.
- Please reply within 7 days after we send work for review. After a reminder and 7 more days without a reply, we may treat it as approved.

## Event shoots
- Please tell us the schedule, place and important people to cover before the day.
- We need safe access, and power where needed. Extra hours are charged at the rate in the quote.
- Drone filming depends on the weather, the law and permission for that place. If we cannot fly, we film from the ground and refund any separate drone charge.
- If our team member falls ill, we send another skilled person. If we cannot, you get another date or a full refund.
- Live moments cannot be repeated. We plan carefully, but cannot promise that every moment or every person is filmed.

## Who owns the work
- Once you have paid in full, the final files we deliver are yours to use for the purpose agreed in the quote.
- Until then, the work stays ours, and you may use it only to review it.
- Raw footage and editable project files are not included unless the quote says so.
- Music, fonts, stock clips, templates, plugins and AI tools stay under their owners' licences. We tell you if something has a limit, such as "not for ads".
- We may show finished work in our portfolio and social pages. If you want it kept private, tell us in writing before delivery, or ask us later to take it down.

## AI tools
We may use AI tools for videos, voices, images and text. Tell us before we start if you do not want them used. Please check all facts, names and prices in the work before you publish it. We do not make videos or voices that copy a real person without that person's permission.

## Websites and apps
- The quote lists the pages and features. Anything extra is priced separately.
- Domain, hosting, email, SMS and payment services belong to other companies, with their own charges and renewal dates. You pay for these unless the quote includes them.
- After the website goes live, we fix errors in what we built, free, for 30 days. Later updates need a maintenance plan or a new quote.
- We are not responsible for problems caused by changes other people make, or by another company's service stopping.

## Ads, SEO and social media
- Ad money goes to Google, Meta or the other platform. It is separate from our fee.
- We work carefully, but nobody can promise a certain rank, number of followers, calls or sales. Results also depend on your offer, your market and the platform.
- Platforms can change their rules, or reject or limit an account. That decision is theirs.

## Packages
A package covers the number of videos or services, and the time, written in it. Work not used before the end date does not carry over, unless we agree in writing. We remind you before a package ends.

## Keeping your files
Please download your files within 30 days of delivery and keep a backup. We may have a copy after that, but cannot promise it.

## Cancelling
Our Refund Policy explains what happens if you or we cancel. We may refuse or stop work that is illegal, hateful, sexual, misleading, or harmful to someone, or if our team is treated badly or put in danger.

## Using the website
Please do not try to break into the website, copy it, send false bookings or misuse another person's details. Keep your password private and tell us if someone else has used your account. We may close an account that is misused. The Medwin Montage name, logo and website belong to us.

## If something goes wrong
Tell us as soon as you can, so we can put it right. If we still fail to deliver what we agreed, the most we pay is the amount you paid us for that work. We do not pay for losses we could not reasonably expect, such as lost sales.

We are not responsible for delays outside our control, such as floods, strikes, power or internet failure, or government orders. We will agree a new date with you.

Nothing here takes away rights that the law gives you, including rights under the Consumer Protection Act, 2019.

## Complaints and law
Write to Medwin Levay E, Founder, at {email} or call {phone}. We reply within 48 hours and aim to settle every complaint within one month.

Indian law applies. If we cannot settle a problem together, the courts in Thanjavur, Tamil Nadu will decide it. A consumer may also go to the consumer commission for their own area.

## Changes
We may update these terms. The version on this page on the day you confirm a booking applies to that booking.`,
  },

  refund: {
    path: '/refund-policy', title: 'Refund Policy',
    description: 'When Medwin Montage gives a full or part refund for editing, event shoots, websites, marketing and packages, and how to ask for one.',
    intro: 'When you get money back, how much, and how to ask for it.',
    text: `## In short
- If we cancel, or cannot do the work, you get a full refund of what you paid for it.
- If you cancel before we start, you get your money back, less any cost we have already paid for you.
- If you cancel after we start, you pay only for the work done.
- After final delivery there is no refund for a change of mind, but we correct our mistakes free.
- Approved refunds are sent within 7 working days.

## Editing, design, AI videos and writing
- Before we start: full refund
- After we start: we refund the part not yet done. We show you what was finished.
- After you approve the work or receive the final files: no refund, except as explained in "When the work is not what we agreed"

## Event shoots and video shoots
Your advance holds the date, and we turn away other work for it.
- You cancel 7 days or more before the shoot: we refund what you paid, less any travel, rental, stay or permit cost already paid and not returned to us
- You cancel less than 7 days before the shoot: the advance is not refunded. Anything you paid above the advance is refunded, less the same costs.
- You want to move the date: the first change is free if you tell us 7 days or more before and we are free on the new date
- We cancel: you choose a new date or a full refund
- Serious events such as a death in the family, a flood or a government order: call us. We move the date without a charge where we can, or refund what we have not spent.

## Websites and apps
- Before we start: full refund, less any domain, hosting or tool we bought for you
- After we start: you pay for the stages finished, and we refund the rest
- After the website goes live: no refund, but errors in what we built are fixed free for 30 days
- Domain names, hosting and paid plugins bought for you cannot be refunded by us. They stay yours.

## Ads, SEO and social media
- Ad money already spent on Google, Meta or another platform cannot be refunded by us. Unspent ad money in your own account stays yours.
- Our fee for a month that has started is not refunded, except for work we did not do.
- You can stop from the next month by telling us before it starts.

## Packages
If you cancel a package, we refund the share for videos or services not yet delivered, less any cost already paid for you. If a package gave you a lower price for buying many, the items already delivered are charged at the normal single price shown in your quote.

A package that has passed its end date is not refunded, unless the work was late because of us.

## When the work is not what we agreed
Tell us within 7 days of delivery and show us what is different from the quote.
- First, we correct it free.
- If we cannot correct it in a reasonable time, we refund a fair part, or all, of the price for that work.

## Wrong or double payment
If you paid twice, or paid too much by mistake, we return the full extra amount. Please send the UPI reference number or a screenshot.

## How to ask for a refund
- Write to {email} or message {phone} on WhatsApp
- Give your name, booking or invoice number, the amount, the payment date and the reason
- We reply within 48 hours, and tell you the decision, with the calculation, within 7 working days

An approved refund goes back to the bank account or UPI ID you paid from, within 7 working days. Your bank may need a few more days to show it. We never ask for your UPI PIN, OTP or card details to give a refund.

## If you do not agree
Write to Medwin Levay E, Founder, at {email}. We aim to settle every complaint within one month. This policy does not take away rights that the law gives you, including rights under the Consumer Protection Act, 2019. You can also call the National Consumer Helpline on 1915.`,
  },
};

/** The text to show: what was typed in the admin panel, or the text above while that is empty or still the starting line. */
export function policyText(key: PolicyKey, content: { [k: string]: unknown } | null): { text: string; own: boolean } {
  const typed = String(content?.[`${key}Text`] ?? '').trim();
  const own = typed.length > 0 && !/^add your .{0,40} here\.?$/i.test(typed);
  const fill: Record<string, string> = {
    email: String(content?.contactEmail || 'medwinmontage@gmail.com'), phone: String(content?.contactPhone || '+91 63792 80440'), address: String(content?.contactAddress || 'Thanjavur, Tamil Nadu, India'),
  };
  return { own, text: (own ? typed : POLICIES[key].text).replace(/\{(email|phone|address)\}/g, (_, k) => fill[k]) };
}

/** Where a policy link goes: the outside address set in the admin panel, or its own page. */
export function policyHref(key: PolicyKey, content: { [k: string]: unknown } | null): string {
  const url = String(content?.[`${key}Url`] ?? '');
  return content?.[`${key}Mode`] === 'url' && /^https?:\/\//i.test(url) ? url : POLICIES[key].path;
}

export type PolicySection = { id: string; heading: string; blocks: ({ p: string } | { list: string[] })[] };
export function parsePolicy(text: string): PolicySection[] {
  const out: PolicySection[] = [];
  let cur: PolicySection = { id: '', heading: '', blocks: [] };
  const push = () => { if (cur.heading || cur.blocks.length) out.push(cur); };
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      push();
      const heading = line.slice(3).trim();
      cur = { id: heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `part-${out.length + 1}`, heading, blocks: [] };
    } else if (line.startsWith('- ')) {
      const last = cur.blocks[cur.blocks.length - 1];
      if (last && 'list' in last) last.list.push(line.slice(2)); else cur.blocks.push({ list: [line.slice(2)] });
    } else cur.blocks.push({ p: line });
  }
  push();
  return out;
}
