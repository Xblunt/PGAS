import React, { useEffect, useState, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  ModalOverlay,
  ModalContainer,
  ModalHeader,
  ModalTitle,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalButton,
  LoaderContainer
} from './Modal.styles';
import { IconButton, DefaultButton } from '../buttons';
import { ButtonAction, ButtonVariant } from '@/models/types';
import Loader from '../loader';

export interface ModalProps {
  onClose?: () => void;
  title?: string;
  children: React.ReactNode;
  buttons?: ButtonAction[];
  fullWidth?: boolean;
  maxWidth?: number;
  className?: string;
  loading?: boolean;
}

// длительность exit-анимации (синхронно с Modal.styles.ts)
const EXIT_MS = 190;

const Modal: React.FC<ModalProps> = (props) => {
  const { onClose } = props;
  const closeIcon = `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  const [isMouseDownOnOverlay, setIsMouseDownOnOverlay] = useState<boolean>(false);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const modalContainerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closingRef = useRef<boolean>(false);

  useEffect(() => {
    setPortalTarget(document.body);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  // проигрываем exit-анимацию, затем отдаём управление родителю (он размонтирует)
  const requestClose = useCallback(() => {
    if (!onClose || closingRef.current) return;
    closingRef.current = true;
    setIsClosing(true);
    closeTimerRef.current = setTimeout(() => onClose(), EXIT_MS);
  }, [onClose]);

  const handleOverlayMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      setIsMouseDownOnOverlay(true);
    }
  };

  const handleOverlayMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMouseDownOnOverlay && e.target === e.currentTarget) {
      requestClose();
    }
    setIsMouseDownOnOverlay(false);
  };

  const handleModalContainerMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
  };

  useEffect(() => {
    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        requestClose();
      }
    };

    if (onClose) {
      document.addEventListener('keydown', handleEscKey);
      return () => {
        document.removeEventListener('keydown', handleEscKey);
      };
    }
  }, [onClose, requestClose]);

  // кнопки-«закрыть»/«отмена» обычно передают ровно onClose —
  // такие тоже проводим через exit-анимацию; остальные вызываем как есть
  const handleFooterClick = (button: ButtonAction) => {
    if (button.disabled || props.loading) return;
    if (onClose && button.onClick === onClose) {
      requestClose();
    } else {
      button.onClick?.();
    }
  };

  // Рендерим в document.body — так модалка не зависит от трансформаций/overflow
  // родительских контейнеров (анимация маршрута, .page и т.п.) и оверлей всегда
  // покрывает весь вьюпорт. portalTarget появляется после mount (SSR-safe).
  if (!portalTarget) return null;

  return createPortal(
    <ModalOverlay
      className="app-modal-overlay"
      $closing={isClosing}
      onMouseDown={handleOverlayMouseDown}
      onMouseUp={handleOverlayMouseUp}
    >
      <ModalContainer
        ref={modalContainerRef}
        $fullWidth={!!props.fullWidth}
        $maxWidth={props.maxWidth}
        $closing={isClosing}
        className={props.className}
        onMouseDown={handleModalContainerMouseDown}
      >
        {(props.title || props.onClose) && (
          <ModalHeader>
            {props.title && <ModalTitle>{props.title}</ModalTitle>}
            {props.onClose && (
              <ModalCloseButton>
                <IconButton icon={closeIcon} onClick={requestClose} size={24} />
              </ModalCloseButton>
            )}
          </ModalHeader>
        )}

        <ModalContent>
          {props.loading ? (
            <LoaderContainer>
              <Loader inContetnt={true} />
            </LoaderContainer>
          ) : (
            props.children
          )}
        </ModalContent>

        {props.buttons && props.buttons.length > 0 && (
          <ModalFooter $loading={props.loading}>
            {props.buttons.map((button, index) => (
              <ModalButton key={index}>
                <DefaultButton
                  variant={button.variant || ButtonVariant.PRIMARY}
                  onClick={() => handleFooterClick(button)}
                  disabled={button.disabled || props.loading}
                >
                  {button.text}
                </DefaultButton>
              </ModalButton>
            ))}
          </ModalFooter>
        )}
      </ModalContainer>
    </ModalOverlay>,
    portalTarget
  );
};

export default Modal;
