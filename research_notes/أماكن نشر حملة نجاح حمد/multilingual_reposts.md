# Multilingual reposts and copies of "Save Najah Hamad's Family – Every Second Counts" (Arabic / Turkish / German, plus copycat checks)

Research date: 2026-12-08. Tools used: web search (standard + extended), page fetches, direct HTTP checks of the short links, and reverse image lookups on TinEye (public JSON endpoint) and Yandex (URL-based image search). The engines index public pages only. They cannot see WhatsApp chats or channels, Instagram or Facebook stories, or most Telegram content.

## Do Arabic, Turkish or German posts, forums, news, WhatsApp or Telegram mirrors share the campaign?

### Takeaway
No verified Arabic, Turkish or German page reposts or links the campaign. Every search for the name, the slug, the story text and the short links returned only the campaign page itself. The new donations on Dec 8 most likely come from closed or private sharing (WhatsApp, Instagram DMs or stories, Telegram, or GoFundMe's own sharesheet), which public search cannot see. This is an inference, not a verified fact.

### Cited Findings
- **The campaign page (verified, the only indexed occurrence).** Title "Save Najah Hamad's Family – Every Second Counts". Organizer "Hamad ,", Berlin. The page shows "Created September 28, 2024". At fetch time it showed a goal of €100,000, €375 raised and 22 donations. The most recent was an anonymous €32 shown as "1 hr ago" on Dec 8, 2026; the other visible donations are shown as "2 yrs ago". The story has no external links. — [GoFundMe campaign](https://www.gofundme.com/f/help-najah-hamads-family-escape-gaza-and-find-safety)
- **Short links (verified by HTTP 301).** Both short links redirect to the campaign, and both carry GoFundMe "copy link" attribution, which means someone created them from the share sheet:
  - `gofund.me/eb0e0291f` → `.../help-najah-hamads-family-escape-gaza-and-find-safety?attribution_id=sl:4673a643-…&ts=1796731047&utm_campaign=natman_sharesheet_dash&utm_medium=customer&utm_source=copy_link`. `ts=1796731047` decodes to **Tue 2026-12-08 11:57:27 UTC**, so this short link was likely generated on Dec 8 (inference from the timestamp parameter). — [gofund.me/eb0e0291f](https://gofund.me/eb0e0291f)
  - `gofund.me/c5b10d4b` → `.../help-najah-hamads-family-escape-gaza-and-find-safety?attribution_id=sl:5f402f80-…&utm_campaign=natman_sharesheet_dash&utm_content=natman_amp1c&utm_medium=customer&utm_source=copy_link`. It has no timestamp. — [gofund.me/c5b10d4b](https://gofund.me/c5b10d4b)
- **No search hits for either short link.** A search for both short-link codes returned only unrelated GoFundMe pages. — [GoFundMe search result example (unrelated)](https://www.gofundme.com/f/donate-to-help-justice-be-served)
- **Exact story sentence.** "16 of us are crammed into one small room" matched only the campaign page, so no copy of the text is indexed. — [GoFundMe campaign](https://www.gofundme.com/f/help-najah-hamads-family-escape-gaza-and-find-safety)
- **Arabic.** Searches for "نجاح حمد" غزة عائلة and "نجاح حمد" gofundme found nothing about this campaign. The results were Airwars entries on other Hamad-family casualties, for example [Airwars ISPT0888b, Nov 4 2023](https://airwars.org/civilian-casualties/ispt0888b-november-4-2023/), and unrelated GoFundMes.
- **Turkish.** "Najah Hamad" Gazze bağış returned only the campaign page plus unrelated GoFundMes. No Turkish-language page was found. — [GoFundMe campaign](https://www.gofundme.com/f/help-najah-hamads-family-escape-gaza-and-find-safety)
- **German.** "Najah Hamad Familie Gaza Spenden" returned the campaign page and other, unrelated German or Gaza GoFundMes, for example [Unsere Familie in Gaza auf der Flucht](https://www.gofundme.com/f/unsere-familie-in-gaza-auf-der-flucht) and [Rettet die Familie von Raed in Gaza](https://www.gofundme.com/f/rettet-die-familie-von-raed-in-gaza). None mention Najah Hamad.
- **Telegram, WhatsApp, Instagram and Tumblr.** "Najah Hamad" combined with these platform names returned no relevant profile or post.
- **Community vetting lists.** The "Gaza Vetters / Butterfly Effect" spreadsheet has a "Najah" row, but it belongs to a different campaign: Tumblr najah4meq and GoFundMe "jtrbdq-help-us-to-survive", vetted as #49 on 11-Dec-24. That campaign is for Najah Al-Haila (see below), not Najah Hamad. — [Community spreadsheet](https://docs.google.com/spreadsheets/d/19qGPrOHEhOca_b-xrp_Jlu97Z2b9hw2X)

### Inferences
- The `ts` in the eb0e0291f link shows a share link was copied from the GoFundMe share sheet on Dec 8, 2026 around 11:57 UTC. That fits with donations arriving the same day. The parameters do not reveal who created the link or which app it was pasted into.
- Donors with Turkish or South-Asian names, combined with no public repost, suggest private or closed-group sharing: WhatsApp groups, Instagram, or Muslim-community donor circles that pass Gaza GoFundMe links around. GoFundMe's own discovery and recommendation could also explain it. Neither is verified.

### Gaps
- WhatsApp channels and groups, Instagram stories and DMs, Facebook groups and most Telegram channels are not indexed. I could not search them.
- GoFundMe's organizer dashboard (Donations → "Shares"/traffic sources) and the referral data for each attribution_id would show where traffic comes from. Only the organizer can see this.
- I checked no X/Twitter or TikTok content (covered in the sibling file meta_tiktok_x.md).

## Do other fundraisers reuse the same story text or photos (GoFundMe, Chuffed, LaunchGood, Whydonate, Betterplace, PayPal)?

### Takeaway
I found no verified copy that reuses the story text or the photos under another name or campaign. Several similarly named Gaza fundraisers exist. I checked each one, and each is a different family with a different story.

### Cited Findings (checked, NOT copies)
- **"Reunite Najah's family out of Gaza".** Organizer Gabrielle Sothern, England. Created March 23, 2024, for the Haboub family. Different text and children's names. — [GoFundMe](https://www.gofundme.com/f/reunite-najahs-family-out-of-gaza)
- **"Help Grandma Najah's Family Evacuate from Gaza".** Organizer Najah Abu Nada, Minneapolis. Created April 9, 2024. Husband Mohammed Abu Nada, with different children (Osama, Asmahan, Fatima Zahra). Different story. — [GoFundMe](https://www.gofundme.com/f/help-grandma-najahs-family-evacuate-from-gaza)
- **"Help us to survive".** Organizer Ismail Hileh, Nürtingen (Germany). Created April 13, 2024, for Najah Al-Haila. €13,955 raised from 933 donations. Different family. — [GoFundMe](https://www.gofundme.com/f/jtrbdq-help-us-to-survive)
- **"Urgent Aid for Hamad's Family in Gaza".** Organizer Jihad/Jay Milhem, US. Created April 4, 2025, for Hamad Khaled Abu Malouh. Unrelated. — [GoFundMe](https://www.gofundme.com/f/urgent-aid-for-hamads-family-in-gaza)
- **Other platforms.** "Najah Hamad" with Chuffed, LaunchGood, Whydonate, Betterplace or PayPal returned no campaign on those platforms. Donorbox has similarly named but unrelated pages, for example [najia ahmad](https://donorbox.org/gazansemergency/fundraiser/najia-ahmad).
- **Reverse image, TinEye.** Run on 2026-12-08 via `tineye.com/api/v1/result_json/?url=…`:
  - 83076127_1796568632180734_r.jpg: **0 matches**.
  - 83076127_1728591296789378_r.jpeg: **0 matches**.
  - 83076127_1731524769321384_r.jpeg: **0 matches**.
  - 83076127_1796570335842620_r.jpg: the CloudFront URL returned **HTTP 403**, so the image is likely removed or replaced, and TinEye could not read it.
  - Source: [TinEye](https://tineye.com/)
- **Reverse image, Yandex.** Run on 2026-12-08 for the same 3 reachable images. About 290 "sites" results in total, all visually similar, not identical. They include Turkish tandır-bread news, Gaza news galleries (TRT Haber, Sabah, Diyanet Haber, Al-Quds), and other Gaza GoFundMe or Tumblr appeals such as "Help Amir and his family" (Shahd Kafafi) and an "Ameer" Tumblr appeal (GoFundMe photo id 79101035). None mention Najah Hamad or use the same photo. — [Yandex Images](https://yandex.com/images/)

### Inferences
- With no TinEye exact matches and only "similar" results on Yandex, the photos do not appear to have been reused publicly anywhere Yandex or TinEye has crawled as of Dec 8, 2026. These indexes lag by days or weeks, so a copy made on Dec 6–8 would probably not show up yet.

### Gaps
- I did not test Google Lens or Bing Visual Search. Both redirected (303/302) to interactive pages that cannot be read without a browser.
- One photo (…1796570335842620_r.jpg) returns 403, so I could not search it.

## Earlier version of the campaign text (unverified, worth checking)

### Takeaway
Several search-engine summaries described an earlier cached state of the same campaign URL. That version had a family of six (husband Mohamed; children Ahmad, Muhammad, Samir, Heba Allah), a €40,000 goal (€30,000 travel plus €10,000 housing), around €320 from 19 donors, and an Instagram contact handle "@NAJAH_HAMAD_". This is the campaign's own older text, not a repost elsewhere.

### Cited Findings
- These details appeared only in search-engine summaries for the campaign URL itself, not on the live page. The live page currently shows a €100,000 goal and no Instagram mention. — [GoFundMe campaign](https://www.gofundme.com/f/help-najah-hamads-family-escape-gaza-and-find-safety)

### Inferences
- If an Instagram account "@NAJAH_HAMAD_" exists and was promoted in the older text, it could be a sharing route. **Unverified**: I did not see or open the account.

### Gaps
- I did not verify whether the Instagram handle exists or whether it belongs to the family. The organizer should check it, because a third party could impersonate it.

## Unverified / not found (summary list)
- No verified Arabic, Turkish or German reposts.
- No verified Telegram or WhatsApp mirrors.
- No verified copycat fundraisers.
- Unverified: Instagram handle @NAJAH_HAMAD_ (only in search-engine summaries of the older campaign text).
- Tumblr blog najah4meq returns 404. It belongs to the unrelated Najah Al-Haila campaign.
