import { moveListFocus } from './list-focus.util';

describe('moveListFocus', () => {
  let list: HTMLElement;
  let options: HTMLButtonElement[];

  const press = (key: string): boolean =>
    moveListFocus(new KeyboardEvent('keydown', { key }), list);

  beforeEach(() => {
    list = document.createElement('div');
    list.innerHTML = '<button role="option"></button>'.repeat(3);
    document.body.appendChild(list);
    options = Array.from(list.querySelectorAll('button'));
  });

  afterEach(() => list.remove());

  it('walks the options and wraps around', () => {
    press('ArrowDown');
    expect(document.activeElement).toBe(options[0]);
    press('ArrowUp');
    expect(document.activeElement).toBe(options[2]);
    press('ArrowDown');
    expect(document.activeElement).toBe(options[0]);
  });

  it('jumps to both ends', () => {
    press('End');
    expect(document.activeElement).toBe(options[2]);
    press('Home');
    expect(document.activeElement).toBe(options[0]);
  });

  it('leaves the other keys alone', () => {
    expect(press('a')).toBe(false);
    expect(moveListFocus(new KeyboardEvent('keydown'), undefined)).toBe(false);
  });
});
