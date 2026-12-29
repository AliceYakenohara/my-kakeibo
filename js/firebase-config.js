// Firebase の接続設定。apiKey は公開ページに埋め込む前提の識別子で、
// データを守るのは Firestore セキュリティルール（firestore.rules）側。
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAJOpM1kmn4O9vXxMsVj7jRjmI0WrYbxZ0',
  authDomain: 'my-kakeibo-bbc98.firebaseapp.com',
  projectId: 'my-kakeibo-bbc98',
  storageBucket: 'my-kakeibo-bbc98.firebasestorage.app',
  messagingSenderId: '284396963550',
  appId: '1:284396963550:web:b0b0e336856dfbeee8a44f',
};

// compat SDK のバージョン（CDN から読む。ビルドなし維持のため）
const FIREBASE_SDK_VERSION = '10.12.2';

// Google Identity Services 用のウェブクライアントID（公開前提の識別子）
const GOOGLE_WEB_CLIENT_ID = '284396963550-d23ngqhsd76fcphdmiscolreq4f76s77.apps.googleusercontent.com';
