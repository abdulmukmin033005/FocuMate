declare module "merge-options" {
  interface MergeOptions {
    (...options: any[]): any;
    bind: (options: Record<string, unknown>) => (...options: any[]) => any;
  }

  const mergeOptions: MergeOptions;
  export = mergeOptions;
}
