const { initializeTestEnvironment } = require("@firebase/rules-unit-testing");

async function checkLimit() {
  let ruleChecks = [];
  for (let i = 1; i <= 29; i++) {
    ruleChecks.push(`exists(/databases/$(database)/documents/distributor_customers/$(resource.data.distributor_id + '_' + '${i}'))`);
  }
  for (let p = 1; p <= 30; p++) {
    ruleChecks.push(`exists(/databases/$(database)/documents/distributor_products/$(resource.data.distributor_id + '_' + '${p}'))`);
  }

  const rules = `
    rules_version = '2';
    service cloud.firestore {
      match /databases/{database}/documents {
        match /users/{userId} {
          allow read: if true;
          allow update: if ${ruleChecks.join(" && \n")};
        }
        match /distributor_customers/{id} { allow read, write: if true; }
        match /distributor_products/{id} { allow read, write: if true; }
      }
    }
  `;

  try {
    const testEnv = await initializeTestEnvironment({
      projectId: "demo-limit-check",
      firestore: { rules, host: "127.0.0.1", port: 8080 }
    });
    console.log("Test environment initialized");
    const db = testEnv.authenticatedContext("u1").firestore();
    
    // Seed all 59 documents
    await testEnv.withSecurityRulesDisabled(async (admin) => {
      const aDb = admin.firestore();
      await aDb.collection("users").doc("u1").set({ distributor_id: "TEN-u1", status: "provisioning" });
      for (let i = 1; i <= 29; i++) {
        await aDb.collection("distributor_customers").doc(`TEN-u1_${i}`).set({ id: i });
      }
      for (let p = 1; p <= 30; p++) {
        await aDb.collection("distributor_products").doc(`TEN-u1_${p}`).set({ id: p });
      }
    });

    console.log("All 59 seeded. Now attempting update...");
    try {
      await db.collection("users").doc("u1").update({ status: "active" });
      console.log("UPDATE SUCCEEDED! 59 callouts allowed in emulator!");
    } catch (e) {
      console.log("UPDATE FAILED with error:", e.message);
    }
    await testEnv.cleanup();
  } catch (err) {
    console.log("Init error:", err.message);
  }
}

checkLimit();
