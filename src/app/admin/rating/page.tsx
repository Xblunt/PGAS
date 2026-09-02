"use client";

import React, { useEffect, useState } from "react";
import Toolbar from "@/components/toolbar/Toolbar";
import { ButtonAction, ButtonVariant } from "@/models/types";
import { DefaultBlock } from "@/components/blocks";
import Filters from "@/components/filters";
import Pagination from "@/components/pagination";
import EmptyState from "@/components/emptyState";
import { BlockLoader } from "@/components/loader";
import { FadeSwitch } from "@/components/transition";
import { ViewAchievementForm, ViewUserModal, WinnerQuantityForm } from "./components";
import { ConfirmModal } from "@/components/confirm";
import { useToast } from "@/app/ToastProvider";
import { useStores } from "@/hooks/useStores";
import { RaitingService } from "@/services";
import { User } from "@/models/User";
import { observer } from "mobx-react-lite";
import { fullName as toFullName } from "@/utils/name";
import { ListArea } from "./page.styles";

const fullName = (u: User) => toFullName(u) || u.name;

const AdminRatingPage: React.FC = () => {
    const { raitingStore } = useStores();
    const raitingService = RaitingService.getInstance();
    const { showToast } = useToast();

    const [offset, setOffset] = useState<number>(0);
    const [limit, stLimit] = useState<number>(20);
    // searchValue уже приходит из <Filters/> с дебаунсом
    const [searchValue, setSearchValue] = useState<string>('');
    const [showArchived, setShowArchived] = useState<boolean>(false);
    const [onlyVerified, setOnlyVerified] = useState<boolean>(false);

    const [activeUser, setActiveUser] = useState<User | null>(null);
    const [viewQuantityModal, setViewQuantityModal] = useState<boolean>(false);
    const [selectedAchievementUuid, setSelectedAchievementUuid] = useState<string | null>(null);
    const [finishSelectionOpen, setFinishSelectionOpen] = useState<boolean>(false);
    const [finishing, setFinishing] = useState<boolean>(false);

    // при смене поиска/фильтров/лимита возвращаемся на первую страницу
    useEffect(() => {
        setOffset(0);
    }, [searchValue, showArchived, onlyVerified, limit]);

    useEffect(() => {
        getUsers(searchValue, showArchived, onlyVerified, limit, offset);
    }, [searchValue, showArchived, onlyVerified, limit, offset])

    const getUsers = (search?: string, valid?: boolean, winners?: boolean, limit?: number, offset?: number) => {
        raitingService.getAllUsers(search, valid, winners, limit, offset);
    }

    const handleItemClick = (active: boolean, uuid: string) => {
        const actionPromise = !active
            ? raitingService.unverifyUser(uuid)
            : raitingService.verifyUser(uuid);

        actionPromise
            .then(() => {
                getUsers(searchValue, showArchived, onlyVerified, limit, offset);
            })
    };

    const handlePageChange = (newOffset: number) => {
        setOffset(newOffset);
    };

    const handleCloseViewUserAchievement = () => {
        setActiveUser(null);
        getUsers(searchValue, showArchived, onlyVerified, limit, offset);
    };

    /**
     * Завершение отбора. Действие необратимое: подтверждённые достижения
     * победителей переходят в статус «Использован» и дальше приносят меньше
     * баллов (процент задаётся во вкладке «Константы»).
     */
    const handleFinishSelection = async () => {
        setFinishing(true);
        try {
            const result = await raitingService.finishSelection();
            showToast(
                `Отбор завершён: победителей ${result.winners_count}, ` +
                `достижений отмечено ${result.achievements_marked}`,
                "success"
            );
            setFinishSelectionOpen(false);
            getUsers(searchValue, showArchived, onlyVerified, limit, offset);
        } catch {
            // ошибка показана тостом в интерцепторе
        } finally {
            setFinishing(false);
        }
    };

    const handleCloseWinnerQuantityModal = () => {
        setViewQuantityModal(false);
        getUsers(searchValue, showArchived, onlyVerified, limit, offset);
    };

    const users = raitingStore.allUsers?.data || [];
    const pagination = raitingStore.allUsers?.pagination;
    const isLoading = raitingStore.isLoading;
    const loaded = raitingStore.allUsers !== null;
    const hasActiveFilters = searchValue.trim() !== "" || showArchived || onlyVerified;
    const isEmpty = users.length === 0;

    const showEmpty = loaded && !isLoading && isEmpty;
    const trulyEmpty = showEmpty && !hasActiveFilters;
    const showFilters = !trulyEmpty && (loaded || hasActiveFilters);

    const toolbarButtons: ButtonAction[] = [
        {
            text: "Задать число победителей",
            variant: ButtonVariant.OUTLINE,
            onClick: () => setViewQuantityModal(true),
        },
        {
            text: "Завершить отбор",
            variant: ButtonVariant.OUTLINE,
            onClick: () => setFinishSelectionOpen(true),
            disabled: isLoading || isEmpty,
        },
        ...(isLoading || isEmpty
            ? []
            : [
                  {
                      text: "Отчёт",
                      variant: ButtonVariant.PRIMARY,
                      exportToExcel: true,
                      excelData: users,
                      // список уже отфильтрован — колонка верификации не нужна
                      excelHideVerified: showArchived || onlyVerified,
                  } as ButtonAction,
              ]),
    ];

    const getUsersButtons = (verified: boolean, uuid: string): ButtonAction[] =>
        verified
            ? [
                  {
                      text: "Убрать из рейтинга",
                      variant: ButtonVariant.DANGER,
                      onClick: () => handleItemClick(false, uuid),
                  },
              ]
            : [
                  {
                      text: "Верифицировать",
                      variant: ButtonVariant.GHOST,
                      onClick: () => handleItemClick(true, uuid),
                  },
              ];

    const filterCheckboxes = [
        {
            label: "Только победители",
            checked: onlyVerified,
            onChange: (checked: boolean) => setOnlyVerified(checked),
        },
        {
            label: "Только верифицированные",
            checked: showArchived,
            onChange: (checked: boolean) => setShowArchived(checked),
        }
    ];

    const handleSearchChange = (value: string) => {
        setSearchValue(value);
    };

    return (
        <div className="page">
            <Toolbar
                title="Рейтинг ПГАС"
                buttons={toolbarButtons}
            />

            {showFilters && (
                <Filters
                    searchValue={searchValue}
                    onSearchChange={handleSearchChange}
                    searchPlaceholder="Поиск..."
                    checkboxes={filterCheckboxes}
                />
            )}

            <FadeSwitch exitMs={460} id={isLoading ? "loading" : trulyEmpty ? "empty" : showEmpty ? "notfound" : "list"}>
                {isLoading ? (
                    <BlockLoader />
                ) : trulyEmpty ? (
                    <EmptyState
                        title="Рейтинг пока пуст"
                        text="Здесь появятся студенты, как только они подадут заявки на участие."
                    />
                ) : showEmpty ? (
                    <EmptyState
                        title="Ничего не найдено"
                        text="Попробуйте изменить запрос или снять фильтры."
                    />
                ) : (
                    <>
                        <ListArea>
                            {users.map((user, idx) => (
                                <DefaultBlock
                                    key={user.uuid}
                                    number={(pagination?.offset || 0) + idx + 1}
                                    primaryText={fullName(user)}
                                    actions={getUsersButtons(!!user.valid, user.uuid || "")}
                                    onClick={() => setActiveUser(user)}
                                    tags={[
                                        `${user.points_amount || 0}`,
                                        ...(user.all_achievement_verified ? ["Все достижения проверены"] : [])
                                    ]}
                                />
                            ))}
                        </ListArea>

                        <Pagination
                            totalItems={pagination?.total_records || 0}
                            limit={pagination?.limit || 20}
                            offset={pagination?.offset || 0}
                            onChange={handlePageChange}
                            onLimitChange={(limit: number) => stLimit(limit)}
                            visiblePages={5}
                            showInfo={true}
                        />
                    </>
                )}
            </FadeSwitch>

            {activeUser && <ViewUserModal onClose={handleCloseViewUserAchievement} onSelect={(uuid) => setSelectedAchievementUuid(uuid)} name={fullName(activeUser)} uuid={activeUser.uuid || ""} />}
            {viewQuantityModal && <WinnerQuantityForm onClose={handleCloseWinnerQuantityModal} />}
            {finishSelectionOpen && (
                <ConfirmModal
                    title="Завершение отбора"
                    message="Отметить достижения победителей как использованные?"
                    warning={
                        "Действие необратимое. Подтверждённые достижения победителей " +
                        "(топ по числу стипендиальных мест среди верифицированных) получат " +
                        "статус «Использован» и в дальнейших отборах будут стоить меньше. " +
                        "Достижения на проверке не затрагиваются."
                    }
                    confirmText="Завершить отбор"
                    loading={finishing}
                    disabled={finishing}
                    onConfirm={handleFinishSelection}
                    onClose={() => setFinishSelectionOpen(false)}
                />
            )}
            {selectedAchievementUuid && activeUser && <ViewAchievementForm  userUuid={activeUser.uuid} achievementUuid={selectedAchievementUuid} onClose={() => setSelectedAchievementUuid(null)}/>}
        </div>
    );
};

export default observer(AdminRatingPage);
