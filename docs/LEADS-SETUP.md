# How the enquiry form reaches Google Sheets

The form posts to the web app in `VITE_LEAD_ENDPOINT` (`.env`). `apps-script/Code.gs` is a copy of the script deployed there, kept for reference and local tests. The spreadsheet can stay Restricted: the script writes to it as its owner.

| Sheet1 column | Comes from | Field sent |
|---|---|---|
| Enquiry Date | script | |
| Customer Name | form | `name` |
| Mobile Number | form | `phone` |
| Email Address | form | `email` |
| Preferred Configuration | form | `configuration` |
| Budget Range | form, or "Not Decided" | `budget` |
| Project Name | script, "Hero Homes" | |
| Lead Source | script, "Website" | |

The form shows success only when the script replies `{"success": true}`.

**Not saved:** the visitor's "Interested in" choice and the consent tick, because the sheet has no column for them.

**API_SECRET:** leave it unset in Script Properties. The form does not send an `apiKey`, so setting it would reject every lead. A key placed in website code is visible to every visitor and would protect nothing.

After editing the script, use **Deploy > Manage deployments > Edit > New version** so the URL stays the same.

## Testing without Google

`npm run test:form` runs `apps-script/Code.gs` against an in-memory sheet. Put `VITE_LEAD_ENDPOINT=http://localhost:3012/exec` in `.env.local`, run `npm run dev`, and see saved rows at http://localhost:3012/rows. Delete `.env.local` before building.
