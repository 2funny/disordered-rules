export interface SeededRandom {
  next: () => number
  integer: (maxExclusive: number) => number
  shuffle: <T>(values: readonly T[]) => T[]
}

export function normalizeSeed(seed: number): number {
  const normalized = Math.abs(Math.trunc(seed)) >>> 0
  return normalized === 0 ? 0x6d2b79f5 : normalized
}

export function createSeededRandom(seed: number): SeededRandom {
  let state = normalizeSeed(seed)

  const next = (): number => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }

  return {
    next,
    integer(maxExclusive) {
      if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
        throw new Error('maxExclusive 必须是正整数')
      }
      return Math.floor(next() * maxExclusive)
    },
    shuffle<T>(values: readonly T[]): T[] {
      const result = [...values]
      for (let index = result.length - 1; index > 0; index -= 1) {
        const target = Math.floor(next() * (index + 1))
        ;[result[index], result[target]] = [result[target]!, result[index]!]
      }
      return result
    },
  }
}
