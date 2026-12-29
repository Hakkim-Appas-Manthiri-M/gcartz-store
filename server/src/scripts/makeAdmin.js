/**
 * Promote (or demote) a user to admin.
 *
 *   npm run make-admin -- you@example.com
 *   npm run make-admin -- you@example.com user     (removes admin access)
 *
 * The person must already have registered an account.
 */
require("dotenv").config();

const connectDB = require("../config/db");
const User = require("../models/User");

async function run() {
  const email = String(process.argv[2] || "").toLowerCase().trim();
  const role = process.argv[3] === "user" ? "user" : "admin";

  if (!email) {
    console.log("Usage: npm run make-admin -- <email> [user]");
    process.exit(1);
  }

  try {
    await connectDB();

    const user = await User.findOneAndUpdate(
      { email },
      { role },
      { returnDocument: "after" },
    );

    if (!user) {
      console.log(`❌ No user found with email ${email}. Register first.`);
      process.exit(1);
    }

    console.log(`✅ ${user.email} is now: ${user.role}`);
    console.log("   Sign out and back in (or refresh) to see the Admin panel.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Failed:", error.message);
    process.exit(1);
  }
}

run();
