
import { Connection, Client } from "@temporalio/client";
import { env } from "../config/env";

let temporalClient: Client | undefined;

export async function getTemporalClient(): Promise<Client> {
  if (!temporalClient) {
    const connection = await Connection.connect({
      address: env.temporalAddress
    });

    temporalClient = new Client({
      connection,
      namespace: env.temporalNamespace
    });
  }

  return temporalClient;
}
