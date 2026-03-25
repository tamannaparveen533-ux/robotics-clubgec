// Run this script in your browser console to pre-load students into Firestore
// Make sure you are on a page that has Firebase initialized (like attendance.html)
// and that you have imported 'db' and 'collection' and 'addDoc'.

const preloadStudents = async () => {
    const students = [
        { name: "Sahil Khan", roll: "2510314602", branch: "EE", batch: "2k25" },
        { name: "Ashim Khan", roll: "2510414600", branch: "ECE", batch: "2k25" },
        { name: "Shahrukh Alam", roll: "2510414600", branch: "ECE", batch: "2k25" },
        { name: "Md Junaid", roll: "2510414600", branch: "ECE", batch: "2k25" },
        { name: "Prince Kumar", roll: "2510414600", branch: "ECE", batch: "2k25" },
        { name: "Mahbub Alam", roll: "25152146019", branch: "CSE-CS", batch: "2k25" },
        { name: "Tamanna Parveen", roll: "2515214600", branch: "CSE-CS", batch: "2k25" },
        { name: "Harshita Singh", roll: "2515214600", branch: "CSE-CS", batch: "2k25" },
        { name: "Mantsha Khan", roll: "25105146014", branch: "CSE", batch: "2k25" },
        { name: "Akriti Kumari", roll: "25105146010", branch: "CSE", batch: "2k25" },
        { name: "Anushka Raj", roll: "2515214604", branch: "CSE-CS", batch: "2k25" },
        { name: "Nishu Kumari", roll: "2515214602", branch: "CSE-CS", batch: "2k25" },
        { name: "Gaurav Kumar", roll: "25105146018", branch: "CSE", batch: "2k25" },
        { name: "Sejal Kumari", roll: "25152146001", branch: "CSE-CS", batch: "2k25" },
        { name: "Divyanshu Kumar", roll: "25152146010", branch: "CSE-CS", batch: "2k25" },
        { name: "Aslam Ansari", roll: "24104146014", branch: "ECE", batch: "2k24" },
        { name: "Suman Kumar", roll: "2410314600", branch: "EE", batch: "2k24" },
        { name: "Rauneet Kumar", roll: "24103146011", branch: "EE", batch: "2k24" },
        { name: "Anurag Kumar", roll: "24103146013", branch: "EE", batch: "2k24" },
        { name: "Abhinav Koushik", roll: "25104146912", branch: "ECE", batch: "LE24" }
    ];

    console.log("Starting pre-load...");
    for (const student of students) {
        try {
            // This function needs access to 'db', 'collection', 'addDoc'
            // We'll define it inside the script that imports them.
        } catch (err) {
            console.error(`Error adding ${student.name}:`, err);
        }
    }
};
