"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  PreviewBox,
  CardActions,
} from "../../page.styles";

const clampCoef = (value: number) => Math.min(100, Math.max(0, Number(value) || 0));

/**
 * Штраф за уже использованное достижение.
 *
 * Достижения победителей переводятся в статус «Использован» кнопкой
 * «Завершить отбор» на экране рейтинга. С этого момента они стоят на заданный
 * здесь процент дешевле — чтобы одно и то же достижение не приносило полную
 * стипендию во второй раз.
 */
const UsedPointsCard: React.FC = () => {
  const constantService = ConstantService.getInstance();
  const { showToast } = useToast();

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [initial, setInitial] = useState<number>(0);
  const [coefficient, setCoefficient] = useState<number>(0);

  useEffect(() => {
    constantService
      .getUsedCoefficient()
      .then((value) => {
        setInitial(value);
        setCoefficient(value);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const dirty = coefficient !== initial;

  const preview = useMemo(() => {
    const k = clampCoef(coefficient);

    if (k <= 0) {
      return "Штраф выключен — использованные достижения считаются наравне с остальными.";
    }
    if (k >= 100) {
      return "Использованные достижения полностью перестают приносить баллы.";
    }

    return (
      <>
        Достижение на <b>100</b> баллов после завершения отбора будет стоить{" "}
        <b>{Math.round((100 - k) * 100) / 100}</b>. Штраф начисляется один раз и
        перемножается с затуханием за давность: старое и уже использованное
        достижение теряет баллы дважды.
      </>
    );
  }, [coefficient]);

  const handleSave = () => {
    setSaving(true);
    constantService
      .updateUsedCoefficient(clampCoef(coefficient))
      .then((saved) => {
        setInitial(saved);
        setCoefficient(saved);
        showToast("Штраф за использованные достижения сохранён", "success");
      })
      .catch(() => {})
      .finally(() => setSaving(false));
  };

  return (
    <SettingCard>
      <CardHeader>
        <CardTitle>Штраф за уже использованные достижения</CardTitle>
        <CardHint>
          Применяется к достижениям, которые были учтены в завершённом отборе
          (кнопка «Завершить отбор» на экране рейтинга переводит достижения
          победителей в статус «Использован»). Значение <b>0</b> отключает штраф.
        </CardHint>
      </CardHeader>

      {loading ? (
        <BlockLoader minHeight={120} />
      ) : (
        <>
          <FieldsRow>
            <NumberInput
              label="Штраф, %"
              value={coefficient}
              min={0}
              max={100}
              onChange={(value) => setCoefficient(clampCoef(value))}
              fullWidth
            />
          </FieldsRow>

          <PreviewBox>{preview}</PreviewBox>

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

export default observer(UsedPointsCard);
