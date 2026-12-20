const LOCK_CLASS = 'ui-scroll-locked';

let locks = 0;
let savedScrollY = 0;

// Sur mobile (iOS Safari en tete), un simple overflow: hidden sur le body
// n'empeche pas la page de defiler sous un volet ouvert. On fige donc le
// body a sa position courante, puis on la restitue a la fermeture.
function freeze(document: Document): void {
  const view = document.defaultView;
  const body = document.body;
  savedScrollY = view?.scrollY ?? 0;

  body.classList.add(LOCK_CLASS);
  document.documentElement.classList.add(LOCK_CLASS);
  body.style.top = `-${savedScrollY}px`;
}

function release(document: Document): void {
  const body = document.body;

  body.classList.remove(LOCK_CLASS);
  document.documentElement.classList.remove(LOCK_CLASS);
  body.style.removeProperty('top');
  document.defaultView?.scrollTo({
    top: savedScrollY,
    behavior: 'instant' as ScrollBehavior,
  });
}

export const ScrollLockUtility = {
  lock(document: Document): void {
    locks += 1;

    if (locks === 1) {
      freeze(document);
    }
  },

  unlock(document: Document): void {
    if (!locks) {
      return;
    }

    locks -= 1;

    if (!locks) {
      release(document);
    }
  },

  isLocked(): boolean {
    return locks > 0;
  },

  reset(document: Document): void {
    locks = 0;
    document.body.classList.remove(LOCK_CLASS);
    document.documentElement.classList.remove(LOCK_CLASS);
    document.body.style.removeProperty('top');
  },
};
