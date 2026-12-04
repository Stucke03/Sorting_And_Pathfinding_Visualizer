export type ArrayPresetId = 'random' | 'nearlySorted' | 'reversed' | 'fewUnique';

function shuffleInPlace(arr: number[]): number[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildLinearValues(size: number): number[] {
  if (size <= 1) return [54];
  const minVal = 8;
  const maxVal = 100;
  return Array.from({ length: size }, (_, i) =>
    Math.round(minVal + ((maxVal - minVal) * i) / (size - 1))
  );
}

export function generateArrayPreset(preset: ArrayPresetId, size: number): number[] {
  const clampedSize = Math.max(4, Math.min(128, Math.round(size)));

  switch (preset) {
    case 'random': {
      return shuffleInPlace(buildLinearValues(clampedSize));
    }
    case 'nearlySorted': {
      const arr = buildLinearValues(clampedSize);
      const swapCount = Math.max(2, Math.floor(clampedSize * 0.08));
      for (let s = 0; s < swapCount; s++) {
        const i = Math.floor(Math.random() * (clampedSize - 1));
        const offset = 1 + Math.floor(Math.random() * Math.min(3, clampedSize - 1 - i));
        const j = i + offset;
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      return arr;
    }
    case 'reversed': {
      return buildLinearValues(clampedSize).reverse();
    }
    case 'fewUnique': {
      const tiers = [20, 40, 60, 80, 100];
      const arr = Array.from(
        { length: clampedSize },
        (_, i) => tiers[i % tiers.length]
      );
      return shuffleInPlace(arr);
    }
  }
}
