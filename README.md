# StudyLoop

A responsive study timer and task planner for engineering students. The app runs in a browser without a build step, external API keys, a database or a subscription.

![StudyLoop at twilight](lake.png)

## Publish on GitHub Pages

GitHub Free requires a public repository for Pages. Anyone can visit a public Pages site. If you only want a private backup, create a private repository and stop after step 3.

1. Sign in at [GitHub](https://github.com/new) and create a repository named `studyloop`. Leave it empty so there is no existing README to replace.
2. Extract the downloaded ZIP. Open the folder containing `index.html`. On the empty repository page, select **uploading an existing file**. For an existing repository use **Add file → Upload files**.
3. Drag all the files inside the extracted folder onto the upload page. Commit to `main`. Check that `index.html` is visible at the top of the repository. Uploading a ZIP or a containing folder will leave the entry page in the wrong location.
4. Open **Settings → Pages**. In **Build and deployment**, set **Source** to **Deploy from a branch**. Select `main` and `/ (root)`, then **Save**.
5. When the deployment finishes, open **Settings → Pages → Visit site**. The usual address is `https://YOUR-USERNAME.github.io/studyloop/`. Open that same link on your phone.
6. Test a one-minute focus session. Check the timer, task list, scene selector and study insights. For Android, use Chrome’s **Add to Home screen** or **Install app** option if offered.

Changes committed to the selected publishing branch will trigger a fresh deployment. If you see a 404, check the **Actions** tab for build status, make sure the selected branch contains the files, and check the case of the repository name and `index.html`.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Using StudyLoop

- Open **Tasks** to add revision, lab, project, placement or assignment work with optional deadlines.
- Select a task, set the focus and break durations in **Settings**, then press **Start focus**. Pause and resume as needed. Changing a running round with a reset discards that round.
- Choose **Sounds** for ambient audio and **Scene** for a different color palette.
- Finish a round to record minutes in **Insights**. Breaks are excluded. The running timer uses an end time so it can catch up on reload.
- Keep the page open for alerts. The site cannot block other Android apps, and a sleeping browser may delay sounds.

## Run locally

From this folder in Windows PowerShell with Python installed, run `py -m http.server 8000 --bind 127.0.0.1`. On macOS or Linux use `python3 -m http.server 8000 --bind 127.0.0.1`. Visit [the local site](http://127.0.0.1:8000/) and press Ctrl+C in the terminal when finished. Hosting on GitHub Pages does not require Python.

## Project files

| File | What it does |
| --- | --- |
| `index.html` | Main screen and dialog structure |
| `style.css` | Layout, colors and responsive rules |
| `app.js` | Timer, tasks, session history, audio and settings |
| `manifest.webmanifest`, `sw.js` | Home-screen metadata and asset caching |
| `lake.png`, `phone.png` | Landscape and portrait pixel art |
| `icon.png`, `small.png` | App icons |
| `art.py` | Optional artwork generator. Run in this folder with Pillow and NumPy installed to regenerate both backgrounds. This overwrites the two PNGs. |
| `DMSans_400Regular.ttf`, `DMSans_700Bold.ttf`, `OFL.txt` | Local DM Sans fonts and the accompanying license |

## Privacy

Tasks, settings and session history are saved in local browser storage. This repository contains no personal task history. Moving to a new address or switching browser profiles or devices starts a separate history. Clearing site data removes it. Other pages on the same origin can access local storage, so avoid storing secrets in tasks. The asset cache does not guarantee full offline use.
