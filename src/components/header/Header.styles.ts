import styled, { css, keyframes } from 'styled-components';

const headerIn = keyframes`
  from { opacity: 0; transform: translateY(-100%); }
  to { opacity: 1; transform: translateY(0); }
`;

export const HeaderContainer = styled.header`
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  box-shadow: var(--shadow-xs);
  height: var(--header-height);
  width: 100%;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  animation: ${headerIn} 0.34s cubic-bezier(0.16, 1, 0.3, 1) both;
`;

export const HeaderContent = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
  max-width: 1280px;
  padding: 0 16px;
  margin: 0 auto;
  gap: 20px;

  @media (max-width: 768px) {
    padding: 0 12px;
    gap: 10px;
  }
`;

export const LogoContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  flex-shrink: 0;
  border-radius: var(--radius-sm);
  padding: 4px 6px;
  margin-left: -6px;
  transition: background-color 0.15s ease;

  &:hover {
    background: var(--surface-hover);
  }
`;

export const LogoImage = styled.img`
  height: 34px;
  width: auto;
  display: block;
  flex-shrink: 0;
`;

export const LogoText = styled.span`
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--brand-navy);
  white-space: nowrap;

  @media (max-width: 420px) {
    display: none;
  }
`;

export const TabsContainer = styled.nav`
  display: flex;
  align-items: stretch;
  height: 100%;
  /* Вкладок у администратора пять — на узком десктопе они прокручиваются,
     а не выдавливают логотип и профиль. */
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (max-width: 768px) {
    display: none;
  }
`;

export const TabsWrapper = styled.div`
  display: flex;
  align-items: stretch;
  height: 100%;
  gap: 4px;
`;

