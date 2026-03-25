const { generateUpcomingEvents, isOverlapping } = require("./eventUtils");

const runTests = () => {
    console.log("--- Running Event Utility Tests ---");

    // Test 1: Date calculation logic
    console.log("Test 1: Verifying dynamic event dates...");
    const events = generateUpcomingEvents([]);
    const today = new Date();
    const twoMonthsOut = new Date(today);
    twoMonthsOut.setMonth(today.getMonth() + 2);
    
    events.forEach(event => {
        const eventDate = new Date(event.date);
        if (eventDate < twoMonthsOut) {
            console.error(`FAIL: Event ${event.title} is too soon (${event.date})`);
        } else {
            console.log(`PASS: Event ${event.title} scheduled for ${event.date}`);
        }
    });

    // Test 2: Conflict detection
    console.log("\nTest 2: Verifying overlap detection...");
    const baseEvent = {
        startTime: "2026-06-01T10:00:00.000Z",
        endTime: "2026-06-01T12:00:00.000Z"
    };
    
    const overlappingEvent = {
        startTime: "2026-06-01T11:00:00.000Z",
        endTime: "2026-06-01T13:00:00.000Z"
    };
    
    const nonOverlappingEvent = {
        startTime: "2026-06-01T13:00:00.000Z",
        endTime: "2026-06-01T15:00:00.000Z"
    };

    if (isOverlapping(overlappingEvent, [baseEvent])) {
        console.log("PASS: Overlap correctly detected.");
    } else {
        console.error("FAIL: Overlap NOT detected.");
    }

    if (!isOverlapping(nonOverlappingEvent, [baseEvent])) {
        console.log("PASS: Non-overlapping event correctly allowed.");
    } else {
        console.error("FAIL: Non-overlapping event falsely rejected.");
    }

    // Test 3: Rendering data presence
    console.log("\nTest 3: Verifying required fields for UI...");
    events.forEach(event => {
        const requiredFields = ['title', 'startTime', 'endTime', 'timezone', 'description', 'location'];
        const missing = requiredFields.filter(field => !event[field]);
        if (missing.length === 0) {
            console.log(`PASS: Event ${event.title} has all required fields.`);
        } else {
            console.error(`FAIL: Event ${event.title} missing: ${missing.join(', ')}`);
        }
    });

    console.log("\n--- Tests Completed ---");
};

runTests();
