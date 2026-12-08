# Aggregators, vetting lists, and GoFundMe discovery for "Save Najah Hamad's Family – Every Second Counts"

Research date: 2026-12-08. Campaign: https://www.gofundme.com/f/help-najah-hamads-family-escape-gaza-and-find-safety (fundId 83076127)

## Q1: Is the campaign on the GazaVetters list (#188)?

### Takeaway
Yes, confirmed. The live GazaVetters Google Sheet has row **#188 = "Najah Hamad", status "OK", link https://gofund.me/fced3161**. That short link redirects to this campaign. This is a third short link that the organizer may not have had on record (besides eb0e0291f and c5b10d4b).

### Cited Findings
- The GazaVetters sheet is https://docs.google.com/spreadsheets/d/1YGgkXoyam7tnbXb-vqWsHFs3Puyf_xYeXY2dPrZQY1M/htmlview (title row "Gaza Vetters"; columns #, Name, Stats, GFM Link, Previous campaign). It has about 750 rows. Row 188 reads `188,Najah Hamad,OK,https://gofund.me/fced3161`, between #187 "Habib Family" and #189 "Hala Mahmoud". I exported it as CSV on 2026-12-08. — [GazaVetters sheet](https://docs.google.com/spreadsheets/d/1YGgkXoyam7tnbXb-vqWsHFs3Puyf_xYeXY2dPrZQY1M/htmlview)
- `https://gofund.me/fced3161` returns 301 to `https://www.gofundme.com/help-najah-hamads-family-escape-gaza-and-find-safety?attribution_id=sl:88549c2a-...&utm_content=natman_amp1c&utm_medium=customer&utm_source=copy_link`, which is the same campaign (checked with curl on 2026-12-08). — [gofund.me/fced3161](https://gofund.me/fced3161)
- The GazaVetters Tumblr blog links to this same spreadsheet ID. — [tumblr.com/gazavetters](https://www.tumblr.com/gazavetters)
- GazaVetters is a Tumblr blog that keeps a numbered list of vetted campaigns. Organizers quote their number in posts. — [#vetted by gazavetters tag](https://www.tumblr.com/gazavetters/tagged/vetted%20by%20gazavetters)
- A Tumblr reblog of the appeal says "Vetted by @gazavetters", number #188, and links the same sheet plus gofund.me/c5b10d4b. The reblog timestamp is about 2024-11-06. The chain runs from najahahamad to najahmhamad to susiephone, and the post tags about 50 accounts, including @gazavetters, @a-shade-of-blue and @sayruq. — [susiephone reblog](https://susiephone.tumblr.com/post/766374453639839744)
- Other short links: `gofund.me/eb0e0291f` redirects with `utm_campaign=natman_sharesheet_dash` (no amp1c), and `gofund.me/c5b10d4b` redirects with `utm_content=natman_amp1c`. Both point to this campaign (curl, 2026-12-08).

### Inferences
- Each gofund.me short link carries its own `attribution_id`. GoFundMe's organizer dashboard can show donations by referral source or share link, so the organizer can check which link the Dec 8 donations came through, including fced3161 from the GazaVetters list.
- The sheet has no date column, so I can't tell from the sheet when #188 was added. By its position it was likely added around Oct–Nov 2024.

### Gaps
- The sheet has no date or edit history I can see without logging in. There's no proof the list was recently re-shared.
- I didn't find a dedicated GazaVetters Tumblr post naming Najah Hamad #188. Only the campaign's own posts and their reblogs make that claim.

## Q2: Is it on other aggregators or directories?

### Takeaway
I found it on no other list. I checked the main vetted Gaza sheets and gazafunds.com, and none of them contain the campaign (name, slug, or any of the three short links).

### Cited Findings (checked, NOT present as of 2026-12-08)
- "Vetted Gaza Fundraiser List" by @/el-shab-hussein and @/nabulsi: all tabs exported as xlsx, no match. — [sheet 1yYkNp5U…](https://docs.google.com/spreadsheets/d/1yYkNp5U3ANwILl2MknJi9G7ArY4uVTEEQ1CVfzR8Ioo/htmlview)
- "bit.ly/help_gaza_" verified/unverified campaign sheet: all tabs, no match. — [sheet 1FcC1eEb…](https://docs.google.com/spreadsheets/d/1FcC1eEbmzOf0X97ionf7-EmLrB_9ZyespcslC8HYdO8/edit)
- Butterfly Effect Project sheet: first tab, no match. — [sheet 19qGPrOH…](https://docs.google.com/spreadsheets/d/19qGPrOHEhOca_b-xrp_Jlu97Z2b9hw2X)
- Other Gaza sheets from search results, no match: [1V24kgfP…](https://docs.google.com/spreadsheets/d/1V24kgfPTNaURgspAPVrm1dWWyfjWH_gzwyf-fy5dNUE/edit), [1J-1KNHX…](https://docs.google.com/spreadsheets/d/1J-1KNHXmvY098fuCDWiOIm1fcphAgkXA8nnWqOSXouw/edit), [1HFii9B6…](https://docs.google.com/spreadsheets/d/1HFii9B644ZjZxsdYAPCEjzf1QU1L8z5aQrSUvsO9BzU/htmlview), [1xzXMLU_…](https://docs.google.com/spreadsheets/d/1xzXMLU_pD6JcRXEXrTl2QoTgqrvTWwB7aAMDb7nYKqc/edit), [1RQ1QCke…](https://docs.google.com/spreadsheets/d/1RQ1QCkeBSNKo7PIoCmajLCvTGraw1R6tu-03fAT8OLY/edit)
- gazafunds.com: the homepage and /all page have no "Najah". The site shows a spotlight campaign and an "All Campaigns" page. — [gazafunds.com](https://gazafunds.com)
- gazafunds.carrd.co: no match. gazavetters.carrd.co returns 404 (does not exist).
- Other sheets list different Najahs (Najah Al-Haila, GazaVetters #49, and a Najah at tumblr najah4meq). Don't confuse them with this campaign.

### Gaps (UNVERIFIED, could not check)
- The Operation Olive Branch master sheet (1vtMLLOzuc6GpkFySyVtKQOY2j-Vvg0UsChMCFst_WLA) returned 401 (not publicly exportable), so I couldn't check it. — [OOB sheet](https://docs.google.com/spreadsheets/d/1vtMLLOzuc6GpkFySyVtKQOY2j-Vvg0UsChMCFst_WLA/edit#gid=1653697245)
- I could not search inside the "Gaza GoFundMe sharing" Facebook page, the Instagram account gofundme.gaza, Linktree lists, chuffed lists or gazaevacuationfunds. They need a login or render with JS, and web search found no mention of the campaign there.
- In xlsx exports, hyperlinks hidden behind display text may not have matched my search. Name matching was still done.

## Q3: Does GoFundMe itself surface it?

### Takeaway
Not determinable. GoFundMe's search and discover pages render in the browser with JavaScript, so the static HTML for "gaza" and "Najah Hamad" searches contained no campaign list I could check. Probing GoFundMe's internal search API was not permitted in this session. The campaign page shows no "similar fundraisers" block in its fetched content.

### Cited Findings
- The campaign page on 2026-12-08: category **Emergencies**, organizer location Berlin, **€375 raised from 22 donations**, goal shown as **€100K**, started 2024-09-28. The latest donation listed is "Anonymous €32 — 1 hr ago". The others are from about 2 years ago. — [campaign page](https://www.gofundme.com/f/help-najah-hamads-family-escape-gaza-and-find-safety)
- Older search-engine snapshots show €320 from 19 donors and a €30K goal. That means about +€55 and +3 donations in the latest period, and the goal was raised to €100K. — [web search snapshot of campaign](https://www.gofundme.com/f/help-najah-hamads-family-escape-gaza-and-find-safety)
- GoFundMe's help center says donors find campaigns by searching the organizer or beneficiary name or the title. — [GoFundMe support](https://support.gofundme.com/hc/en-us/articles/4402638822420-How-can-I-find-a-GoFundMe-to-donate-to)
- Web search engines (Google/Bing-type) rank the campaign first for "Najah Hamad gaza gofundme". — [search result](https://www.gofundme.com/f/help-najah-hamads-family-escape-gaza-and-find-safety)

### Inferences
- With €375 raised and €100K goal ("0%"), the campaign is unlikely to rank high in GoFundMe's Gaza discover feeds, which tend to favor momentum. But changing the photo or title, or getting a new donation, can briefly refresh it. That is plausible but unverified.
- The most reliable way to attribute the Dec 8 donations is the organizer dashboard's donation source and referral data per share link. Possible sources include fced3161 (GazaVetters), c5b10d4b (Tumblr), eb0e0291f, direct links, and GoFundMe search.

### Gaps
- I could not verify the campaign's rank in GoFundMe search or discover for "Gaza" (JS-rendered, and API access was denied).
- I couldn't confirm whether the GoFundMe app shows "similar fundraisers" with this campaign on other campaigns' pages.
