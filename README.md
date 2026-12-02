# PALong

**A portable robot companion that supports older adults through every stage of driving, from confident trips to life beyond the wheel.**

<p align="center">
  <img src="img/pal-a.jpg" alt="PALong, a small white egg-shaped robot with a square display face, sitting on its light-ring dock" width="520">
</p>

Project case study for the **Stanford Longevity Design Challenge 2026–27** (Mobility and Physical Safety).

**Live page:** https://dn0908.github.io/PALong/

## Why PALong

For many older Americans, the car is how everyday life happens: groceries, the doctor, a friend's birthday. Driving gets harder quietly, and few people have a plan for what comes next.

- About 9 in 10 daily trips by adults 65+ are made in a car.
- 68% of drivers 65+ already avoid driving in at least one situation, such as bad weather or at night.
- 54% have no plan for when they can no longer drive.
- Giving up driving is linked to nearly double the odds of depressive symptoms.

Sources are cited next to each figure on the page.

## What it does

PALong rides on the dashboard, then lifts off and clips to a bag strap when you step out.

<p align="center">
  <img src="img/pal-car.jpg" alt="PALong on a car dashboard, smiling and saying “Good morning, Susan!”" width="640">
</p>

| Pain point | What PALong offers |
|---|---|
| Some drives feel stressful | Voice-first guidance and stress-aware rest offers |
| The trip is bigger than the drive | Arrival support: parking, reminders, find my car |
| Asking for help feels like a burden | Ask-first sharing with family and friends |
| No plan for life after driving | Route recipes on a detachable display, to practise other ways to get around |

While the car is moving, PALong keeps its lines short and its motion small.

## How it's built

Off-the-shelf parts, a 3D-printed shell, and speech processed on the robot.

- **Display puck:** 2.0″ 320×240 screen on a magnetic pogo-pin mount
- **Two-axis neck:** 2 micro servos to nod and turn
- **Listen and speak:** 4-mic array with noise suppression, 40 mm speaker
- **Think:** Raspberry Pi with on-device speech, no phone needed
- **Sense:** GNSS, motion sensor, hall sensor that detects docking
- **Power:** 5,000 mAh battery, USB-C, base with light ring

Prototype parts come to $298.96. The target retail price is $199, or $59 for a smartphone kit, with no subscription.

## Team

| Name | Role | Affiliation |
|---|---|---|
| Eunjung Kim | UX Designer | Carnegie Mellon University · Master, Interaction Design |
| Chloe Kim | UX Designer | Harvard University · Master, Design Engineering |
| Diana Nam | Robotics Engineer | MIT · PhD, Mechanical Engineering |

## About this repo

A static site with no build step.

```
index.html   ← the whole page: markup, styles and scripts are inline
img/         ← renders, expression faces, storyboard frames, photos
```

To publish on GitHub Pages, go to **Settings → Pages**, choose **Deploy from a branch**, then pick `main` and `/ (root)`.

The demos on the page are simulations. They don't provide real navigation or vehicle-safety functions.
