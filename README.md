# Tintype | Instructor run guide

Extract the full ZIP. Double-click index.html in a recent desktop Edge or Chrome browser with JavaScript enabled. On Windows PowerShell from the extracted directory, run:

```powershell
Start-Process .\index.html
```

No install, server, build, internet connection or sign-in is required. Keep src beside index.html. Expect a split landscape with Sunset selected. The right side is processed. Drag the divider or focus it and use arrow keys.

1. Select Red ×2 and scroll to Pixel walkthrough. Compare red 320 with displayed 255. Apply inverse to recover 160 from the floating-point mix.
2. Select Swap and set Second matrix B to Red ×2. Reverse order to see the change in the pixel calculation.
3. Switch B off and select Gray. The inverse is disabled because all three output rows coincide.
4. Open image accepts local JPEG, PNG or WebP up to 12 MiB. The browser scales to fit 1200 × 900 and flattens transparency on white. Reset returns to the sample and initial controls.

The application processes encoded channel values. It cannot reverse clipping in an imported file. Test pixels are independent until the image is clicked. Edits to A keep the selected B.

## Deploy the GitHub repository to Vercel

Import the repository as a new Vercel project. Keep the repository root as the project root, choose **Other** if prompted for a framework, and click **Deploy**. No environment variables or packages are needed.

The repository includes `vercel.json` and `build.mjs`. Run `node build.mjs` locally to preview the deployment by opening `dist/index.html`. Only the application files go into the site. The academic ZIP is for offline use.

## Optional verification and report generation

With Node 24, Python 3.12, desktop Microsoft Edge and the two pinned Python tools in requirements.txt, run from this directory:

```powershell
node --test tests/math.test.js
python -m pip install --target .tools -r requirements.txt
$env:PYTHONPATH = '.tools'
python tests/browser.py
python report/print.py
python package.py
```

The browser test refreshes screenshots. The report script prints report/report.html to Tintype.pdf and rasterizes seven pages into .review for inspection. Edit the five bracketed fields in report/report.html before generating a named copy. The packaging script rebuilds Tintype-submission.zip from an explicit file list.

## Source and credits

index.html loads src/math.js (matrix functions), src/landscape.js (original seeded Canvas art) and src/app.js (controls and rendering). src/style.css uses installed system fonts. The logo is inline vector geometry. No third-party assets ship with the app. See Tintype.pdf for sources and the AI production note.