export const TabItem = styled.div<{ $isActive: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  flex-shrink: 0;
  padding: 0 14px;
  cursor: pointer;
  border-radius: var(--radius-sm);
  margin: 8px 0;

  &:hover {
    background: var(--surface-hover);
  }

  &::after {
    content: '';
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: -8px;
    height: 3px;
    border-radius: 3px 3px 0 0;
    background: var(--accent);
    opacity: ${props => (props.$isActive ? 1 : 0)};
    transition: opacity 0.15s ease;
  }
`;

export const TabLabel = styled.div<{ $isActive: boolean }>`
  font-size: 15px;
  font-weight: ${props => (props.$isActive ? 600 : 500)};
  color: ${props => (props.$isActive ? 'var(--text)' : 'var(--text-secondary)')};
  white-space: nowrap;
`;

/* оставлены для обратной совместимости с разметкой Header.tsx */
export const TabDivider = styled.div`
  display: none;
`;

export const TabIndicator = styled.div`
  display: none;
`;

export const Spacer = styled.div`
  flex: 1;
`;

/**
 * Слот колокольчика уведомлений. Отдельный контейнер, а не место внутри
 * ProfileContainer: тот скрыт на мобильных, а уведомления нужны везде.
 */
export const NotificationSlot = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  margin-right: 8px;
`;

export const ProfileContainer = styled.div`
  position: relative;
  flex-shrink: 0;
  display: flex;
  justify-content: flex-end;

  @media (max-width: 768px) {
    display: none;
  }
`;

export const ProfileButton = styled.button<{ $isOpen: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  border: none;
  border-radius: var(--radius-pill);
  background: ${props => (props.$isOpen ? 'var(--surface-active)' : 'var(--surface-2)')};
  padding: 3px;
  transition: background-color 0.15s ease;

  &:hover {
    background: var(--surface-active);
  }
`;

export const Avatar = styled.div`
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
  text-transform: uppercase;
  user-select: none;
`;

/* legacy alias — Header.tsx может ссылаться на ProfileIcon */
export const ProfileIcon = styled.div`
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    width: 20px;
    height: 20px;
  }
`;

export const MobileProfileActions = styled.div`
  display: none;

  @media (max-width: 768px) {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
    margin-left: auto;
  }
`;

const menuIn = keyframes`
  from { opacity: 0; transform: translateY(-6px) scale(0.96); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

const menuOut = keyframes`
  from { opacity: 1; transform: translateY(0) scale(1); }
  to { opacity: 0; transform: translateY(-6px) scale(0.97); }
`;

export const DropdownMenu = styled.div<{ $closing?: boolean }>`
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  transform-origin: top right;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  width: 300px;
  z-index: 1001;
  padding: 6px;
  animation: ${menuIn} 0.2s cubic-bezier(0.16, 1, 0.3, 1) both;

  ${props => props.$closing && css`
    animation: ${menuOut} 0.15s ease forwards;
    pointer-events: none;
  `}
`;

export const DropdownHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 12px 16px;
  border-bottom: 1px solid var(--divider);
  margin-bottom: 6px;
`;

export const DropdownHeaderAvatar = styled.div`
  width: 46px;
  height: 46px;
  border-radius: 50%;
  flex-shrink: 0;
  background: var(--accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const DropdownName = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.25;
  word-break: break-word;
`;

export const DropdownRole = styled.div`
  display: inline-flex;
  align-items: center;
  margin-top: 5px;
  padding: 2px 8px;
  border-radius: var(--radius-pill);
  background: var(--accent-soft);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
`;

export const MenuList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px;
`;

export const MenuItem = styled.button<{ $danger?: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 11px 12px;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  cursor: pointer;
  font-family: var(--fontfamily);
  font-size: 14px;
  font-weight: 600;
  text-align: left;
  color: ${props => (props.$danger ? "var(--danger)" : "var(--text)")};
  transition: background-color 0.12s ease;

  &:hover {
    background: ${props => (props.$danger ? "var(--danger-soft)" : "var(--surface-hover)")};
  }
  &:active {
    background: ${props => (props.$danger ? "var(--danger-soft)" : "var(--surface-active)")};
  }
`;

export const MenuIcon = styled.span`
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  display: inline-flex;
  color: inherit;

  svg { width: 18px; height: 18px; }
  svg [stroke] { stroke: currentColor; }
`;

export const MenuDivider = styled.div`
  height: 1px;
  background: var(--divider);
  margin: 4px 6px;
`;

export const MobileMenuButton = styled.button<{ $isOpen: boolean }>`
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 40px;
  height: 40px;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  padding: 9px;
  z-index: 1002;

  &:hover {
    background: var(--surface-hover);
  }

  @media (max-width: 768px) {
    display: flex;
  }

  span {
    width: 100%;
    height: 2px;
    background-color: var(--text);
    border-radius: 2px;
    transition: all 0.25s ease;

    &:nth-child(1) {
      ${({ $isOpen }) => $isOpen && css`transform: rotate(45deg) translate(4px, 5px);`}
    }
    &:nth-child(2) {
      ${({ $isOpen }) => $isOpen && css`opacity: 0;`}
    }
    &:nth-child(3) {
      ${({ $isOpen }) => $isOpen && css`transform: rotate(-45deg) translate(4px, -5px);`}
    }
  }
`;

const mmOverlayIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;
const mmOverlayOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;
const mmSlideIn = keyframes`
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
`;
const mmSlideOut = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(100%); }
`;

export const MobileMenuOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 1101;
  animation: ${mmOverlayIn} 0.2s ease both;
`;

export const MobileMenuContent = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 300px;
  max-width: 84%;
  background: var(--surface);
  z-index: 1102;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-lg);
  animation: ${mmSlideIn} 0.26s cubic-bezier(0.16, 1, 0.3, 1) both;
`;

export const MobileMenuContainer = styled.div<{ $closing?: boolean }>`
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;

  ${props => props.$closing && css`
    ${MobileMenuOverlay} {
      animation: ${mmOverlayOut} 0.22s ease forwards;
    }
    ${MobileMenuContent} {
      animation: ${mmSlideOut} 0.24s ease forwards;
    }
  `}
`;

export const MobileMenuHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 12px 14px;
  border-bottom: 1px solid var(--divider);
`;

export const MobileMenuCloseButton = styled.button`
  width: 36px;
  height: 36px;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  position: relative;
  padding: 0;

  &:hover {
    background: var(--surface-hover);
  }

  span {
    position: absolute;
    top: 50%;
    left: 8px;
    right: 8px;
    height: 2px;
    background-color: var(--text);
    border-radius: 1px;

    &:nth-child(1) { transform: rotate(45deg); }
    &:nth-child(2) { transform: rotate(-45deg); }
  }
`;

export const MobileTabsContainer = styled.div`
  display: flex;
  flex-direction: column;
  padding: 8px;
  flex: 1;
  overflow-y: auto;
`;

export const MobileTabItem = styled.div<{ $isActive: boolean }>`
  display: flex;
  align-items: center;
  padding: 13px 14px;
  cursor: pointer;
  border-radius: var(--radius-sm);
  background: ${props => (props.$isActive ? 'var(--accent-soft)' : 'transparent')};

  &:hover {
    background: ${props => (props.$isActive ? 'var(--accent-soft)' : 'var(--surface-hover)')};
  }
`;

export const MobileTabLabel = styled.div<{ $isActive: boolean }>`
  font-size: 15px;
  font-weight: ${props => (props.$isActive ? 600 : 500)};
  color: ${props => (props.$isActive ? 'var(--accent)' : 'var(--text)')};
`;

export const MobileProfileSection = styled.div`
  padding: 14px;
  border-top: 1px solid var(--divider);

  .profile-buttons {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
`;

export const MobileProfileInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
`;

export const MobileProfileName = styled.div`
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
`;

export const MobileProfileSubtitle = styled.div`
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 1px;
`;

export const MobileAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 600;
  flex-shrink: 0;
  text-transform: uppercase;
`;

export const MobileProfileIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;

  svg {
    width: 20px;
    height: 20px;
  }

  svg path { stroke: #fff; }
`;

export const MobileLogoutButton = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--surface-2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.15s ease;

  &:hover {
    background: var(--surface-active);
  }

  svg {
    width: 20px;
    height: 20px;
  }
`;
