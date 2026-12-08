const { initializeTestEnvironment } = require("@firebase/rules-unit-testing");

async function check9Callouts() {
  const custCheckpoints = [1, 8, 15, 22, 29];
  const prodCheckpoints = [1, 10, 20, 30];

  let ruleChecks = [];
  for (const c of custCheckpoints) {
    ruleChecks.push(`exists(/databases/$(database)/documents/distributor_customers/$(resource.data.distributor_id + '_' + '${c}'))`);
  }
  for (const p of prodCheckpoints) {
    ruleChecks.push(`exists(/databases/$(database)/documents/distributor_products/$(resource.data.distributor_id + '_' + '${p}'))`);
  }

  console.log("Total callouts in rule:", ruleChecks.length); // 9 callouts!

  const rules = `
    rules_version = '2';
    service cloud.firestore {
      match /databases/{database}/documents {
        match /users/{userId} {
          allow read: if true;
          allow update: if request.auth.uid == userId && (
            (resource.data.status == 'provisioning' &&
             request.resource.data.status == 'active' &&
             request.resource.data.provisioning_status == 'completed' &&
             ${ruleChecks.join(" && \n             ")})
          );
        }
        match /distributor_customers/{id} { allow read, write: if true; }
        match /distributor_products/{id} { allow read, write: if true; }
      }
    }
  `;

  const testEnv = await initializeTestEnvironment({
    projectId: "demo-9-callouts",
    firestore: { rules, host: "127.0.0.1", port: 8080 }
  });

  const db = testEnv.authenticatedContext("u1").firestore();

  // Seed the 9 checkpoints
  await testEnv.withSecurityRulesDisabled(async (admin) => {
    const aDb = admin.firestore();
    await aDb.collection("users").doc("u1").set({ distributor_id: "TEN-u1", status: "provisioning" });
    for (const c of custCheckpoints) {
      await aDb.collection("distributor_customers").doc(`TEN-u1_${c}`).set({ id: c });
    }
    for (const p of prodCheckpoints) {
      await aDb.collection("distributor_products").doc(`TEN-u1_${p}`).set({ id: p });
    }
  });

  console.log("Checkpoints seeded. Attempting activation update with 9 callouts...");
  try {
    await db.collection("users").doc("u1").update({
      status: "active",
      provisioning_status: "completed"
    });
    console.log("UPDATE WITH 9 CALLOUTS SUCCEEDED!");
  } catch (e) {
    console.log("UPDATE FAILED:", e.message);
  }

  // Now test failure when one checkpoint is missing
  console.log("Testing failure when Customer 15 is missing...");
  await testEnv.withSecurityRulesDisabled(async (admin) => {
    const aDb = admin.firestore();
    await aDb.collection("distributor_customers").doc("TEN-u1_15").delete();
    await aDb.collection("users").doc("u1").set({ distributor_id: "TEN-u1", status: "provisioning" });
  });

  try {
    await db.collection("users").doc("u1").update({
      status: "active",
      provisioning_status: "completed"
    });
    console.log("ERROR: Activation succeeded despite missing customer 15!");
  } catch (e) {
    console.log("PASSED: Missing checkpoint was rejected with:", e.message.substring(0, 30));
  }

  await testEnv.cleanup();
}

check9Callouts().catch(console.error);
