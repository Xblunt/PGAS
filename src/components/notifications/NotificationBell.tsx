"use client";

import React, { useEffect, useRef, useState } from "react";
import { observer } from "mobx-react-lite";
import { useStores } from "@/hooks/useStores";
import { NotificationService } from "@/services";
import { toRelativeDateTime } from "@/utils/date";
import {
  BellContainer,
  BellButton,
  UnreadBadge,
  Panel,
  PanelHeader,
  PanelTitle,
  MarkAllButton,
  PanelList,
  NotificationItem,
  ItemTitle,
  ItemBody,
  ItemDate,
  PanelEmpty,
} from "./NotificationBell.styles";

const bellIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.73 21a2 2 0 0 1-3.46 0"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// длительность exit-анимации панели (синхронно с NotificationBell.styles.ts)
const EXIT_MS = 160;

/**
 * Колокольчик уведомлений в шапке.
 *
 * Доставка pull-моделью: счётчик непрочитанных запрашивается один раз при
 * монтировании (то есть при каждой загрузке страницы), а полный список — при
 * первом открытии панели. Сокетов нет, живого обновления тоже: это осознанное
 * упрощение, а не недоделка.
 *
 * Все запросы гасят ошибку: лента — вспомогательный элемент, и упавший запрос
 * не должен показывать пользователю тост на каждом экране. Тост от axios-
 * интерцептора здесь тоже нежелателен, но он общий — если станет мешать,
 * запросы ленты нужно будет помечать флагом «тихие».
 */
const NotificationBell: React.FC = observer(() => {
  const { notificationStore, authStore } = useStores();
  const notificationService = NotificationService.getInstance();

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authStore.isAuthenticated) return;
    notificationService.getUnreadCount().catch(() => {});
  }, [authStore.isAuthenticated]);

  // держим панель в DOM на время exit-анимации
  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      return;
    }
    const timer = setTimeout(() => setMounted(false), EXIT_MS);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  const handleToggle = () => {
    const next = !isOpen;
    setIsOpen(next);

    // Список тянем при каждом открытии: пока панель была закрыта, статус
    // достижения мог измениться, а счётчик об этом не рассказывает.
    if (next) {
      notificationService.getNotifications().catch(() => {});
    }
  };

  const handleItemClick = (uuid: string, read: boolean) => {
    if (read) return;
    notificationService.markRead(uuid).catch(() => {});
  };

  const handleMarkAllRead = () => {
    if (notificationStore.unreadCount === 0) return;
    notificationService.markAllRead().catch(() => {});
  };

  const notifications = notificationStore.notifications;
  const unread = notificationStore.unreadCount;

  return (
    <BellContainer ref={containerRef}>
      <BellButton
        type="button"
        onClick={handleToggle}
        $isOpen={isOpen}
        aria-label={unread > 0 ? `Уведомления, непрочитанных: ${unread}` : "Уведомления"}
      >
        {bellIcon}
        {unread > 0 && <UnreadBadge>{unread > 99 ? "99+" : unread}</UnreadBadge>}
      </BellButton>

      {mounted && (
        <Panel $closing={!isOpen}>
          <PanelHeader>
            <PanelTitle>Уведомления</PanelTitle>
            <MarkAllButton type="button" onClick={handleMarkAllRead} disabled={unread === 0}>
              Прочитать все
            </MarkAllButton>
          </PanelHeader>

          <PanelList>
            {notificationStore.isLoading && !notificationStore.loaded ? (
              <PanelEmpty>Загрузка…</PanelEmpty>
            ) : notifications.length === 0 ? (
              <PanelEmpty>Пока ничего нет</PanelEmpty>
            ) : (
              notifications.map((notification) => (
                <NotificationItem
                  key={notification.uuid}
                  type="button"
                  $unread={!notification.read}
                  onClick={() => handleItemClick(notification.uuid, notification.read)}
                >
                  <ItemTitle>{notification.title}</ItemTitle>
                  <ItemBody>{notification.body}</ItemBody>
                  <ItemDate>{toRelativeDateTime(notification.created_at)}</ItemDate>
                </NotificationItem>
              ))
            )}
          </PanelList>
        </Panel>
      )}
    </BellContainer>
  );
});

export default NotificationBell;
