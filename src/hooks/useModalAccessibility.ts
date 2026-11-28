import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE_ELEMENT_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

let activeScrollLockCount = 0;
let bodyOverflowBeforeLock = '';

/** Lock page scroll; nested modals share a counter so closing one never unlocks the other. */
function acquireBodyScrollLock(): void {
  if (activeScrollLockCount === 0) {
    bodyOverflowBeforeLock = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  activeScrollLockCount += 1;
}

/** Release one scroll lock and restore the original overflow when the last modal closes. */
function releaseBodyScrollLock(): void {
  activeScrollLockCount = Math.max(activeScrollLockCount - 1, 0);
  if (activeScrollLockCount === 0) {
    document.body.style.overflow = bodyOverflowBeforeLock;
  }
}

/**
 * Give a modal dialog accessible behaviour: moves focus inside on open, traps Tab / Shift+Tab within
 * the container, closes on Escape, locks background page scroll, and returns focus to the element
 * that opened it when closed.
 * Inputs: whether the modal is open, a ref to the dialog container, and the close callback.
 * Side effects: adds a document keydown listener and toggles document.body overflow while open.
 */
export function useModalAccessibility(
  isModalOpen: boolean,
  modalContainerRef: RefObject<HTMLElement | null>,
  onCloseModal: () => void
): void {
  const onCloseModalRef = useRef(onCloseModal);

  useEffect(() => {
    onCloseModalRef.current = onCloseModal;
  }, [onCloseModal]);

  useEffect(() => {
    if (!isModalOpen) return;

    const previouslyFocusedElement = document.activeElement as HTMLElement | null;
    acquireBodyScrollLock();

    const modalContainerElement = modalContainerRef.current;
    const initialFocusableElements = modalContainerElement
      ? Array.from(modalContainerElement.querySelectorAll<HTMLElement>(FOCUSABLE_ELEMENT_SELECTOR))
      : [];
    initialFocusableElements[0]?.focus();

    /** Close on Escape and keep keyboard focus cycling inside the dialog on Tab. */
    function handleModalKeyDown(keyboardEvent: KeyboardEvent): void {
      if (keyboardEvent.key === 'Escape') {
        onCloseModalRef.current();
        return;
      }
      if (keyboardEvent.key !== 'Tab' || !modalContainerElement) return;

      const focusableElements = Array.from(
        modalContainerElement.querySelectorAll<HTMLElement>(FOCUSABLE_ELEMENT_SELECTOR)
      );
      if (focusableElements.length === 0) {
        keyboardEvent.preventDefault();
        return;
      }

      const firstFocusableElement = focusableElements[0];
      const lastFocusableElement = focusableElements[focusableElements.length - 1];
      const currentlyFocusedElement = document.activeElement;

      if (keyboardEvent.shiftKey && currentlyFocusedElement === firstFocusableElement) {
        keyboardEvent.preventDefault();
        lastFocusableElement.focus();
      } else if (!keyboardEvent.shiftKey && currentlyFocusedElement === lastFocusableElement) {
        keyboardEvent.preventDefault();
        firstFocusableElement.focus();
      } else if (!modalContainerElement.contains(currentlyFocusedElement)) {
        keyboardEvent.preventDefault();
        firstFocusableElement.focus();
      }
    }

    document.addEventListener('keydown', handleModalKeyDown);
    return () => {
      document.removeEventListener('keydown', handleModalKeyDown);
      releaseBodyScrollLock();
      if (previouslyFocusedElement && document.contains(previouslyFocusedElement)) {
        previouslyFocusedElement.focus();
      }
    };
  }, [isModalOpen, modalContainerRef]);
}
