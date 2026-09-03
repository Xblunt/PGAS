"use client";

import React from "react";
import Modal from "@/components/modal";
import { ButtonVariant } from "@/models/types";
import { MessageText, ModalContent, WarningText } from "./ConfirmModal.styles";

export interface ConfirmModalProps {
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  /**
   * Красная врезка под сообщением: что именно необратимо. Без неё модалка
   * выглядит как обычный вопрос — а она используется и для удаления роли,
   * и для завершения отбора.
   */
  warning?: string;
  confirmText?: string;
  confirmVariant?: ButtonVariant;
  cancelText?: string;
  disabled?: boolean;
  loading?: boolean;
  /** Доп. поля под сообщением/предупреждением — например, выбор периода
   * перед необратимым действием (см. FinishSelectionForm). */
  children?: React.ReactNode;
}

/** Универсальное подтверждение необратимого действия. */
const ConfirmModal: React.FC<ConfirmModalProps> = (props) => {
  return (
    <Modal
      title={props.title || "Подтверждение действия"}
      fullWidth
      maxWidth={480}
      loading={props.loading}
      onClose={props.onClose}
      buttons={[
        {
          text: props.cancelText || "Отмена",
          variant: ButtonVariant.OUTLINE,
          onClick: props.onClose,
        },
        {
          text: props.confirmText || "Подтвердить",
          variant: props.confirmVariant || ButtonVariant.PRIMARY,
          onClick: props.onConfirm,
          disabled: props.disabled,
        },
      ]}
    >
      <ModalContent>
        <MessageText>{props.message || "Вы уверены, что хотите продолжить?"}</MessageText>
        {props.warning && <WarningText>{props.warning}</WarningText>}
        {props.children}
      </ModalContent>
    </Modal>
  );
};

export default ConfirmModal;
