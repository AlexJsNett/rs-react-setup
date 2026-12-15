import { useState } from 'react';

/** Test button: throws during render so the ErrorBoundary fallback can be demonstrated. */
export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered by the "Throw test error" button');
  }

  return (
    <button
      type="button"
      className="danger"
      onClick={() => {
        setShouldThrow(true);
      }}
    >
      Throw test error
    </button>
  );
}
