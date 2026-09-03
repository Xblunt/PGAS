"use client";

import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import Modal from "@/components/modal";
import EmptyState from "@/components/emptyState";
import { ButtonVariant } from "@/models/types";
import { useStores } from "@/hooks/useStores";
import { RaitingService } from "@/services";
import { SEMESTER_LABELS } from "@/models/RatingSnapshot";
import {
    WinnerCard,
    WinnerHeader,
    WinnerRank,
    WinnerName,
    WinnerMeta,
    WinnerPoints,
    AchievementRow,
    AchievementTitle,
    AchievementMeta,
    AchievementPoints,
    FinishedAtNote,
} from "./SnapshotDetailModal.styles";

export type Props = {
    uuid: string;
    onClose: () => void;
};

const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "long", year: "numeric" });
};

/**
 * Один снимок целиком: список победителей, ранжированных, с их достижениями
 * на момент завершения отбора. Достижения приходят денормализованными
 * (comment/category_name/subcategory_names/points_amount текстом) — снимок
 * не завязан на текущий каталог категорий и не изменится, если его
 * переименуют или удалят.
 */
const SnapshotDetailModal: React.FC<Props> = (props) => {
    const { ratingSnapshotStore } = useStores();
    const raitingService = RaitingService.getInstance();

    useEffect(() => {
        raitingService.getSnapshotDetail(props.uuid);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [props.uuid]);

    const detail = ratingSnapshotStore.detail;
    // страхуемся от «висящего» снимка от прошлого открытия модалки, пока
    // новый ещё не пришёл — иначе на миг покажем чужие данные
    const loading = ratingSnapshotStore.isDetailLoading || detail?.uuid !== props.uuid;

    const title = detail && !loading
        ? `${SEMESTER_LABELS[detail.semester]} ${detail.academic_year} — победители`
        : "Отбор";

    const winners = detail && !loading ? [...detail.winners].sort((a, b) => a.rank - b.rank) : [];

    return (
        <Modal
            title={title}
            fullWidth
            loading={loading}
            maxWidth={640}
            onClose={props.onClose}
            buttons={[{ text: "Закрыть", variant: ButtonVariant.OUTLINE, onClick: props.onClose }]}
        >
            {detail && !loading && (
                <>
                    {winners.length === 0 ? (
                        <EmptyState title="Победителей нет" text="В этом отборе список победителей пуст." />
                    ) : (
                        winners.map((winner) => (
                            <WinnerCard key={winner.uuid}>
                                <WinnerHeader>
                                    <WinnerRank>#{winner.rank}</WinnerRank>
                                    <div>
                                        <WinnerName>{winner.user_full_name}</WinnerName>
                                        <WinnerMeta>Зачётка: {winner.gradebook_number}</WinnerMeta>
                                    </div>
                                    <WinnerPoints>{winner.total_points} б.</WinnerPoints>
                                </WinnerHeader>

                                {winner.achievements.map((achievement, idx) => (
                                    <AchievementRow key={idx}>
                                        <div>
                                            <AchievementTitle>{achievement.comment}</AchievementTitle>
                                            <AchievementMeta>
                                                {achievement.category_name}
                                                {achievement.subcategory_names ? ` / ${achievement.subcategory_names}` : ""}
                                            </AchievementMeta>
                                        </div>
                                        <AchievementPoints>{achievement.points_amount} б.</AchievementPoints>
                                    </AchievementRow>
                                ))}
                            </WinnerCard>
                        ))
                    )}

                    <FinishedAtNote>Отбор завершён {formatDate(detail.finished_at)}</FinishedAtNote>
                </>
            )}
        </Modal>
    );
};

export default observer(SnapshotDetailModal);
