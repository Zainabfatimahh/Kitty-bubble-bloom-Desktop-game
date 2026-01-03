const { app, BrowserWindow, ipcMain } = require("electron");

function createWindow() {
  const win = new BrowserWindow({
    fullscreen: true,
    resizable: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.loadFile("index.html");

  ipcMain.on("exit-game", () => {
    app.quit();
  });
}

app.whenReady().then(createWindow);
