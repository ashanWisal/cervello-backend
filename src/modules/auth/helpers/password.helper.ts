import * as bcrypt from 'bcrypt';

// Create a reusable configService instance
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS);
  if (isNaN(saltRounds) || saltRounds < 1 || saltRounds > 31) {
    throw new Error(
      'Invalid BCRYPT_SALT_ROUNDS. Must be a number between 1 and 31.',
    );
  }
  try {
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    return hashedPassword;
  } catch (error) {
    console.error('Error hashing password:', error);
    throw new Error('Failed to hash password');
  }
}

export async function comparePassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}
