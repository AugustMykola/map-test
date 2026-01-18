# Building a Windows EXE launcher for this project

This repository includes a small Node launcher script at `scripts/launcher.js` that:

- runs `npm start` in the project folder (starts the Angular dev server)
- polls `http://localhost:4200/` until the server responds
- opens the default browser on Windows using `start "" "http://localhost:4200/"`

We cannot embed the whole project into the exe. The generated exe only wraps the launcher script and will call external `npm`/`node` to actually run the dev server. Therefore, the target Windows machine must have Node.js and npm installed and the project dependencies installed (run `npm install` once before using the exe).

Steps to build the EXE (on any machine with Node.js installed; building for Windows on non-Windows hosts is supported by `pkg` via cross-targeting, but building on Windows is recommended):

1. Install `pkg` globally or use the local devDependency added to this project.

# Globally (recommended on build machine)

```bash
npm install -g pkg
```

# Or use local devDependency (already added to package.json):

```bash
npm install
npx pkg scripts/launcher.js --targets node16-win-x64 --output dist/leaflet-launcher.exe
```

2. Build the exe (example using `pkg`):

```bash
# from repo root
npx pkg scripts/launcher.js --targets node16-win-x64 --output dist/leaflet-launcher.exe
```

3. Copy the generated `dist/leaflet-launcher.exe` to the Windows machine (or run it on Windows). On the Windows machine make sure:

- Node.js and npm are installed and available in PATH
- The project dependencies are installed in the project folder (run `npm install` once)

4. To use the exe, run it from the project root (or place it anywhere and set working directory appropriately). The exe will run `npm start`, wait for the server and open the browser when ready.

Notes and limitations

- The exe produced by `pkg` wraps the Node runtime for the target platform but does not bundle the project's node_modules installed outside the exe. The dev server still requires project dependencies and Angular CLI present in the project.
- If you want a fully standalone distribution (including the built app), consider building the app (`ng build --configuration production`) and packaging a small static server into the exe, or produce an installer that bundles the built `dist` folder with a lightweight server.
- If you need me to produce an installer or a fully standalone Windows app (Electron-based) that bundles the built Angular app, I can implement that next (it requires more work and a different approach).

Usage example on Windows (after building and installing dependencies):

1. Open PowerShell in the project directory.
2. Run:

```
./dist/leaflet-launcher.exe
```

The launcher will show console output and open the default browser when the dev server responds.
