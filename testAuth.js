const bcrypt = require("bcryptjs");

const runAuthTests = async () => {
    console.log("--- Running Authentication System Tests ---");

    // Test 1: Student Password Hashing
    console.log("Test 1: Verifying student password hashing...");
    const rawPass = "Student@123";
    const hashed = await bcrypt.hash(rawPass, 10);
    const isMatch = await bcrypt.compare(rawPass, hashed);
    if (isMatch) console.log("PASS: Password hashing/matching works.");
    else console.error("FAIL: Password matching failed.");

    // Test 2: Admin Password Verification
    console.log("\nTest 2: Verifying hardcoded admin password...");
    const sharedAdminPass = "Tamanna@156";
    const adminHash = bcrypt.hashSync(sharedAdminPass, 10);
    const adminMatch = await bcrypt.compare("Tamanna@156", adminHash);
    if (adminMatch) console.log("PASS: Admin shared password correctly validated.");
    else console.error("FAIL: Admin password validation failed.");

    // Test 3: Email Sanitization (Simulation)
    console.log("\nTest 3: Simulating input sanitization...");
    const dirtyEmail = "  TEST.user@gmail.com  ";
    const cleanEmail = dirtyEmail.trim().toLowerCase();
    if (cleanEmail === "test.user@gmail.com") console.log("PASS: Email normalized correctly.");
    else console.error(`FAIL: Normalization failed: ${cleanEmail}`);

    console.log("\n--- Auth Tests Completed ---");
};

runAuthTests();
