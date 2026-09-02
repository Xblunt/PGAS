"use client";

import React, { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { NumberInput } from "@/components/inputs";
import { DefaultButton } from "@/components/buttons";
import { ButtonVariant } from "@/models/types";
import { BlockLoader } from "@/components/loader";
import { ConstantService } from "@/services";
import { useToast } from "@/app/ToastProvider";
import {
  SettingCard,
  CardHeader,
  CardTitle,
  CardHint,
  FieldsRow,
  CardActions,
} from "../../page.styles";

const normalize = (value: number) => Math.max(0, Math.floor(Number(value) || 0));

const WinnersCountCard: React.FC = () => {
  const constantService = ConstantService.getInstance();
  const { showToast } = useToast();

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [initial, setInitial] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(0);

  useEffect(() => {
    constantService
      .getWinnerQuantity()
      .then((value) => {
        setInitial(value);
        setQuantity(value);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const dirty = quantity !== initial;

  const handleSave = () => {
    setSaving(true);
    constantService
      .updateWinnerQuantity(normalize(quantity))
      .then((saved) => {
        setInitial(saved);
        setQuantity(saved);
        showToast("Количество победителей сохранено", "success");
      })
      .catch(() => {})
      .finally(() => setSaving(false));
  };

  return (
    <SettingCard>
      <CardHeader>
        <CardTitle>Количество победителей</CardTitle>
        <CardHint>
          Сколько студентов с верхних строк рейтинга считаются победителями. То же значение
          доступно на странице «Рейтинг».
        </CardHint>
      </CardHeader>

      {loading ? (
        <BlockLoader minHeight={90} />
      ) : (
        <>
          <FieldsRow>
            <NumberInput
              label="Число победителей"
              value={quantity}
              min={0}
              onChange={(value) => setQuantity(normalize(value))}
              fullWidth
            />
          </FieldsRow>

          <CardActions>
            <DefaultButton
              variant={ButtonVariant.PRIMARY}
              onClick={handleSave}
              disabled={saving || !dirty}
            >
              Сохранить
            </DefaultButton>
          </CardActions>
        </>
      )}
    </SettingCard>
  );
};

export default observer(WinnersCountCard);
