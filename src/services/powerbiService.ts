import { InteractionRequiredAuthError, type AccountInfo } from "@azure/msal-browser";
import { msalInstance, loginRequest } from "./msalConfig";
import { config } from "./config";

export async function getAccessToken(account: AccountInfo): Promise<string> {
  try {
    const result = await msalInstance.acquireTokenSilent({ ...loginRequest, account });
    return result.accessToken;
  } catch (err) {
    if (err instanceof InteractionRequiredAuthError) {
      const result = await msalInstance.acquireTokenPopup(loginRequest);
      return result.accessToken;
    }
    throw err;
  }
}

export interface ReportMeta {
  embedUrl: string;
  reportId: string;
  datasetId: string;
  name: string;
}

/**
 * "User Owns Data" embedding: the caller's own AAD access token doubles as
 * the Power BI embed token (tokenType Aad), so no backend embed-token
 * service is required. The token still needs Report.Read.All (or similar)
 * delegated permission — see README for the full Azure AD setup.
 */
export async function fetchReportMeta(accessToken: string): Promise<ReportMeta> {
  const res = await fetch(
    `https://api.powerbi.com/v1.0/myorg/groups/${config.powerbi.workspaceId}/reports/${config.powerbi.reportId}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!res.ok) throw new Error(`Power BI API returned ${res.status}`);
  const json = await res.json();
  return {
    embedUrl: json.embedUrl,
    reportId: json.id,
    datasetId: json.datasetId,
    name: json.name
  };
}
