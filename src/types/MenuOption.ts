export type MenuOption = {
  readonly key: string;
  readonly label: string;
  readonly run: () => Promise<void>;
};
