// Shared helpers for the Android scripts: where the SDK and its tools are, the app's package name
// and where the built APK ends up.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const clientDir = fileURLToPath(new URL('..', import.meta.url));
export const androidDir = join(clientDir, 'android');
export const apkPath = join(androidDir, 'app/build/outputs/apk/release/app-release.apk');

const appJson = JSON.parse(readFileSync(join(clientDir, 'app.json'), 'utf8'));
export const androidPackage = appJson.expo.android.package;

/** The Android SDK: ANDROID_HOME, else the default location of Android Studio and the README setup. */
export function androidHome() {
  const sdk = process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT ?? join(homedir(), 'Android/Sdk');
  if (!existsSync(sdk)) {
    fail(`Android SDK not found at ${sdk}. Install it (see README.md) or set ANDROID_HOME.`);
  }
  return sdk;
}

export const adb = () => join(androidHome(), 'platform-tools/adb');
export const emulator = () => join(androidHome(), 'emulator/emulator');

/** Runs a command, streaming its output, and stops the script if it fails. */
export function run(command, args, options = {}) {
  try {
    execFileSync(command, args, { stdio: 'inherit', ...options });
  } catch {
    fail(`Command failed: ${command} ${args.join(' ')}`);
  }
}

/** Runs a command and returns its trimmed output, or '' if it fails. */
export function output(command, args) {
  try {
    return execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

export function fail(message) {
  console.error(message);
  process.exit(1);
}
