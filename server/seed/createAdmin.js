/* CLI: node seed/createAdmin.js <username>  — prompts for a password (never shipped with one). */
import 'dotenv/config';
import readline from 'readline';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';

function ask(question, hide = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    if (hide) {
      // Minimal password masking for the CLI.
      rl._writeToOutput = (s) => { rl.output.write(/\r?\n/.test(s) ? s : '*'); };
    }
    rl.question(question, (answer) => { rl.close(); resolve(answer); });
  });
}

async function run() {
  const username = process.argv[2];
  if (!username) {
    console.error('Usage: node seed/createAdmin.js <username>');
    process.exit(1);
  }
  await connectDB();
  const password = await ask(`Password for ${username}: `, true);
  if (password.length < 12) {
    console.error('\nPassword must be at least 12 characters.');
    process.exit(1);
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await Admin.findOneAndUpdate({ username }, { username, passwordHash }, { upsert: true });
  console.log(`\n[admin] account ready for "${username}"`);
  await mongoose.disconnect();
}

run().catch((err) => { console.error(err); process.exit(1); });
