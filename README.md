# TON Workout — Expo Prototype

A local workout-tracking prototype built with Expo, React Native, and Tamagui. This is separate from [TonWorkout](https://github.com/adwaiyrandale/TonWorkout), the native SwiftUI iOS app.

The prototype has an exercise library with custom exercises, reusable templates, and set logging for weight and reps. It stores workout data in SQLite on the device. History summarizes stored sessions; the workout screen's **Finish** action returns to the previous screen without recording the workout duration.

## Development

With Node.js 20.19.4 or later and npm installed, run this from the repository root:

```sh
npm ci
npm start
```

Use `npm run ios` for a native build on macOS with Xcode, or `npm run android` with an Android Studio development environment. The manifest also provides `npm run web`; the browser workflow is not verified here.

[`app/`](app/) contains the screens and routes. [`db/schema.ts`](db/schema.ts) defines the local data model and seeds the exercise library.
