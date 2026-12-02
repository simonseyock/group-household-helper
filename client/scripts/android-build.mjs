// Builds a standalone Android APK locally, without EAS (ADR 0004): `expo prebuild` generates the
// native project in android/ (not committed), then Gradle builds a release APK with the JavaScript
// bundled in, so it runs without the Metro dev server. It is signed with the debug key.
//
// Usage: npm run android:build
//        npm run android:build -- --clean     regenerate android/ from scratch (after changing app.json or native dependencies)
//
// Environment:
//   EXPO_PUBLIC_API_BASE_URL  server API the app talks to, fixed at build time (default: the host's
//                             port 8080 as seen from the emulator, http://10.0.2.2:8080/api)
//   ANDROID_ABIS              CPU architectures to build, comma-separated (default: all four).
//                             `x86_64` is enough for the emulator and builds much faster.
import { androidDir, androidHome, apkPath, clientDir, run } from './android-sdk.mjs';

const clean = process.argv.includes('--clean');
const env = {
  ...process.env,
  ANDROID_HOME: androidHome(),
  EXPO_PUBLIC_API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://10.0.2.2:8080/api',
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

console.log(`\nBuilt ${apkPath}\nServer API: ${env.EXPO_PUBLIC_API_BASE_URL}`);
