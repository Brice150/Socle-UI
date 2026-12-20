import { describe, expect, it } from 'vitest';
import { LayerUtility } from './layer.util';

describe('LayerUtility', () => {
  it('should hand out a higher layer each time, leaving room for a backdrop', () => {
    const first = LayerUtility.next();
    const second = LayerUtility.next();

    expect(first).toBeGreaterThan(1200);
    expect(second - first).toBe(2);
  });
});
