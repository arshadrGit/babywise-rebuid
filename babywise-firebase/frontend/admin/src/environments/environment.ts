// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  localUrl: {
    functionsUrl: "http://localhost:5001"
  },
  production: true,
  firebase: {
    apiKey: 'AIzaSyAatbf8XXWt6SIWBOprv8AnqvDQmyxpm6Y',
    authDomain: 'babywise-80aad.firebaseapp.com',
    databaseURL: 'https://babywise-80aad.firebaseio.com/',
    projectId: 'babywise-80aad',
    storageBucket: 'gs://babywise-80aad.appspot.com/',
    messagingSenderId: '97672146628',
  }
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
