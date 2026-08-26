export class ValidationError extends Error {
  status = 400;
}

export function requiredText(value: unknown, label: string, maxLength: number) {
  if (typeof value !== "string") {
    throw new ValidationError(`${label} is required.`);
  }

  const trimmed = value.trim();

  if (!trimmed) {
    throw new ValidationError(`${label} is required.`);
  }

  if (trimmed.length > maxLength) {
    throw new ValidationError(`${label} must be ${maxLength} characters or less.`);
  }

  return trimmed;
}

export function requiredId(value: unknown, label: string) {
  return requiredText(value, label, 80);
}
