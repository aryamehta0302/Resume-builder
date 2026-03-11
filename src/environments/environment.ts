/** Development environment configuration */
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  aiApiUrl: 'https://api.openai.com/v1',
  aiApiKey: '', // Set via env variable, never commit real keys
  firebase: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
  },
};
