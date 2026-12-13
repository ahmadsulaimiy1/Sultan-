# Photo restoration pipeline

Used to rebuild every photograph in `assets/images/graded/` (and the leadership
portraits) from the largest original available.

1. `sources.json` maps each photo to its best original (project history, the
   `shroyalschools` photo repository, or the owner's iPhone originals once supplied).
2. `run_sr.py` restores detail with Real-ESRGAN (`realesr-general-x4v3`, denoise 0.5),
   4x, capped at 3200 px on the long side. No generative face model is used, so
   faces keep their identity. CPU is fine (about 30 s a photo).
3. `export.py` applies the grade in `grade.py` (three looks: buildings, rooms,
   people) and writes `-800`, `-lg` (1600) and `-xl` (2400) WebP files and the
   leadership thumbnails.
4. `blur_sign.py` re-blurs the phone-number strip on the `campus-hero` signboard
   (a standing decision from the publications audit). Run it after every export.

Needs: `pip install torch --index-url https://download.pytorch.org/whl/cpu`,
`pip install pillow numpy opencv-python-headless`, and the two model files from
the Real-ESRGAN v0.2.5.0 release in `$SR_MODELS`.
