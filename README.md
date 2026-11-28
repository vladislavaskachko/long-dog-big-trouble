# Long Dog, Big Trouble — browser / PWA version

This is a browser compatibility port of the LeCodes export. It keeps the original game modules and adds a small browser runtime for the LeCodes Canvas/UI APIs, plus PWA metadata and offline caching.

## Publish it so anyone can play

The easiest option is Netlify Drop:

1. Download and unzip `Long-Dog-Big-Trouble-PWA.zip` on your Windows computer.
2. Open the `longdog_web` folder. You should see `index.html`, `compiled`, `src`, and `public`.
3. Open https://app.netlify.com/drop in your browser.
4. Drag the **longdog_web folder** onto the drop area (or drag its contents if the site asks for files).
5. Wait for Netlify to publish the site and copy the generated `https://....netlify.app` link.
6. Send that link to friends. It opens as a normal website; HTTPS is enabled by Netlify automatically.

Important: deploy the folder containing `index.html` itself. Do not upload only `src`, `compiled`, or `public`.

## Add it to an iPhone home screen

1. Open the published HTTPS link in **Safari** (not an in-app browser).
2. Tap Share.
3. Choose **Add to Home Screen**.
4. Tap Add. Launch the game from the new icon.

On Android, use the browser menu → Install app / Add to Home Screen.

## Local testing on Windows

Install Node.js, then in PowerShell inside this folder run:

```powershell
npx http-server . -p 8080
```

Open `http://localhost:8080` on the computer. Service workers/PWA installation require HTTPS (or localhost).

## Notes

- The game is designed for landscape orientation; rotate a phone horizontally for the intended layout.
- Progress is stored locally in the browser on that device.
- The compatibility runtime is in `src/boot.js`; the original game modules are in `compiled/` and their TypeScript sources in `src/`.
- This is a first browser port, not an official LeCodes web export. Module syntax was checked, but please do a quick real-device playtest before sharing widely; LeCodes' proprietary rendering and touch behavior may differ from the browser shim.
