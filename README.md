# PALong — Project Case Study

Case-study page for PALong, a portable companion robot that helps older adults drive safely, practice new ways to get around, and stay independent after driving cessation.
Made for the **Human-Centered Robotics for Longevity** challenge.

It's a static site (one HTML file plus images), so there's no build step.

## Publish on GitHub Pages
1. Push `index.html`, `img/`, `.nojekyll` and `README.md` to the root of the repo.
2. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, then pick `main` and `/ (root)`.
3. After a minute or so the site is live at `https://<your-username>.github.io/<repo-name>/`.

## Files
```
index.html   ← the whole page: markup, styles and scripts are inline
img/         ← renders, expression faces, storyboard frames, photos
```

## Editing
- Text, styles and interactions are all in `index.html`.
- Expression faces are `img/face-01.jpg` … `face-12.jpg`.
- Storyboard frames are `img/s1-1…8.jpg`, `img/s2-1…8.jpg` and `img/s3-1…2.jpg`, one set per scenario.
- The font (Roboto) loads from Google Fonts; everything else is local.

## Notes
- The page follows the system light/dark setting.
- All web demos are simulations. They don't provide real navigation or vehicle-safety functions.
