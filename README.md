# ReproDesk

ReproDesk turns a software bug into a handoff another developer can follow. Write the steps, compare expected and actual behavior, attach a screenshot, and copy the result as Markdown for an issue or message.

The public sample workspace is interactive and resets on refresh. Sign in to create persistent reports, mark a bug as reproduced or fixed, and add private screenshot evidence.

## DeepSpace primitives

| Primitive | Role in the app |
| --- | --- |
| Authentication | The scaffold's auth provider and protected route gate handle GitHub and Google sign-in. |
| Realtime records | A SQLite-backed collection stores reports. Server-side `own` permissions scope records to their creator. Confirmed writes wait for the server, and record changes sync across tabs for the same account. |
| File storage | Private R2 storage holds screenshot bytes. The report stores an object key and display name. Preview and download use authenticated SDK calls. |

## Development

Use Node 24 and the npm lockfile in this repository.

```sh
npm ci
npx deepspace auth login
npx deepspace dev start
```

Run the format checks with `node --test test/report.test.mjs`. Run `npm run build` to compile the app. Deploy a clean commit with `npx deepspace deploy`. DeepSpace provisions the file identity token on first deploy, so test uploads on the deployed app or restart local dev after that deploy.

## Verify the main flow

1. Open the live URL signed out. Select a sample report, change its status, and copy its Markdown.
2. Sign in, create a new report, and refresh to check that it persisted.
3. Open the workspace in a second tab under the same account. Edit the observed behavior and change the status in the first tab. Check that the second tab updates on its own.
4. Attach a small PNG, preview it, reload, and download it. Copy the Markdown and check that it lists the screenshot by name.
5. Sign in as a different account in a separate browser profile. Verify the first user's report is absent and the first user's screenshot cannot be opened.

## Scope and tradeoffs

The workspace is private, with Markdown as the handoff format. Screenshots are downloaded separately so the reporter chooses exactly where to send them. The initial version supports one screenshot per report and uses the status field to keep fixed reports available for reference.

File uploads and record writes are separate operations. If the upload succeeds and linking fails, the attachment panel can retry linking the same object while it remains open. A future version could reconcile unlinked files after an interrupted session and add replacement and deletion controls.

## Code map

| File | Responsibility |
| --- | --- |
| `src/pages/index.tsx` | Public sample workspace with in-memory data. |
| `src/pages/(app)/(protected)/workspace.tsx` | Authenticated workspace with confirmed record writes. |
| `src/schemas/reports-schema.ts` | Record fields, options, and ownership rules. |
| `src/reprodesk/Workspace.tsx` | Report list, form, detail view, and status filtering. |
| `src/reprodesk/Evidence.tsx` | Private screenshot upload, preview, and download. |
| `src/reprodesk/report.ts` | Report model, sample data, and Markdown formatting. |
