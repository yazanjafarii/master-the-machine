# Master the Machine

Website for Master the Machine by Yazan Jafari ([@yazanjaafari](https://www.instagram.com/yazanjaafari/)): kinesiology, psychology and philosophy, an injury finder with 120 conditions, exercise sketches and research references, a body systems explorer and rehab plans.

Live site: https://yazanjafarii.github.io/master-the-machine/

## How it's built
- `index.html`, `plans.html`: pages
- `assets/css/style.css`: styles (pistachio, navy, blue, plum, white, black)
- `assets/js/app.js`: spaces, injury finder, exercises, systems explorer, contact
- `assets/js/finder-lex.js`: turns plain-language descriptions into body spots and symptom patterns
- `assets/js/conditions-*.js`: condition database with PubMed references
- `assets/js/sketch.js`, `assets/js/exercises.js`: exercise sketch engine and library
- `assets/js/body3d.js`: three.js viewer for the injury-finder body and x-ray anatomy
- `assets/js/systems.js`: body systems and regions content
- `model/build_mh.py`: builds the realistic body from the MakeHuman base mesh (CC0 public domain, free for commercial use with no credit needed), labels the ten pain regions and bakes the shading. All 3D on the site is built here; no third-party models are embedded.
- `model/`: other Python scripts sculpt the skeleton and organs from signed distance fields
- `tools/`: compresses the meshes (meshoptimizer + gzip) into small chunks
- `.github/workflows/pages.yml`: builds the 3D models and deploys the site on every push

## Payments
Paste Stripe Payment Link URLs into `window.MTM_PAY` near the bottom of `plans.html` to switch on card checkout.

Educational content only. Not medical advice.
