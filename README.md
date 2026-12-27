# RehaLink — Parent Questionnaire

A static Arabic RTL questionnaire for GitHub Pages, with Google Sheets storage through Google Apps Script and a password-protected owner dashboard.

## Project files

- `index.html` — public questionnaire (GitHub Pages)
- `Code.gs` — Google Apps Script backend and spreadsheet setup
- `Admin.html` — private dashboard rendered by Apps Script (not hosted on GitHub Pages)

## 1. Create the Google Sheets backend

1. Sign in to the Google account that should own the responses.
2. Open [Google Apps Script](https://script.google.com/) and create a **New project** named `RehaLink Questionnaire`.
3. Replace the contents of `Code.gs` with the local `Code.gs` file from this project.
4. Click **+** next to Files → **HTML**, name it exactly `Admin`, and paste the contents of `Admin.html`.
5. In the Apps Script editor, select the `setup` function and click **Run**.
6. Approve the requested Google permissions. The setup function creates a spreadsheet named `RehaLink — استبيان الأولياء` and generates a long, random one-time dashboard password.
7. Open the execution log (**Execution log**) and copy the one-time dashboard password. Store it in a password manager; it is not saved in plaintext and cannot be recovered from the script. The script properties `SPREADSHEET_ID`, `ADMIN_SALT`, and `ADMIN_HASH` are created automatically. Do not share these values.
8. Deploy → **New deployment** → select type **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone** (the public survey must be able to submit without Google sign-in)
9. Click Deploy, authorize if prompted, and copy the Web App URL ending in `/exec`.
10. Keep the spreadsheet private. Do not publish it or share it with respondents.

> The Apps Script Web App must be deployed as **Anyone** for public submissions. The dashboard itself checks a separate password on the server; use a unique strong password and never put it in the GitHub repository.

## 2. Connect the public website

1. Open `index.html`.
2. Find this line near the bottom:

   ```js
   const APPS_SCRIPT_URL = 'PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE';
   ```

3. Replace the placeholder with the Web App URL copied in step 9. Keep the URL inside the quotes.
4. Save `index.html`.

## 3. Publish on GitHub Pages

1. Create a GitHub repository, for example `rehalink-questionnaire`.
2. Upload `index.html` and the complete `assets/` folder to the repository root, preserving the folder name and file paths. Also include `README.md` if you want project documentation. Do not upload any private spreadsheet data or admin password.
3. Open repository Settings → Pages.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Your public address will look like:

   `https://YOUR-GITHUB-USERNAME.github.io/rehalink-questionnaire/`

## 4. Open the owner dashboard

Use the Apps Script Web App URL with `?page=admin` appended:

`https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec?page=admin`

Enter the one-time dashboard password printed in the `setup()` execution log. Bookmark this URL privately. Do not add it to the public questionnaire or GitHub README.

## 5. Updating the backend

If you change `Code.gs` or `Admin.html`, save the project and use **Deploy → Manage deployments → Edit → New version → Deploy**. The Web App URL usually remains the same for an edited deployment.

If you change only the public `index.html`, commit and push the updated file to GitHub; Pages will rebuild automatically.

## Privacy and security notes

- The questionnaire does not ask for names, phone numbers, email addresses, or exact addresses.
- The optional free-text fields can still contain identifying or health information if respondents type it. The page warns respondents not to include names or personal medical details. Review whether those fields are necessary before broad distribution.
- The optional wilaya field is coarse location data; remove it if you do not need regional analysis.
- The Apps Script endpoint is publicly callable because it must accept public submissions. It validates the form ID, consent, question count, answer types, allowed choices, and multi-select limits. It is not a strong anti-spam system; if the survey receives abuse, add a CAPTCHA or move to a backend with stronger abuse controls.
- Anyone with the Apps Script admin URL still needs the password. Keep the password unique, do not share the spreadsheet, and do not commit it to GitHub.
- Google Apps Script and Sheets are operated by Google; review their current privacy and retention terms before collecting real responses, especially because the questionnaire concerns children and support/therapy needs.

## Test before sharing

1. Open the GitHub Pages site and submit one clearly labelled test response.
2. Open the private spreadsheet and verify that a new row appears.
3. Open the admin URL, sign in, and verify the response count and charts.
4. Export CSV and confirm Arabic text displays correctly in Excel/Google Sheets.
5. Delete the test row from the spreadsheet before sharing the public survey.

## Notes

- All 17 original questions and their original answer options have been retained.
- The original `claude.use()` database, user-owner, and download calls have been removed; they are not available on GitHub Pages.
- The public page uses a `no-cors` form-style POST to Apps Script because Apps Script Web Apps do not provide a dependable browser CORS API for this simple static-hosting setup. The public UI confirms the submission flow after the request resolves, but the browser cannot inspect the backend response. Always complete the end-to-end test above before distributing the link.

## 6. One-question-at-a-time experience

The public questionnaire now displays one question per screen. On desktop, a topic-related illustration panel appears beside the question; on mobile, it moves above the question. The illustration, title, and short supporting message change with each question. Once a required question is answered, the **السؤال التالي** button appears. Optional questions can be skipped. The previous button lets respondents revisit earlier questions, and their answers are retained. A smooth horizontal slide transition moves between questions. The progress indicator continues to show the number of answered questions.

The question-side artwork uses 17 locally hosted WebP illustrations in `assets/`. Keep this folder beside `index.html` when publishing; do not rename it unless you also update the image paths in the page. Images are optimized for web delivery and require no third-party image hosting.
