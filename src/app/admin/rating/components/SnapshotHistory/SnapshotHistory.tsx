"use client";

import React, { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import Filters from "@/components/filters";
import Pagination from "@/components/pagination";
import EmptyState from "@/components/emptyState";
import { BlockLoader } from "@/components/loader";
import { FadeSwitch } from "@/components/transition";
import { DefaultBlock } from "@/components/blocks";
import { DropdownInput, NumberInput } from "@/components/inputs";
import { useStores } from "@/hooks/useStores";
import { RaitingService } from "@/services";
import { Semester, SEMESTER_LABELS } from "@/models/RatingSnapshot";
import SnapshotDetailModal from "./SnapshotDetailModal";
import { ListArea } from "../../page.styles";
import { HistoryContainer, FilterFields, ClearFiltersButton } from "./SnapshotHistory.styles";

const SEMESTER_FILTER_OPTIONS = [
    { value: "", label: "Все семестры" },
    ...Object.values(Semester).map((value) => ({ value, label: SEMESTER_LABELS[value] })),
];

const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "long", year: "numeric" });
};

/**
 * Вкладка «История отборов» — снимки победителей прошлых отборов
 * (GET /rating/history), с фильтром по семестру/году и детальным просмотром
 * одного снимка. Список пуст изначально: подкатегория заполняется только
 * после того, как админ хоть раз завершил отбор на вкладке «Текущий рейтинг».
 */
const SnapshotHistory: React.FC = () => {
    const { ratingSnapshotStore } = useStores();
    const raitingService = RaitingService.getInstance();

    const [semesterFilter, setSemesterFilter] = useState<string>("");
    const [yearFilter, setYearFilter] = useState<number | undefined>(undefined);
    const [offset, setOffset] = useState<number>(0);
    const [limit] = useState<number>(20);
    const [selectedUuid, setSelectedUuid] = useState<string | null>(null);

    useEffect(() => {
        setOffset(0);
    }, [semesterFilter, yearFilter]);

    useEffect(() => {
        raitingService.getSnapshots({
            semester: semesterFilter || undefined,
            year: yearFilter || undefined,
            limit,
            offset,
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [semesterFilter, yearFilter, limit, offset]);

    const snapshots = ratingSnapshotStore.snapshots?.data || [];
    const pagination = ratingSnapshotStore.snapshots?.pagination;
    const isLoading = ratingSnapshotStore.isLoading;
    const loaded = ratingSnapshotStore.loaded;
    const hasActiveFilters = !!semesterFilter || !!yearFilter;
    const isEmpty = snapshots.length === 0;

    const showEmpty = loaded && !isLoading && isEmpty;
    const trulyEmpty = showEmpty && !hasActiveFilters;
    const showFilters = !trulyEmpty && (loaded || hasActiveFilters);

    const handleClearFilters = () => {
        setSemesterFilter("");
        setYearFilter(undefined);
    };

    return (
        <HistoryContainer>
            {showFilters && (
                <Filters>
                    <FilterFields>
                        <DropdownInput
                            options={SEMESTER_FILTER_OPTIONS}
                            value={semesterFilter}
                            onChange={(value) => setSemesterFilter(String(value))}
                        />
                        <NumberInput
                            value={yearFilter}
                            onChange={setYearFilter}
                            placeholder="Год"
                        />
                        {hasActiveFilters && (
                            <ClearFiltersButton type="button" onClick={handleClearFilters}>
                                Сбросить фильтры
                            </ClearFiltersButton>
                        )}
                    </FilterFields>
                </Filters>
            )}

            <FadeSwitch exitMs={460} id={isLoading ? "loading" : trulyEmpty ? "empty" : showEmpty ? "notfound" : "list"}>
                {isLoading ? (
                    <BlockLoader />
                ) : trulyEmpty ? (
                    <EmptyState
                        title="История пока пуста"
                        text="Здесь появятся списки победителей после первого завершённого отбора."
                    />
                ) : showEmpty ? (
                    <EmptyState
                        title="Ничего не найдено"
                        text="Попробуйте изменить семестр или год."
                    />
                ) : (
                    <>
                        <ListArea>
                            {snapshots.map((snapshot, idx) => (
                                <DefaultBlock
                                    key={snapshot.uuid}
                                    number={(pagination?.offset || 0) + idx + 1}
                                    primaryText={`${SEMESTER_LABELS[snapshot.semester]} ${snapshot.academic_year}`}
                                    secondaryText={`Завершён ${formatDate(snapshot.finished_at)}`}
                                    onClick={() => setSelectedUuid(snapshot.uuid)}
                                    tags={[`Победителей: ${snapshot.winners_count}`]}
                                />
                            ))}
                        </ListArea>

                        <Pagination
                            totalItems={pagination?.total_records || 0}
                            limit={pagination?.limit || limit}
                            offset={pagination?.offset || 0}
                            onChange={setOffset}
                            visiblePages={5}
                            showInfo
                        />
                    </>
                )}
            </FadeSwitch>

            {selectedUuid && (
                <SnapshotDetailModal uuid={selectedUuid} onClose={() => setSelectedUuid(null)} />
            )}
        </HistoryContainer>
    );
};

export default observer(SnapshotHistory);
