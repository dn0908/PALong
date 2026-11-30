# [NAME] — Mobility changes. Independence continues.

Homepage for a portable companion robot that helps older adults drive safely, practice new ways to get around, and stay independent after driving cessation.
Made for the **Human-Centered Robotics for Longevity** challenge.

It's a static site (plain HTML/CSS/JS), so there's no build step.

## Publish on GitHub Pages
1. Create a repository, for example `robot-site`.
2. Upload everything in this folder (`index.html`, `assets/`, `.nojekyll`, `README.md`) to the root of the repo.
3. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, then pick `main` and `/ (root)`.
4. After a minute or so the site is live at `https://<your-username>.github.io/robot-site/`.

## Change the name, images or 3D model
Everything you'd normally change lives in **`assets/js/config.js`**:

| Setting | What it does |
|---|---|
| `robotName` | Replaces every `[NAME]` on the page |
| `heroImage` | Shows an image of your robot in the hero instead of the SVG robot |
| `modelUrl` | Loads your `.glb` model in the 3D scroll section. Name the head node `Head` so it can nod and turn, and name the screen mesh `Face` or `Screen` so the animated expressions appear on it |
| `storyImages` | 8 storyboard scenes (default: `assets/images/story/panel-1…8.jpg`) |
| `explodedImage` | Exploded-view image for the Design section |
| `repoUrl`, `contactEmail` | Links |

If you replace `exploded-view.jpg`, update the numbered hotspot positions (`PARTS` in `assets/js/main.js`, given in % of the image).

## Files
```
index.html
assets/css/style.css
assets/js/config.js     ← edit me
assets/js/robot.js      ← 2D SVG robot (hero, simulator, fallback)
assets/js/robot3d.js    ← 3D scroll scene (Three.js from the jsDelivr CDN)
assets/js/pov.js        ← first-person outing view (recipe section)
assets/js/main.js       ← interactions
assets/js/features.js   ← problem charts, animated storyboard, software architecture
assets/images/          ← temporary concept art
```

## Notes
- Accessibility: the page supports keyboard navigation, has a larger-text toggle (A+) and reduced-motion support, and shows captions for everything the robot "says".
- If the 3D library can't load, the 2D robot is shown instead.
- All web demos are simulations. They don't provide real navigation or vehicle-safety functions.
