# Study Space — MBA Semester 3

React + Vite, text-only, responsive, bilingual (English and roman Hinglish).
No login, backend, API or database. Local browser storage saves language, theme, read topics and best scores / unlocked units. Clearing storage or switching browsers resets/separates progress. 

## Windows PowerShell
Extract this ZIP on Desktop so that Desktop\study_react\package.json exists.
```powershell
cd "$HOME\Desktop\study_react"
npm install
npm run dev
```
Open the URL shown by Vite. To test the production version:
```powershell
npm run build
npm run preview
```

## Deploy to GitHub Pages
Create a new empty GitHub repository called study_react. In PowerShell:
```powershell
git init
git add .
git commit -m "Build MBA study portal"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/study_react.git
git push -u origin main
```
In repository Settings > Pages > Build and deployment > Source choose GitHub Actions. Run the workflow in Actions if necessary. The expected URL is https://YOUR_USERNAME.github.io/study_react/ . GitHub Pages hosting on a public repository is typically free; check your GitHub plan if private.

## Learning flow
Six requested electives, five syllabus units each, four grouped lesson topics per unit (120 lessons). Each has an authored bilingual explanation, practical hypothetical example, application, and five structured revision questions with answers derived from those notes. The study guide is concise; related syllabus items are grouped instead of being split into every comma-separated term. Unit test: eight MCQs (two per lesson), shuffled question/option order, 90% minimum (8/8 for an eight-item test). No timers. Failed attempt shows feedback and permits retry or the optional override. The override is a convenience only; it is not secure in a public static React application. The celebratory animation appears on advancement.

Dates from supplied tentative schedule PDF. All examples are illustrative, not verified corporate case histories. Labour law notes address historical syllabus concepts, not current legal advice; verify current legal requirements separately. Strategic Management is excluded because it was not one of the six specified codes.

Edit notes in src/content.txt (each lesson line has seven pipe-separated values). UI and tests in src/main.jsx, content parsing and answer templates in src/data.js.
