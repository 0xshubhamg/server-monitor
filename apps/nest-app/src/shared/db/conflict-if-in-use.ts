import { ConflictException } from '@nestjs/common';

/** Turns the foreign key error of deleting a referenced row into a 409. */
export async function conflictIfInUse<T>(
  deletion: Promise<T>,
  message: string,
): Promise<T> {
  try {
    return await deletion;
  } catch (error) {
    if (String(error).includes('FOREIGN KEY constraint failed')) {
      throw new ConflictException(message);
    }
    throw error;
  }
}
