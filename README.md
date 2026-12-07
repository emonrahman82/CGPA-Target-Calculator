# NSU CGPA Target Calculator

An unofficial web calculator that shows the GPA you need to reach a target CGPA, based on the
[North South University grading policy](https://www.northsouth.edu/academic/grading-policy.html).

## Features

- Required GPA over your remaining credits, and whether the target is reachable
- Suggested grade mix with the matching marks
- Highest CGPA you can still reach, and semesters left
- Course-by-course CGPA from your grades and credits
- Retake planner (courses graded B or lower; the best grade counts)
- NSU grade scale, light and dark mode switch in white, black and #BC1823, phone friendly

## Run it

Open `index.html` in a browser. No build step or installation is needed.

## Publish with GitHub Pages

1. Create a new repository on GitHub.
2. Choose **Add file > Upload files**, upload all the files in this folder and commit.
3. Open **Settings > Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, then `main` and `/ (root)`. Save.
5. After a few minutes the site is at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

## Formula

    required GPA = (target CGPA x (counted credits + new credits) - current points) / new credits

where current points = current CGPA x counted credits, plus any gain from retakes.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page structure |
| `style.css` | Design and themes |
| `script.js` | Calculations and grade scale |

## Disclaimer

Not affiliated with North South University. Instructors set their own grade cut-off marks.
Check the official policy and your grade report before making academic decisions.
