module.exports = {
  appId: 'com.minecraft-launcher.app',
  productName: 'Minecraft Launcher',
  directories: {
    buildResources: 'assets',
    output: 'dist',
  },
  files: ['dist/**/*', 'public/**/*'],
  win: {
    target: ['nsis', 'portable'],
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
  },
  mac: {
    target: ['dmg', 'zip'],
  },
  linux: {
    target: ['AppImage', 'deb'],
  },
};
