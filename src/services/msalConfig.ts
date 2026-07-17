import { PublicClientApplication, type Configuration } from "@azure/msal-browser";
import { config } from "./config";

export const msalConfig: Configuration = {
  auth: {
    clientId: config.azure.clientId,
    authority: `https://login.microsoftonline.com/${config.azure.tenantId}`,
    redirectUri: config.azure.redirectUri
  },
  cache: {
    // sessionStorage avoids tokens lingering across browser sessions/tabs
    cacheLocation: "sessionStorage",
    storeAuthStateInCookie: false
  }
};

export const loginRequest = {
  scopes: [config.powerbi.scope]
};

export const msalInstance = new PublicClientApplication(msalConfig);
