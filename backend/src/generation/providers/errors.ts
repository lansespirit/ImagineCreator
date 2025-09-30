export class ProviderError extends Error {
  public code: string;
  public retryable: boolean;
  public details?: Record<string, unknown>;

  constructor(message: string, code = 'PROVIDER_ERROR', retryable = false, details?: Record<string, unknown>) {
    super(message);
    this.name = 'ProviderError';
    this.code = code;
    this.retryable = retryable;
    this.details = details;
  }
}

export class SafetyBlockedError extends ProviderError {
  constructor(message = 'Blocked by safety system', details?: Record<string, unknown>) {
    super(message, 'SAFETY_BLOCKED', false, details);
    this.name = 'SafetyBlockedError';
  }
}

export class BudgetExceededError extends ProviderError {
  constructor(message = 'Budget exceeded', details?: Record<string, unknown>) {
    super(message, 'BUDGET_EXCEEDED', true, details);
    this.name = 'BudgetExceededError';
  }
}

