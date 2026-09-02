"use client";

import React, { useState } from "react";
import Modal from "@/components/modal";
import { TextareaInput } from "@/components/inputs";
import { ButtonVariant } from "@/models/types";
import { DeclineHint } from "./DeclineAchievementForm.styles";

/** Тот же предел, что и на беке (service/achievement.go: maxReviewCommentLen). */
const MAX_REASON_LENGTH = 1000;

export interface DeclineAchievementFormProps {
  onClose: () => void;
  /** Вызывается с введённой причиной; пустая строка допустима. */
  onConfirm: (reason: string) => void;
  loading?: boolean;
}

/**
 * Причина отклонения достижения.
 *
 * Поле необязательное — бек примет и пустую причину, — но пустая причина
 * оставляет студента без объяснения, поэтому подсказка на это указывает.
 */
const DeclineAchievementForm: React.FC<DeclineAchievementFormProps> = (props) => {
  const [reason, setReason] = useState<string>("");

  const tooLong = reason.length > MAX_REASON_LENGTH;

  return (
    <Modal
      title="Отклонение достижения"
      fullWidth
      maxWidth={520}
      loading={props.loading}
      onClose={props.onClose}
      buttons={[
        { text: "Отмена", variant: ButtonVariant.OUTLINE, onClick: props.onClose },
        {
          text: "Отклонить",
          variant: ButtonVariant.DANGER,
          onClick: () => props.onConfirm(reason.trim()),
          disabled: tooLong || props.loading,
        },
      ]}
    >
      <div className="form">
        <DeclineHint>
          Причина попадёт в карточку достижения и в уведомление студенту.
          Если оставить поле пустым, он увидит «Причина не указана».
        </DeclineHint>

        <TextareaInput
          label="Причина отклонения"
          value={reason}
          onChange={(value: string) => setReason(value)}
          fullWidth
          rows={4}
          placeholder="Например: в приложенном файле не видно даты и подписи"
          error={tooLong ? `Не больше ${MAX_REASON_LENGTH} символов` : ""}
        />
      </div>
    </Modal>
  );
};

export default DeclineAchievementForm;
