/** On a phone every action is a touch, which the shell already sees. */
export const onActivity = (_listener: () => void): (() => void) => () => undefined;
