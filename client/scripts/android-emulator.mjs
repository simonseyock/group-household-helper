// Starts the Android emulator, installs the latest built APK on it and opens the app. If an
// emulator is already running, it uses that one instead of starting a second.
//
// Usage: npm run android:emulator
//        npm run android:emulator -- --headless   no emulator window (CI, scripted checks)
//
// Environment:
//   ANDROID_AVD  the virtual device to start (default: the first one `emulator -list-avds` shows)
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

import { adb, androidPackage, apkPath, emulator, fail, output, run } from './android-sdk.mjs';

const BOOT_TIMEOUT_SECONDS = 300;

if (!existsSync(apkPath)) {
  fail(`No APK at ${apkPath}. Build it first with: npm run android:build`);
}

const runningEmulator = () =>
  output(adb(), ['devices'])
    .split('\n')
    .map((line) => line.split('\t'))
    .find(([serial, state]) => serial.startsWith('emulator-') && state === 'device')?.[0];

let serial = runningEmulator();
if (serial) {
  console.log(`Using the running emulator ${serial}.`);
} else {
  const avd = process.env.ANDROID_AVD ?? output(emulator(), ['-list-avds']).split('\n')[0];
  if (!avd) {
    fail('No Android virtual device found. Create one first (see README.md) or set ANDROID_AVD.');
  }
  console.log(`Starting the emulator ${avd}...`);
  const args = ['-avd', avd, ...(process.argv.includes('--headless') ? ['-no-window', '-no-audio'] : [])];
  // Detached, so the emulator keeps running after this script ends.
  spawn(emulator(), args, { detached: true, stdio: 'ignore' }).unref();
}

console.log('Waiting for the emulator to boot...');
const deadline = Date.now() + BOOT_TIMEOUT_SECONDS * 1000;
for (;;) {
  serial = runningEmulator();
  if (serial && output(adb(), ['-s', serial, 'shell', 'getprop', 'sys.boot_completed']) === '1') break;
  if (Date.now() > deadline) fail(`The emulator didn't boot within ${BOOT_TIMEOUT_SECONDS} seconds.`);
  await sleep(2000);
}

console.log(`Installing ${apkPath}...`);
run(adb(), ['-s', serial, 'install', '-r', apkPath]);
run(adb(), ['-s', serial, 'shell', 'am', 'start', '-n', `${androidPackage}/.MainActivity`]);
console.log(`Installed and opened ${androidPackage} on ${serial}.`);
