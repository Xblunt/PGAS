import styled, { keyframes } from "styled-components";

export const BellContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

export const BellButton = styled.button<{ $isOpen?: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid ${(p) => (p.$isOpen ? "var(--border-strong)" : "transparent")};
  border-radius: var(--radius-pill);
  background: ${(p) => (p.$isOpen ? "var(--surface-hover)" : "transparent")};
  color: var(--color-primary);
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;

  &:hover {
    background: var(--surface-hover);
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  svg {
    display: block;
  }
`;

/** Счётчик непрочитанных. При нуле не рендерится вовсе. */
export const UnreadBadge = styled.span`
  position: absolute;
  top: 2px;
  right: 0;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-pill);
  background: var(--danger);
  color: var(--color-white);
  font-family: var(--fontfamily);
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 0 0 2px var(--surface);
`;

const dropIn = keyframes`
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const dropOut = keyframes`
  from { opacity: 1; transform: translateY(0); }
  to   { opacity: 0; transform: translateY(-6px); }
`;

export const Panel = styled.div<{ $closing?: boolean }>`
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 60;
  width: min(360px, calc(100vw - 32px));
  max-height: min(70vh, 460px);
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  animation: ${(p) => (p.$closing ? dropOut : dropIn)} 0.16s ease forwards;

  @media (max-width: 480px) {
    /* На узком экране колокольчик стоит у самого края — панель
       выравниваем по правому краю вьюпорта, а не по кнопке. */
    right: -8px;
  }
`;

export const PanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--divider);
`;

export const PanelTitle = styled.div`
  font-family: var(--fontfamily);
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
`;

export const MarkAllButton = styled.button`
  border: none;
  background: none;
  padding: 0;
  font-family: var(--fontfamily);
  font-size: 12px;
  font-weight: 600;
  color: var(--accent);
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }

  &:disabled {
    color: var(--text-tertiary);
    cursor: default;
    text-decoration: none;
  }
`;

export const PanelList = styled.div`
  overflow-y: auto;
  overscroll-behavior: contain;
`;

export const NotificationItem = styled.button<{ $unread?: boolean }>`
  display: block;
  width: 100%;
  text-align: left;
  padding: 12px 14px 12px ${(p) => (p.$unread ? "10px" : "14px")};
  border: none;
  border-left: ${(p) => (p.$unread ? "4px solid var(--rank)" : "none")};
  border-bottom: 1px solid var(--divider);
  background: ${(p) => (p.$unread ? "var(--rank-soft)" : "var(--surface)")};
  cursor: pointer;
  transition: background 0.15s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: var(--surface-hover);
  }
`;

export const ItemTitle = styled.div`
  font-family: var(--fontfamily);
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
  margin-bottom: 3px;
`;

export const ItemBody = styled.div`
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--text-secondary);
  overflow-wrap: anywhere;
`;

export const ItemDate = styled.div`
  margin-top: 5px;
  font-size: 11px;
  color: var(--text-tertiary);
`;

export const PanelEmpty = styled.div`
  padding: 28px 16px;
  text-align: center;
  font-size: 13px;
  color: var(--text-tertiary);
`;
