
import { NativeConnection, Worker } from "@temporalio/worker";

import { env } from "./config/env";

import * as supplierActivities from "./activities/supplier.activities";
import * as hotelActivities from "./activities/hotel.activities";

async function runWorker() {

  const connection = await NativeConnection.connect({
    address: env.temporalAddress
  });

  const worker = await Worker.create({
    connection,

    namespace: env.temporalNamespace,

    taskQueue: env.temporalTaskQueue,

    workflowsPath: require.resolve(
      "./workflows/hotel.workflow"
    ),

    activities: {
      ...supplierActivities,
      ...hotelActivities
    }
  });

  console.info(
    `[Worker] Listening on ${env.temporalTaskQueue}`
  );

  await worker.run();
}

runWorker().catch((error) => {
  console.error("[Worker] Fatal error:", error);
  process.exit(1);
});
