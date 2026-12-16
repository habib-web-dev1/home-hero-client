import { demoUser, demoAdapter } from "./demo";
import axios from "axios";
import { auth } from "../firebase/firebaseConfig";

async function authorization() {
  if (demoUser || !auth.currentUser) throw new Error("Sign in to continue");
  return "Bearer " + await auth.currentUser.getIdToken();
}

export const privateApi = axios.create();
privateApi.interceptors.request.use(async (request) => {
  if (demoUser) {
    request.adapter = demoAdapter;
    return request;
  }
  request.headers.Authorization = await authorization();
  return request;
});

export async function privateFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { ...options.headers, Authorization: await authorization() },
  });
  if (!response.ok) {
    const error = new Error("Request failed (" + response.status + ")");
    error.status = response.status;
    throw error;
  }
  return response;
}
