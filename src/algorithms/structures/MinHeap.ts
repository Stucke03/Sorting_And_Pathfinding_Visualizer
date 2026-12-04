export class MinHeap<T> {
  private readonly data: T[] = [];
  private readonly compare: (a: T, b: T) => number;

  constructor(compare: (a: T, b: T) => number) {
    this.compare = compare;
  }

  get size(): number {
    return this.data.length;
  }

  push(item: T): void {
    this.data.push(item);
    this.bubbleUp(this.data.length - 1);
  }

  pop(): T | undefined {
    const n = this.data.length;
    if (n === 0) return undefined;
    const top = this.data[0];
    const last = this.data.pop()!;
    if (n > 1) {
      this.data[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  private bubbleUp(idx: number): void {
    const item = this.data[idx];
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      const parent = this.data[parentIdx];
      if (this.compare(item, parent) >= 0) break;
      this.data[idx] = parent;
      idx = parentIdx;
    }
    this.data[idx] = item;
  }

  private sinkDown(idx: number): void {
    const n = this.data.length;
    const item = this.data[idx];
    while (true) {
      const left = idx * 2 + 1;
      const right = left + 1;
      let smallest = idx;
      let smallestItem = item;

      if (left < n && this.compare(this.data[left], smallestItem) < 0) {
        smallest = left;
        smallestItem = this.data[left];
      }
      if (right < n && this.compare(this.data[right], smallestItem) < 0) {
        smallest = right;
        smallestItem = this.data[right];
      }
      if (smallest === idx) break;

      this.data[idx] = smallestItem;
      idx = smallest;
    }
    this.data[idx] = item;
  }
}
