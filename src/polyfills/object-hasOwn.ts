if (!(Object as any).hasOwn) {
  (Object as any).hasOwn = (obj: any, prop: string) =>
    Object.prototype.hasOwnProperty.call(obj, prop);
}
if (!(Array.prototype as any).at) {
  (Array.prototype as any).at = function (index: number) {
    return index < 0 ? this[this.length + index] : this[index];
  };
}