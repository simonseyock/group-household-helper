// Builds a standalone Android APK locally, without EAS (ADR 0004): `expo prebuild` generates the
// native project in android/ (not committed), then Gradle builds a release APK with the JavaScript
// bundled in, so it runs without the Metro dev server. It is signed with the debug key.
//
// Usage: npm run android:build
//        npm run android:build -- --clean     regenerate android/ from scratch (after changing app.json or native dependencies)
//
// The server address isn't part of the build: the app asks for it on first launch (#88).
//
// Environment:
//   ANDROID_ABIS  CPU architectures to build, comma-separated (default: all four).
//                 `x86_64` is enough for the emulator and builds much faster.
import { androidDir, androidHome, apkPath, clientDir, run } from './android-sdk.mjs';

const clean = process.argv.includes('--clean');
const env = {
  ...process.env,
  ANDROID_HOME: androidHome(),
  CI: '1', // keeps `expo prebuild` from asking questions
};

run('npx', ['expo', 'prebuild', '--platform', 'android', '--no-install', ...(clean ? ['--clean'] : [])], {
  cwd: clientDir,
  env,
});

const gradleArgs = ['assembleRelease'];
if (process.env.ANDROID_ABIS) {
  gradleArgs.push(`-PreactNativeArchitectures=${process.env.ANDROID_ABIS}`);
}
run('./gradlew', gradleArgs, { cwd: androidDir, env });

console.log(`\nBuilt ${apkPath}`);
