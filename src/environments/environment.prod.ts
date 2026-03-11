/** Production environment configuration */
export const environment = {
  production: true,
  apiUrl: 'https://your-api-domain.com/api',
  aiApiUrl: 'https://api.openai.com/v1',
  aiApiKey: '', // Injected at build time
  firebase: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
  },
};
