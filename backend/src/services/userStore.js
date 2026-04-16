import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFilePath = path.resolve(__dirname, '../data/users.json');

async function ensureDataFile() {
  const dataDir = path.dirname(dataFilePath);

  await fs.mkdir(dataDir, { recursive: true });

  try {
    await fs.access(dataFilePath);
  } catch {
    await fs.writeFile(dataFilePath, JSON.stringify([], null, 2), 'utf-8');
  }
}

async function readUsers() {
  await ensureDataFile();
  const raw = await fs.readFile(dataFilePath, 'utf-8');

  try {
    const users = JSON.parse(raw);
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
}

async function writeUsers(users) {
  await ensureDataFile();
  await fs.writeFile(dataFilePath, JSON.stringify(users, null, 2), 'utf-8');
}

export async function getUserByEmail(email) {
  const users = await readUsers();
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function getUserById(userId) {
  const users = await readUsers();
  return users.find((user) => user.id === userId) || null;
}

export async function updateUserById(userId, updates) {
  const users = await readUsers();
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex === -1) {
    return null;
  }

  const updatedUser = {
    ...users[userIndex],
    ...updates,
  };

  users[userIndex] = updatedUser;
  await writeUsers(users);

  return updatedUser;
}

export async function createUser(userPayload) {
  const users = await readUsers();
  users.push(userPayload);
  await writeUsers(users);

  return userPayload;
}
