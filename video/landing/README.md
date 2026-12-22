# Landing page film

27 seconds, 1920x1080, 30 fps, no sound. `scene.html` draws any moment from one function, `render(seconds)`;
`film.cjs` steps through it and pipes frames to ffmpeg. The four screens are captures of `/demo-target/*`.

From this folder, with the root `npm install` and `npx playwright install chromium` done and ffmpeg on your PATH:

```bash
node film.cjs still 5,10.8,19.5          # check a few moments
node film.cjs run 0 810 film.mp4         # render everything
ffmpeg -i film.mp4 -vf scale=1600:900 -c:v libx264 -b:v 1500k -pix_fmt yuv420p \
  -movflags +faststart ../../public/video/trapkiller.mp4
```

Captions are the `CAP` and `BIG` lists in `scene.html`.
