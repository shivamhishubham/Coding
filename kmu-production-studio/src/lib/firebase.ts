import { initializeApp } from "firebase/app";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const provider = new GoogleAuthProvider();
provider.addScope("https://www.googleapis.com/auth/youtube.readonly");
provider.addScope("https://www.googleapis.com/auth/youtube.upload");
provider.addScope("https://www.googleapis.com/auth/youtube");

/**
 * Fetch authenticated user's real YouTube channels
 */
export async function fetchYouTubeChannels(accessToken: string) {
  const url = "https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true";
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch channels from YouTube API: ${res.statusText}`);
  }
  return res.json();
}

export { signInWithPopup, GoogleAuthProvider };
